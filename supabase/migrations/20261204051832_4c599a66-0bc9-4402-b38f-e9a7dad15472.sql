CREATE OR REPLACE FUNCTION public.apply_stock_delta(_restaurant_id uuid, _group_id uuid, _delta integer, _type stock_movement_type, _reference uuid, _notes text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 INSERT INTO public.restaurant_stock(restaurant_id,group_id,quantity) VALUES(_restaurant_id,_group_id,_delta) ON CONFLICT(restaurant_id,group_id) DO UPDATE SET quantity=public.restaurant_stock.quantity+_delta,updated_at=now();
 INSERT INTO public.stock_movements(restaurant_id,group_id,quantity,type,reference_id,notes) VALUES(_restaurant_id,_group_id,_delta,_type,_reference,_notes);
END; $$;

CREATE OR REPLACE FUNCTION public.recompute_order_stock(_order_id uuid)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
 _ord record; _consumed boolean; _r record; _desired int; _delta int; _note text; _mtype stock_movement_type;
BEGIN
 SELECT id, restaurant_id, status, external_source, order_type INTO _ord FROM public.orders WHERE id = _order_id;
 IF _ord.id IS NULL THEN RETURN; END IF;
 IF _ord.external_source IN ('ifood','quero') THEN RETURN; END IF;
 IF _ord.order_type = 'pdv' THEN _consumed := _ord.status = 'delivered';
 ELSE _consumed := _ord.status IN ('accepted','preparing','awaiting_pickup','out_for_delivery','delivered'); END IF;
 FOR _r IN
 WITH desired AS (
 SELECT psc.group_id, SUM(oi.quantity * psc.quantity_per_unit)::int AS qty FROM public.order_items oi JOIN public.product_stock_consumption psc ON psc.product_id = oi.product_id WHERE oi.order_id = _order_id GROUP BY psc.group_id
 UNION ALL
 SELECT opi.stock_group_id AS group_id, SUM(oi.quantity * opi.stock_quantity_per_unit)::int AS qty FROM public.order_items oi JOIN public.order_item_options oio ON oio.order_item_id = oi.id JOIN public.option_items opi ON opi.id = oio.option_item_id WHERE oi.order_id = _order_id AND opi.stock_group_id IS NOT NULL GROUP BY opi.stock_group_id
 ), desired_agg AS (SELECT group_id,SUM(qty)::int AS qty FROM desired GROUP BY group_id), existing AS (
 SELECT group_id,SUM(quantity)::int AS net FROM public.stock_movements WHERE reference_id = _order_id AND type IN ('order_consumption'::stock_movement_type,'order_revert'::stock_movement_type) GROUP BY group_id
 )
 SELECT COALESCE(d.group_id,e.group_id) AS group_id,COALESCE(d.qty,0) AS desired_qty,COALESCE(e.net,0) AS applied_net FROM desired_agg d FULL OUTER JOIN existing e ON e.group_id=d.group_id
 LOOP
 _desired:=CASE WHEN _consumed THEN _r.desired_qty ELSE 0 END;
 _delta:=(-_desired)-_r.applied_net;
 IF _delta=0 THEN CONTINUE; END IF;
 IF _delta<0 THEN _mtype:='order_consumption'::stock_movement_type; _note:=CASE WHEN _ord.order_type='pdv' THEN 'PDV entregue' ELSE 'Pedido aceito' END;
 ELSE _mtype:='order_revert'::stock_movement_type; _note:=CASE WHEN _ord.status='cancelled' THEN 'Pedido cancelado - crédito de estoque' ELSE 'Pedido revertido' END; END IF;
 PERFORM public.apply_stock_delta(_ord.restaurant_id,_r.group_id,_delta,_mtype,_order_id,_note);
 END LOOP;
END;
$function$;

DO $$ DECLARE _definition text; BEGIN
 SELECT pg_get_functiondef('public.debit_external_order_stock(uuid)'::regprocedure) INTO _definition;
 _definition:=replace(_definition,'INTO _ord FROM public.orders WHERE id = _order_id FOR UPDATE;','INTO _ord FROM public.orders WHERE id = _order_id;');
 _definition:=replace(_definition,'concat(_ord.external_source, '' entregue · '', _it.quantity, '' × '', _it.product_name, '' → '', _qty, '' '', _consumption.group_name, '' ('', _consumption.quantity_per_unit, '' por unidade)'')','_ord.external_source || '' entregue - débito automático''');
 EXECUTE _definition;
 SELECT pg_get_functiondef('public.link_external_stock_item(uuid,uuid,boolean)'::regprocedure) INTO _definition;
 _definition:=replace(_definition,'concat(_log.source, '' entregue · vínculo manual · '', _log.order_item_quantity, '' × '', _log.order_item_name, '' → '', _qty, '' '', _c.group_name, '' ('', _c.quantity_per_unit, '' por unidade)'')','_log.source || '' entregue - vínculo manual''');
 EXECUTE _definition;
END $$;

CREATE OR REPLACE FUNCTION public.handle_order_item_stock() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN PERFORM public.recompute_order_stock(NEW.order_id); RETURN NEW; END; $$;
DROP TRIGGER trg_handle_order_item_stock ON public.order_items;
CREATE TRIGGER trg_handle_order_item_stock AFTER INSERT ON public.order_items FOR EACH ROW EXECUTE FUNCTION public.handle_order_item_stock();
CREATE OR REPLACE FUNCTION public.handle_order_item_option_stock() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _oid uuid; BEGIN SELECT order_id INTO _oid FROM public.order_items WHERE id=NEW.order_item_id; IF _oid IS NOT NULL THEN PERFORM public.recompute_order_stock(_oid); END IF; RETURN NEW; END; $$;
DROP TRIGGER trg_handle_order_item_option_stock ON public.order_item_options;
CREATE TRIGGER trg_handle_order_item_option_stock AFTER INSERT ON public.order_item_options FOR EACH ROW EXECUTE FUNCTION public.handle_order_item_option_stock();
DROP FUNCTION public.order_stock_components(uuid);
ALTER TABLE public.option_items DROP COLUMN stock_included_in_product;
ALTER TABLE public.stock_movements DROP COLUMN consumption_details;