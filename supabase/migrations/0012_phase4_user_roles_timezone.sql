-- Allow admins to view and manage admin/staff accounts while protecting
-- superadmin rows and preventing admins from changing their own account.
drop policy if exists "admins read all admin roles" on public.admin_users;
create policy "admins read all admin roles"
on public.admin_users for select to authenticated
using ((select public.is_admin()));

drop policy if exists "admins insert non-superadmin roles" on public.admin_users;
create policy "admins insert non-superadmin roles"
on public.admin_users for insert to authenticated
with check (
  (select public.current_user_role()) = 'admin'
  and role in ('admin', 'staff')
);

drop policy if exists "admins update other non-superadmin roles" on public.admin_users;
create policy "admins update other non-superadmin roles"
on public.admin_users for update to authenticated
using (
  (select public.current_user_role()) = 'admin'
  and user_id <> (select auth.uid())
  and role <> 'superadmin'
)
with check (
  (select public.current_user_role()) = 'admin'
  and user_id <> (select auth.uid())
  and role in ('admin', 'staff')
);

drop policy if exists "admins delete other non-superadmins" on public.admin_users;
create policy "admins delete other non-superadmins"
on public.admin_users for delete to authenticated
using (
  (select public.current_user_role()) = 'admin'
  and user_id <> (select auth.uid())
  and role <> 'superadmin'
);

-- Keep the daily counter, order_day, and order number on the Buenos Aires
-- business date. This also persists the manual function adjustment in history.
create or replace function public.next_daily_order_number()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_next integer;
begin
  insert into public.order_counters (day, last_number)
  values (timezone('America/Argentina/Buenos_Aires', now())::date, 1)
  on conflict (day) do update
    set last_number = public.order_counters.last_number + 1
  returning last_number into v_next;

  return v_next;
end;
$$;

revoke all on function public.next_daily_order_number() from public, anon, authenticated;
grant execute on function public.next_daily_order_number() to service_role;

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
