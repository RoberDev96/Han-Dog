alter table public.orders
  add column pickup_minutes smallint
  constraint orders_pickup_minutes_check
  check (pickup_minutes is null or pickup_minutes in (15, 30, 45));

create or replace function public.create_order(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_order_day date;
  v_number integer;
  v_item jsonb;
begin
  if jsonb_typeof(payload->'items') is distinct from 'array' then
    raise exception 'order items must be an array';
  end if;

  if jsonb_array_length(payload->'items') = 0 then
    raise exception 'order must contain at least one item';
  end if;

  v_order_day := timezone('America/Argentina/Buenos_Aires', now())::date;
  v_number := public.next_daily_order_number();

  insert into public.orders (
    order_day,
    daily_number,
    customer_name,
    customer_phone,
    status,
    payment_method,
    pickup_minutes,
    subtotal,
    total,
    notes
  )
  values (
    v_order_day,
    v_number,
    payload->>'customerName',
    payload->>'customerPhone',
    'pending',
    (payload->>'paymentMethod')::public.payment_method,
    (payload->>'time')::smallint,
    (payload->>'subtotal')::numeric,
    (payload->>'total')::numeric,
    nullif(payload->>'notes', '')
  )
  returning * into v_order;

  for v_item in select value from jsonb_array_elements(payload->'items')
  loop
    insert into public.order_items (
      order_id,
      product_id,
      product_name,
      unit_price,
      quantity,
      options,
      notes
    )
    values (
      v_order.id,
      (v_item->>'productId')::uuid,
      v_item->>'productName',
      (v_item->>'unitPrice')::numeric,
      (v_item->>'quantity')::integer,
      coalesce(v_item->'options', '[]'::jsonb),
      nullif(v_item->>'notes', '')
    );
  end loop;

  return jsonb_build_object(
    'id', v_order.id,
    'dailyNumber', v_number,
    'orderDay', v_order.order_day,
    'phone', v_order.customer_phone
  );
end;
$$;

revoke all on function public.create_order(jsonb) from public, anon, authenticated;
grant execute on function public.create_order(jsonb) to service_role;
