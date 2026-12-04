ALTER TABLE public.option_items ADD COLUMN stock_included_in_product boolean NOT NULL DEFAULT false;
ALTER TABLE public.stock_movements ADD COLUMN consumption_details jsonb NOT NULL DEFAULT '[]'::jsonb;
COMMENT ON COLUMN public.option_items.stock_included_in_product IS 'Skip this option debit only when the parent product already consumes the same stock group; additional options remain additive.';
UPDATE public.option_items op SET stock_included_in_product=true FROM public.option_groups og WHERE og.id=op.group_id AND op.extra_price=0 AND public.normalize_product_name(og.name) IN (public.normalize_product_name('Sabores coxinhas'),public.normalize_product_name('Sabores churros'),public.normalize_product_name('Bebida')) AND op.stock_group_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.order_stock_components(_order_id uuid)
RETURNS TABLE(group_id uuid,item_name text,ordered_quantity integer,quantity_per_unit numeric,quantity numeric,component_type text)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$
 SELECT c.group_id,oi.product_name,oi.quantity,c.quantity_per_unit,oi.quantity*c.quantity_per_unit,'product'::text
 FROM public.order_items oi JOIN public.product_stock_consumption c ON c.product_id=oi.product_id WHERE oi.order_id=_order_id
 UNION ALL
 SELECT op.stock_group_id,oi.product_name || ' — ' || io.group_name || ': ' || io.item_name,oi.quantity,op.stock_quantity_per_unit,oi.quantity*op.stock_quantity_per_unit,'option'::text
 FROM public.order_items oi JOIN public.order_item_options io ON io.order_item_id=oi.id JOIN public.option_items op ON op.id=io.option_item_id
 WHERE oi.order_id=_order_id AND op.stock_group_id IS NOT NULL AND NOT (op.stock_included_in_product AND EXISTS(SELECT 1 FROM public.product_stock_consumption c WHERE c.product_id=oi.product_id AND c.group_id=op.stock_group_id AND c.quantity_per_unit>0));
