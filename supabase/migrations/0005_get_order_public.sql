create or replace function public.get_order_public(p_order_id uuid, p_phone text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_items jsonb;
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

  return jsonb_build_object(
    'order', to_jsonb(v_order),
    'items', coalesce(v_items, '[]'::jsonb)
  );
end;
$$;

revoke all on function public.get_order_public(uuid, text) from public;
grant execute on function public.get_order_public(uuid, text) to anon, authenticated;
