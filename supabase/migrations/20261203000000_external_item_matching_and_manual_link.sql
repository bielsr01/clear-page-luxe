-- iFood and Quero order items are matched to the menu by name to debit stock.
-- Items now also match paused products and names that differ slightly (same
-- numbers, at least 90% of the letters), and the store can link an unmatched
-- item to a menu product by hand: that debits it and is remembered for later
-- orders. Existing stock quantities are not changed.

CREATE EXTENSION IF NOT EXISTS fuzzystrmatch WITH SCHEMA extensions;

-- Item names linked by hand on the stock screen; they win over name matching.
CREATE TABLE IF NOT EXISTS public.external_product_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  item_name text NOT NULL,
  item_name_normalized text NOT NULL,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (restaurant_id, item_name_normalized)
);

ALTER TABLE public.external_product_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Managers view external product links" ON public.external_product_links;
CREATE POLICY "Managers view external product links" ON public.external_product_links
  FOR SELECT TO authenticated
  USING (public.is_restaurant_manager(auth.uid(), restaurant_id) OR public.has_role(auth.uid(), 'master_admin'::app_role));

DROP POLICY IF EXISTS "Managers delete external product links" ON public.external_product_links;
CREATE POLICY "Managers delete external product links" ON public.external_product_links
  FOR DELETE TO authenticated
  USING (public.is_restaurant_manager(auth.uid(), restaurant_id) OR public.has_role(auth.uid(), 'master_admin'::app_role));

