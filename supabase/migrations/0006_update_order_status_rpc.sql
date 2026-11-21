create or replace function public.update_order_status(p_order_id uuid, p_status text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.has_admin_access() then
    raise exception 'forbidden';
  end if;

  update public.orders
  set status = p_status::public.order_status,
      updated_at = now()
  where id = p_order_id;

  return found;
end;
$$;

revoke all on function public.update_order_status(uuid, text) from public;
grant execute on function public.update_order_status(uuid, text) to authenticated;
