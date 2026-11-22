insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'products',
  'products',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "product images are public" on storage.objects;
drop policy if exists "admins upload product images" on storage.objects;
drop policy if exists "admins update product images" on storage.objects;
drop policy if exists "admins delete product images" on storage.objects;

create policy "product images are public"
on storage.objects for select to public
using (bucket_id = 'products');

create policy "admins upload product images"
on storage.objects for insert to authenticated
with check (bucket_id = 'products' and (select public.is_admin()));

create policy "admins update product images"
on storage.objects for update to authenticated
using (bucket_id = 'products' and (select public.is_admin()))
with check (bucket_id = 'products' and (select public.is_admin()));

create policy "admins delete product images"
on storage.objects for delete to authenticated
using (bucket_id = 'products' and (select public.is_admin()));

create or replace function public.save_product(payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product_id uuid;
  v_group_id uuid;
  v_group jsonb;
  v_item jsonb;
  v_group_order integer := 0;
  v_item_order integer;
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  v_product_id := nullif(payload->>'id', '')::uuid;

  if v_product_id is null then
    insert into public.products (
      category_id, name, description, price, image_url,
      is_active, is_featured, sort_order
    )
    values (
      (payload->>'categoryId')::uuid,
      payload->>'name',
      nullif(payload->>'description', ''),
      (payload->>'price')::numeric,
      nullif(payload->>'imageUrl', ''),
      coalesce((payload->>'isActive')::boolean, true),
      coalesce((payload->>'isFeatured')::boolean, false),
      coalesce((payload->>'sortOrder')::integer, 0)
    )
    returning id into v_product_id;
  else
    update public.products
    set category_id = (payload->>'categoryId')::uuid,
        name = payload->>'name',
        description = nullif(payload->>'description', ''),
        price = (payload->>'price')::numeric,
        image_url = nullif(payload->>'imageUrl', ''),
        is_active = coalesce((payload->>'isActive')::boolean, true),
        is_featured = coalesce((payload->>'isFeatured')::boolean, false),
        updated_at = now()
    where id = v_product_id;

    if not found then
      raise exception 'product not found' using errcode = 'P0002';
    end if;
  end if;

  delete from public.option_groups where product_id = v_product_id;

  for v_group in
    select value
    from jsonb_array_elements(coalesce(payload->'optionGroups', '[]'::jsonb))
  loop
    v_group_order := v_group_order + 1;
    insert into public.option_groups (
      product_id, name, selection_type, is_required,
      min_selections, max_selections, sort_order, is_active
    )
    values (
      v_product_id,
      v_group->>'name',
      (v_group->>'selectionType')::public.option_selection,
      coalesce((v_group->>'isRequired')::boolean, false),
      coalesce((v_group->>'minSelections')::integer, 0),
      coalesce((v_group->>'maxSelections')::integer, 1),
      v_group_order,
      true
    )
    returning id into v_group_id;

    v_item_order := 0;
    for v_item in
      select value
      from jsonb_array_elements(coalesce(v_group->'items', '[]'::jsonb))
    loop
      v_item_order := v_item_order + 1;
      insert into public.option_items (
        option_group_id, name, price_delta, sort_order, is_active
      )
      values (
        v_group_id,
        v_item->>'name',
        coalesce((v_item->>'priceDelta')::numeric, 0),
        v_item_order,
        true
      );
    end loop;
  end loop;

  return v_product_id;
end;
$$;

revoke all on function public.save_product(jsonb) from public, anon;
grant execute on function public.save_product(jsonb) to authenticated;

create or replace function public.save_category(payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_category_id uuid;
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  v_category_id := nullif(payload->>'id', '')::uuid;

  if v_category_id is null then
    insert into public.categories (name, slug, sort_order, is_active)
    values (
      payload->>'name',
      payload->>'slug',
      coalesce((payload->>'sortOrder')::integer, 0),
      coalesce((payload->>'isActive')::boolean, true)
    )
    returning id into v_category_id;
  else
    update public.categories
    set name = payload->>'name',
        slug = payload->>'slug',
        sort_order = coalesce((payload->>'sortOrder')::integer, 0),
        is_active = coalesce((payload->>'isActive')::boolean, true),
        updated_at = now()
    where id = v_category_id;

    if not found then
      raise exception 'category not found' using errcode = 'P0002';
    end if;
  end if;

  if not coalesce((payload->>'isActive')::boolean, true) then
    update public.products
    set is_active = false,
        updated_at = now()
    where category_id = v_category_id;
  end if;

  return v_category_id;
end;
$$;

revoke all on function public.save_category(jsonb) from public, anon;
grant execute on function public.save_category(jsonb) to authenticated;

create or replace function public.deactivate_category(p_category_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  update public.categories
  set is_active = false,
      updated_at = now()
  where id = p_category_id;

  if not found then
    return false;
  end if;

  update public.products
  set is_active = false,
      updated_at = now()
  where category_id = p_category_id;

  return true;
end;
$$;

revoke all on function public.deactivate_category(uuid) from public, anon;
grant execute on function public.deactivate_category(uuid) to authenticated;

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
  v_masked_phone :=
    repeat('*', greatest(length(v_phone_digits) - 4, 0))
    || right(v_phone_digits, 4);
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

do $$
begin
  if exists (
    select 1
    from pg_publication
    where pubname = 'supabase_realtime'
  ) and not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'orders'
  ) then
    execute 'alter publication supabase_realtime add table public.orders';
  end if;
end;
$$;
