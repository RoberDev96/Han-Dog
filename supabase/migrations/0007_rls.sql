create policy "active categories are public"
on public.categories for select to anon, authenticated
using (is_active);
create policy "admins read all categories"
on public.categories for select to authenticated
using ((select public.is_admin()));
create policy "admins manage categories"
on public.categories for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "active products are public"
on public.products for select to anon, authenticated
using (is_active);
create policy "admins read all products"
on public.products for select to authenticated
using ((select public.is_admin()));
create policy "admins manage products"
on public.products for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "active product option groups are public"
on public.option_groups for select to anon, authenticated
using (
  is_active
  and exists (
    select 1 from public.products p
    where p.id = product_id and p.is_active
  )
);
create policy "admins read all option groups"
on public.option_groups for select to authenticated
using ((select public.is_admin()));
create policy "admins manage option groups"
on public.option_groups for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "active option items are public"
on public.option_items for select to anon, authenticated
using (
  is_active
  and exists (
    select 1
    from public.option_groups og
    join public.products p on p.id = og.product_id
    where og.id = option_group_id
      and og.is_active
      and p.is_active
  )
);
create policy "admins read all option items"
on public.option_items for select to authenticated
using ((select public.is_admin()));
create policy "admins manage option items"
on public.option_items for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "admins read orders"
on public.orders for select to authenticated
using ((select public.has_admin_access()));
create policy "admins update orders"
on public.orders for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "admins read order items"
on public.order_items for select to authenticated
using ((select public.has_admin_access()));

create policy "store settings are public"
on public.store_settings for select to anon, authenticated
using (true);
create policy "admins update store settings"
on public.store_settings for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "users read own admin role"
on public.admin_users for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_superadmin()));
create policy "superadmins manage admin roles"
on public.admin_users for all to authenticated
using ((select public.is_superadmin()))
with check ((select public.is_superadmin()));

grant select on public.categories, public.products, public.option_groups, public.option_items, public.store_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.option_groups, public.option_items to authenticated;
grant update on public.store_settings to authenticated;
grant select, update on public.orders to authenticated;
grant select on public.order_items, public.admin_users to authenticated;
grant insert, update, delete on public.admin_users to authenticated;

revoke all on public.order_counters from anon, authenticated;