-- Numbers in a name, in order: "Combo 50 coxinhas + 2 Bebidas" -> "50 2".
CREATE OR REPLACE FUNCTION public.product_name_numbers(_n text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
  SELECT btrim(regexp_replace(coalesce(_n, ''), '[^0-9]+', ' ', 'g'))
$function$;

-- Share of equal letters (0..1), ignoring case, accents, spaces and
-- punctuation. Names with different numbers score 0: "100 Coxinhas" and
-- "300 Coxinhas" differ by one character but are different products.
CREATE OR REPLACE FUNCTION public.product_name_similarity(_a text, _b text)
 RETURNS numeric
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
  WITH l AS (
    SELECT left(regexp_replace(public.normalize_product_name(_a), '[0-9]+', '', 'g'), 255) AS a,
           left(regexp_replace(public.normalize_product_name(_b), '[0-9]+', '', 'g'), 255) AS b
  )
  SELECT CASE
    WHEN public.product_name_numbers(_a) <> public.product_name_numbers(_b) THEN 0
    WHEN greatest(length(a), length(b)) = 0 THEN 0
    ELSE 1 - extensions.levenshtein(a, b)::numeric / greatest(length(a), length(b))
  END
  FROM l
$function$;

-- Finds the menu product for an iFood/Quero item:
--   1. a link saved by hand for this item name;
--   2. the same name ignoring case, accents, spaces and punctuation;
--   3. same numbers and at least 90% of the letters, only when a single menu
--      name gets there, so near-identical flavours are never swapped.
-- Paused products count: the platform sold them, so they consumed stock.
CREATE OR REPLACE FUNCTION public.match_external_product(
  _restaurant_id uuid, _name text,
  OUT product_id uuid, OUT match_kind text, OUT similarity numeric)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _norm text := public.normalize_product_name(_name);
  _names int;
  _best_name text;
BEGIN
  IF _norm = '' THEN RETURN; END IF;

  SELECT l.product_id INTO product_id
    FROM public.external_product_links l
    JOIN public.products p ON p.id = l.product_id AND p.restaurant_id = l.restaurant_id
   WHERE l.restaurant_id = _restaurant_id AND l.item_name_normalized = _norm;
  IF product_id IS NOT NULL THEN
    match_kind := 'manual_link'; similarity := 1; RETURN;
  END IF;

  SELECT p.id INTO product_id
    FROM public.products p
   WHERE p.restaurant_id = _restaurant_id
     AND public.normalize_product_name(p.name) = _norm
   ORDER BY p.is_active DESC,
            EXISTS (SELECT 1 FROM public.product_stock_consumption c WHERE c.product_id = p.id) DESC,
            p.created_at
   LIMIT 1;
  IF product_id IS NOT NULL THEN
    match_kind := 'exact'; similarity := 1; RETURN;
  END IF;

  SELECT count(DISTINCT s.norm), max(s.sim), min(s.norm)
    INTO _names, similarity, _best_name
    FROM (
      SELECT public.normalize_product_name(p.name) AS norm,
             public.product_name_similarity(_name, p.name) AS sim
        FROM public.products p
       WHERE p.restaurant_id = _restaurant_id
    ) s
   WHERE s.sim >= 0.9;
  IF _names <> 1 THEN similarity := NULL; RETURN; END IF;

  SELECT p.id INTO product_id
    FROM public.products p
   WHERE p.restaurant_id = _restaurant_id
     AND public.normalize_product_name(p.name) = _best_name
   ORDER BY p.is_active DESC,
            EXISTS (SELECT 1 FROM public.product_stock_consumption c WHERE c.product_id = p.id) DESC,
            p.created_at
   LIMIT 1;
  match_kind := 'approximate';
END;
$function$;

REVOKE ALL ON FUNCTION public.match_external_product(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.match_external_product(uuid, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.match_product_by_name(_restaurant_id uuid, _name text)
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT m.product_id FROM public.match_external_product(_restaurant_id, _name) m
$function$;

CREATE OR REPLACE FUNCTION public.debit_external_order_stock(_order_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _ord record;
  _enabled boolean;
  _it record;
  _matched_id uuid;
  _matched_name text;
  _consumption record;
  _qty int;
  _has_consumption boolean;
  _already int;
  _match_kind text;
  _similarity numeric;
  _match_note text;
BEGIN
  SELECT id, restaurant_id, status, external_source, external_display_id, order_number
    INTO _ord FROM public.orders WHERE id = _order_id;
  IF _ord.id IS NULL THEN RETURN; END IF;
  IF _ord.external_source NOT IN ('ifood','quero') THEN RETURN; END IF;
  IF _ord.status <> 'delivered' THEN RETURN; END IF;

  -- Idempotency: skip if we already processed this order
  SELECT COUNT(*) INTO _already
    FROM public.external_stock_logs
   WHERE order_id = _order_id;
  IF _already > 0 THEN RETURN; END IF;

  IF _ord.external_source = 'ifood' THEN
    SELECT auto_stock_enabled INTO _enabled
      FROM public.ihub_integrations WHERE restaurant_id = _ord.restaurant_id LIMIT 1;
  ELSE
    SELECT auto_stock_enabled INTO _enabled
      FROM public.quero_integrations WHERE restaurant_id = _ord.restaurant_id LIMIT 1;
  END IF;

  IF NOT COALESCE(_enabled, false) THEN
    INSERT INTO public.external_stock_logs(
      restaurant_id, source, order_id, external_order_number,
      order_item_name, order_item_quantity, status, notes
    )
    SELECT _ord.restaurant_id, _ord.external_source, _ord.id,
           COALESCE(_ord.external_display_id, _ord.order_number::text),
           oi.product_name, oi.quantity, 'skipped',
           'Estoque automático desativado para ' || _ord.external_source
      FROM public.order_items oi WHERE oi.order_id = _order_id;
    RETURN;
  END IF;

  FOR _it IN
    SELECT id, product_name, quantity FROM public.order_items WHERE order_id = _order_id
  LOOP
    SELECT m.product_id, m.match_kind, m.similarity
      INTO _matched_id, _match_kind, _similarity
      FROM public.match_external_product(_ord.restaurant_id, _it.product_name) m;
    _match_note := CASE _match_kind
      WHEN 'manual_link' THEN 'Vínculo salvo manualmente'
      WHEN 'approximate' THEN 'Nome aproximado (' || round(_similarity * 100) || '% das letras iguais)'
    END;

    IF _matched_id IS NULL THEN
      INSERT INTO public.external_stock_logs(
        restaurant_id, source, order_id, external_order_number,
        order_item_name, order_item_quantity, status, notes
      ) VALUES (
        _ord.restaurant_id, _ord.external_source, _ord.id,
        COALESCE(_ord.external_display_id, _ord.order_number::text),
        _it.product_name, _it.quantity, 'no_product_match',
        'Nenhum produto do cardápio corresponde ao item'
      );
      CONTINUE;
    END IF;

    SELECT name INTO _matched_name FROM public.products WHERE id = _matched_id;

    _has_consumption := false;
    FOR _consumption IN
      SELECT psc.group_id, psc.quantity_per_unit, sg.name AS group_name
        FROM public.product_stock_consumption psc
        JOIN public.stock_groups sg ON sg.id = psc.group_id
       WHERE psc.product_id = _matched_id
    LOOP
      _has_consumption := true;
      _qty := (_it.quantity * _consumption.quantity_per_unit)::int;
      IF _qty <= 0 THEN CONTINUE; END IF;

      PERFORM public.apply_stock_delta(
        _ord.restaurant_id, _consumption.group_id, -_qty,
        'order_consumption'::stock_movement_type, _order_id,
        _ord.external_source || ' entregue - débito automático'
      );

      INSERT INTO public.external_stock_logs(
        restaurant_id, source, order_id, external_order_number,
        order_item_name, order_item_quantity,
        matched_product_id, matched_product_name,
        stock_group_id, stock_group_name,
        quantity_debited, status, notes
      ) VALUES (
        _ord.restaurant_id, _ord.external_source, _ord.id,
        COALESCE(_ord.external_display_id, _ord.order_number::text),
        _it.product_name, _it.quantity,
        _matched_id, _matched_name,
        _consumption.group_id, _consumption.group_name,
        _qty, 'debited', _match_note
      );
    END LOOP;

    IF NOT _has_consumption THEN
      INSERT INTO public.external_stock_logs(
        restaurant_id, source, order_id, external_order_number,
        order_item_name, order_item_quantity,
        matched_product_id, matched_product_name,
        status, notes
      ) VALUES (
        _ord.restaurant_id, _ord.external_source, _ord.id,
        COALESCE(_ord.external_display_id, _ord.order_number::text),
        _it.product_name, _it.quantity,
        _matched_id, _matched_name,
        'no_stock_link',
        concat_ws(' · ', 'Produto encontrado mas sem grupo de estoque vinculado', _match_note)
      );
    END IF;
  END LOOP;
END;
$function$;

-- Debits an unmatched iFood/Quero item from the menu product the store picks,
-- and by default remembers that product for this item name.
CREATE OR REPLACE FUNCTION public.link_external_stock_item(
  _log_id uuid, _product_id uuid, _remember boolean DEFAULT true)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _log public.external_stock_logs%ROWTYPE;
  _product record;
  _c record;
  _qty int;
  _debited int := 0;
  _first boolean := true;
  _norm text;
BEGIN
  -- The row lock makes a double click debit only once.
  SELECT * INTO _log FROM public.external_stock_logs WHERE id = _log_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Registro de estoque não encontrado';
  END IF;
  IF _uid IS NULL OR NOT (public.is_restaurant_manager(_uid, _log.restaurant_id)
                          OR public.has_role(_uid, 'master_admin'::app_role)) THEN
    RAISE EXCEPTION 'Sem permissão para alterar o estoque desta loja' USING ERRCODE = '42501';
  END IF;
  IF _log.status NOT IN ('no_product_match', 'no_stock_link') OR _log.order_id IS NULL THEN
    RAISE EXCEPTION 'Este item já foi processado';
  END IF;

  SELECT id, name INTO _product
    FROM public.products WHERE id = _product_id AND restaurant_id = _log.restaurant_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Produto não encontrado no cardápio desta loja';
  END IF;

  FOR _c IN
    SELECT psc.group_id, psc.quantity_per_unit, sg.name AS group_name
      FROM public.product_stock_consumption psc
      JOIN public.stock_groups sg ON sg.id = psc.group_id
     WHERE psc.product_id = _product_id
     ORDER BY sg.name
  LOOP
    _qty := (_log.order_item_quantity * _c.quantity_per_unit)::int;
    IF _qty <= 0 THEN CONTINUE; END IF;

    PERFORM public.apply_stock_delta(
      _log.restaurant_id, _c.group_id, -_qty,
      'order_consumption'::stock_movement_type, _log.order_id,
      _log.source || ' entregue - vínculo manual'
    );

    IF _first THEN
      UPDATE public.external_stock_logs
         SET matched_product_id = _product.id, matched_product_name = _product.name,
             stock_group_id = _c.group_id, stock_group_name = _c.group_name,
             quantity_debited = _qty, status = 'debited', notes = 'Vinculado manualmente'
       WHERE id = _log_id;
      _first := false;
    ELSE
      INSERT INTO public.external_stock_logs(
        restaurant_id, source, order_id, external_order_number,
        order_item_name, order_item_quantity,
        matched_product_id, matched_product_name,
        stock_group_id, stock_group_name,
        quantity_debited, status, notes
      ) VALUES (
        _log.restaurant_id, _log.source, _log.order_id, _log.external_order_number,
        _log.order_item_name, _log.order_item_quantity,
        _product.id, _product.name,
        _c.group_id, _c.group_name,
        _qty, 'debited', 'Vinculado manualmente'
      );
    END IF;
    _debited := _debited + _qty;
  END LOOP;

  IF _first THEN
    RAISE EXCEPTION 'O produto "%" não tem grupo de estoque vinculado. Escolha outro produto ou vincule um grupo a ele no cardápio.', _product.name;
  END IF;

  _norm := public.normalize_product_name(_log.order_item_name);
  IF _remember AND _norm <> '' THEN
    INSERT INTO public.external_product_links(restaurant_id, item_name, item_name_normalized, product_id, created_by)
    VALUES (_log.restaurant_id, _log.order_item_name, _norm, _product.id, _uid)
    ON CONFLICT (restaurant_id, item_name_normalized) DO UPDATE
      SET item_name = EXCLUDED.item_name, product_id = EXCLUDED.product_id,
          created_by = EXCLUDED.created_by, created_at = now();
  END IF;

  RETURN _debited;
END;
$function$;

REVOKE ALL ON FUNCTION public.link_external_stock_item(uuid, uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.link_external_stock_item(uuid, uuid, boolean) TO authenticated, service_role;
