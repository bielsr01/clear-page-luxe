-- Regression checks use real orders in a rolled-back subtransaction.
-- No order status is changed, no sale or notification is created.
DO $test$
DECLARE
 _order uuid; _combo uuid; _cox uuid; _drink uuid; _net numeric; _qty numeric;
 _before int; _after int; _option uuid; _external uuid;
BEGIN
 BEGIN
  SELECT id INTO STRICT _order FROM public.orders WHERE order_number=14644;
  SELECT id INTO STRICT _combo FROM public.orders WHERE order_number=14643;
  SELECT id INTO STRICT _cox FROM public.stock_groups WHERE name='Coxinhas';
  SELECT id INTO STRICT _drink FROM public.stock_groups WHERE name='Bebidas 200ml';
  SELECT sum(quantity) INTO _qty FROM public.order_stock_components(_order) WHERE group_id=_cox;
  IF _qty IS DISTINCT FROM 50::numeric THEN RAISE EXCEPTION '50 coxinhas must consume 50, got %',_qty; END IF;
  SELECT sum(quantity) INTO _qty FROM public.order_stock_components(_order) WHERE group_id=_drink;
  IF _qty IS DISTINCT FROM 1::numeric THEN RAISE EXCEPTION 'One drink must consume one drink, got %',_qty; END IF;
  SELECT sum(quantity) INTO _qty FROM public.order_stock_components(_combo) WHERE group_id=_cox;
  IF _qty IS DISTINCT FROM 30::numeric THEN RAISE EXCEPTION 'Three flavors must not turn 30 coxinhas into 33'; END IF;
  SELECT sum(quantity) INTO _qty FROM public.order_stock_components(_combo) WHERE group_id=_drink;
  IF _qty IS DISTINCT FROM 1::numeric THEN RAISE EXCEPTION 'Included combo drink must not be debited twice'; END IF;
  SELECT io.option_item_id INTO STRICT _option FROM public.order_item_options io JOIN public.order_items oi ON oi.id=io.order_item_id JOIN public.option_items op ON op.id=io.option_item_id WHERE oi.order_id=_order AND op.stock_group_id=_cox;
  UPDATE public.option_items SET stock_included_in_product=false WHERE id=_option;
  SELECT sum(quantity) INTO _qty FROM public.order_stock_components(_order) WHERE group_id=_cox;
  IF _qty IS DISTINCT FROM 51::numeric THEN RAISE EXCEPTION 'Explicit additional option must remain additive'; END IF;
  UPDATE public.option_items SET stock_included_in_product=true WHERE id=_option;
  PERFORM public.recompute_order_stock(_order);
  SELECT sum(quantity) INTO _net FROM public.stock_movements WHERE reference_id=_order AND group_id=_cox AND type IN ('order_consumption','order_revert');
  IF _net IS DISTINCT FROM -50::numeric THEN RAISE EXCEPTION 'Stock net must be -50, got %',_net; END IF;
  SELECT count(*) INTO _before FROM public.stock_movements WHERE reference_id=_order;
  PERFORM public.recompute_order_stock(_order);
  SELECT count(*) INTO _after FROM public.stock_movements WHERE reference_id=_order;
  IF _after<>_before THEN RAISE EXCEPTION 'Recomputing twice must not debit twice'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.stock_movements WHERE reference_id=_order AND group_id=_cox AND jsonb_path_exists(consumption_details,'$[*] ? (@.quantity == 50)')) THEN RAISE EXCEPTION 'New movement must save the 50-unit composition'; END IF;
  SELECT o.id INTO STRICT _external FROM public.orders o WHERE external_source='ifood' AND status='delivered' AND EXISTS(SELECT 1 FROM public.external_stock_logs l WHERE l.order_id=o.id) ORDER BY created_at DESC LIMIT 1;
  SELECT count(*) INTO _before FROM public.stock_movements WHERE reference_id=_external;
  PERFORM public.debit_external_order_stock(_external);
  PERFORM public.recompute_order_stock(_external);
  SELECT count(*) INTO _after FROM public.stock_movements WHERE reference_id=_external;
  IF _after<>_before THEN RAISE EXCEPTION 'External orders must neither debit twice nor be reverted by own-order logic'; END IF;
  RAISE EXCEPTION USING ERRCODE='PST01',MESSAGE='rollback successful stock regression tests';
 EXCEPTION WHEN SQLSTATE 'PST01' THEN
  RAISE NOTICE '9 stock regression checks passed; all test writes rolled back';
 END;
END $test$;