$$;
REVOKE ALL ON FUNCTION public.order_stock_components(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.order_stock_components(uuid) TO authenticated,service_role;

CREATE OR REPLACE FUNCTION public.apply_stock_delta(_restaurant_id uuid, _group_id uuid, _delta integer, _type stock_movement_type, _reference uuid, _notes text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _details jsonb := '[]'::jsonb;
BEGIN
 IF _delta=0 THEN RETURN; END IF;
 IF _reference IS NOT NULL AND _type IN ('order_consumption','order_revert') AND EXISTS(SELECT 1 FROM public.orders WHERE id=_reference AND coalesce(external_source,'') NOT IN ('ifood','quero')) THEN
 SELECT coalesce(jsonb_agg(jsonb_build_object('item_name',item_name,'ordered_quantity',ordered_quantity,'quantity_per_unit',quantity_per_unit,'quantity',quantity,'component_type',component_type) ORDER BY item_name),'[]'::jsonb) INTO _details FROM public.order_stock_components(_reference) WHERE group_id=_group_id;
 END IF;
 INSERT INTO public.restaurant_stock(restaurant_id,group_id,quantity) VALUES(_restaurant_id,_group_id,_delta) ON CONFLICT(restaurant_id,group_id) DO UPDATE SET quantity=public.restaurant_stock.quantity+_delta,updated_at=now();
 INSERT INTO public.stock_movements(restaurant_id,group_id,quantity,type,reference_id,notes,consumption_details) VALUES(_restaurant_id,_group_id,_delta,_type,_reference,_notes,_details);
END; $$;

CREATE OR REPLACE FUNCTION public.recompute_order_stock(_order_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _ord record; _consumed boolean; _r record; _desired int; _delta int; _note text; _mtype stock_movement_type;
BEGIN
 SELECT id,restaurant_id,status,external_source,order_type INTO _ord FROM public.orders WHERE id=_order_id FOR UPDATE;
 IF _ord.id IS NULL OR coalesce(_ord.external_source,'') IN ('ifood','quero') THEN RETURN; END IF;
 _consumed := CASE WHEN _ord.order_type='pdv' THEN _ord.status='delivered' ELSE _ord.status IN ('accepted','preparing','awaiting_pickup','out_for_delivery','delivered') END;
 FOR _r IN
 WITH desired AS (SELECT group_id,sum(quantity)::int qty FROM public.order_stock_components(_order_id) GROUP BY group_id), existing AS (SELECT group_id,sum(quantity)::int net FROM public.stock_movements WHERE reference_id=_order_id AND type IN ('order_consumption','order_revert') GROUP BY group_id)
 SELECT coalesce(d.group_id,e.group_id) group_id,coalesce(d.qty,0) desired_qty,coalesce(e.net,0) applied_net FROM desired d FULL JOIN existing e USING(group_id)
 LOOP
 _desired := CASE WHEN _consumed THEN _r.desired_qty ELSE 0 END;
 _delta := -_desired-_r.applied_net;
 IF _delta=0 THEN CONTINUE; END IF;
 IF _delta<0 THEN _mtype:='order_consumption'; _note:=CASE WHEN _ord.order_type='pdv' THEN 'PDV entregue' ELSE 'Pedido aceito' END;
 ELSE _mtype:='order_revert'; _note:=CASE WHEN _ord.status='cancelled' THEN 'Pedido cancelado - crédito de estoque' ELSE 'Pedido revertido' END; END IF;
 PERFORM public.apply_stock_delta(_ord.restaurant_id,_r.group_id,_delta,_mtype,_order_id,_note);
 END LOOP;
END; $$;

-- Extend the existing external/manual routines without changing matching rules or their per-item log semantics.
DO $$
DECLARE _definition text;
BEGIN
 SELECT pg_get_functiondef('public.debit_external_order_stock(uuid)'::regprocedure) INTO _definition;
 _definition:=replace(_definition,'INTO _ord FROM public.orders WHERE id = _order_id;','INTO _ord FROM public.orders WHERE id = _order_id FOR UPDATE;');
 _definition:=replace(_definition,'_ord.external_source || '' entregue - débito automático''','concat(_ord.external_source, '' entregue · '', _it.quantity, '' × '', _it.product_name, '' → '', _qty, '' '', _consumption.group_name, '' ('', _consumption.quantity_per_unit, '' por unidade)'')');
 EXECUTE _definition;
 SELECT pg_get_functiondef('public.link_external_stock_item(uuid,uuid,boolean)'::regprocedure) INTO _definition;
 _definition:=replace(_definition,'_log.source || '' entregue - vínculo manual''','concat(_log.source, '' entregue · vínculo manual · '', _log.order_item_quantity, '' × '', _log.order_item_name, '' → '', _qty, '' '', _c.group_name, '' ('', _c.quantity_per_unit, '' por unidade)'')');
 EXECUTE _definition;
END $$;

CREATE OR REPLACE FUNCTION public.handle_order_item_stock()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _oid uuid; _external text; _status public.order_status;
BEGIN
 _oid:=CASE WHEN TG_OP='DELETE' THEN OLD.order_id ELSE NEW.order_id END;
 SELECT external_source,status INTO _external,_status FROM public.orders WHERE id=_oid;
 IF _external IN ('ifood','quero') THEN
 IF TG_OP='INSERT' AND _status='delivered' THEN PERFORM public.debit_external_order_stock(_oid); END IF;
 ELSE PERFORM public.recompute_order_stock(_oid); END IF;
 IF TG_OP='UPDATE' AND OLD.order_id IS DISTINCT FROM NEW.order_id THEN PERFORM public.recompute_order_stock(OLD.order_id); END IF;
 RETURN NULL;
END; $$;
DROP TRIGGER trg_handle_order_item_stock ON public.order_items;
CREATE CONSTRAINT TRIGGER trg_handle_order_item_stock AFTER INSERT OR UPDATE OR DELETE ON public.order_items DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.handle_order_item_stock();

CREATE OR REPLACE FUNCTION public.handle_order_item_option_stock()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _oid uuid; _old_oid uuid;
BEGIN
 SELECT order_id INTO _oid FROM public.order_items WHERE id=CASE WHEN TG_OP='DELETE' THEN OLD.order_item_id ELSE NEW.order_item_id END;
 IF _oid IS NOT NULL THEN PERFORM public.recompute_order_stock(_oid); END IF;
 IF TG_OP='UPDATE' AND OLD.order_item_id IS DISTINCT FROM NEW.order_item_id THEN
 SELECT order_id INTO _old_oid FROM public.order_items WHERE id=OLD.order_item_id;
 IF _old_oid IS NOT NULL THEN PERFORM public.recompute_order_stock(_old_oid); END IF;
 END IF;
 RETURN NULL;
END; $$;
DROP TRIGGER trg_handle_order_item_option_stock ON public.order_item_options;
CREATE CONSTRAINT TRIGGER trg_handle_order_item_option_stock AFTER INSERT OR UPDATE OR DELETE ON public.order_item_options DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.handle_order_item_option_stock();