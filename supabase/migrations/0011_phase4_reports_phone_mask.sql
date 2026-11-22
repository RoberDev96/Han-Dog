create or replace function public.get_order_public(p_order_id uuid, p_phone text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_items jsonb;
  v_order_json jsonb;
  v_phone_digits text;
  v_masked_phone text;
begin
  select *
  into v_order
  from public.orders
  where id = p_order_id
    and customer_phone = p_phone;

  if v_order.id is null then
    return null;
  end if;

  select jsonb_agg(to_jsonb(oi) order by oi.created_at, oi.id)
  into v_items
  from public.order_items oi
  where oi.order_id = v_order.id;

  v_phone_digits := regexp_replace(v_order.customer_phone, '[^0-9]', '', 'g');
  if v_phone_digits like '549%' and length(v_phone_digits) >= 11 then
    v_masked_phone := '+54 9 ' || substring(v_phone_digits from 4 for 2)
      || ' **** ' || right(v_phone_digits, 4);
  elsif v_phone_digits like '54%' and length(v_phone_digits) >= 10 then
    v_masked_phone := '+54 ' || substring(v_phone_digits from 3 for 2)
      || ' **** ' || right(v_phone_digits, 4);
  else
    v_masked_phone := repeat('*', greatest(length(v_phone_digits) - 4, 0))
      || right(v_phone_digits, 4);
  end if;

  v_order_json := jsonb_set(
    to_jsonb(v_order),
    '{customer_phone}',
    to_jsonb(v_masked_phone)
  );

  return jsonb_build_object(
    'order', v_order_json,
    'items', coalesce(v_items, '[]'::jsonb)
  );
end;
$$;

revoke all on function public.get_order_public(uuid, text) from public;
grant execute on function public.get_order_public(uuid, text) to anon, authenticated;
