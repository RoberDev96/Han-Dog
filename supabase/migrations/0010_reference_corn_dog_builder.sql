insert into public.categories (id, name, slug, sort_order, is_active)
values
  ('00000000-0000-4000-8000-000000000001', 'Clásicos', 'clasicos', 1, true),
  ('00000000-0000-4000-8000-000000000004', 'Bebidas', 'bebidas', 4, true)
on conflict (id) do update
set name = excluded.name,
    slug = excluded.slug,
    sort_order = excluded.sort_order,
    is_active = excluded.is_active;

insert into public.products (
  id, category_id, name, description, price, image_url,
  is_active, is_featured, sort_order
)
values
  (
    '10000000-0000-4000-8000-000000000013',
    '00000000-0000-4000-8000-000000000001',
    'Corn Dog',
    'Korean street food para armar a tu gusto.',
    3800,
    '/han-dog-hero.jpg',
    true,
    true,
    1
  ),
  (
    '10000000-0000-4000-8000-000000000010',
    '00000000-0000-4000-8000-000000000004',
    'Gaseosa',
    'Lata',
    1800,
    null,
    true,
    false,
    1
  ),
  (
    '10000000-0000-4000-8000-000000000011',
    '00000000-0000-4000-8000-000000000004',
    'Agua',
    'Sin gas',
    1500,
    null,
    true,
    false,
    2
  ),
  (
    '10000000-0000-4000-8000-000000000012',
    '00000000-0000-4000-8000-000000000004',
    'Cerveza Stella',
    'Botella',
    3500,
    null,
    true,
    false,
    3
  ),
  (
    '10000000-0000-4000-8000-000000000016',
    '00000000-0000-4000-8000-000000000004',
    'Soju',
    'Botella · +18',
    4500,
    null,
    true,
    false,
    4
  )
on conflict (id) do update
set category_id = excluded.category_id,
    name = excluded.name,
    description = excluded.description,
    price = excluded.price,
    image_url = excluded.image_url,
    is_active = excluded.is_active,
    is_featured = excluded.is_featured,
    sort_order = excluded.sort_order,
    updated_at = now();

delete from public.option_groups
where product_id = '10000000-0000-4000-8000-000000000013';

insert into public.option_groups (
  id, product_id, name, selection_type, is_required,
  min_selections, max_selections, sort_order, is_active
)
values
  (
    '20000000-0000-4000-8000-000000000013',
    '10000000-0000-4000-8000-000000000013',
    'Base',
    'single',
    true,
    1,
    1,
    1,
    true
  ),
  (
    '20000000-0000-4000-8000-000000000014',
    '10000000-0000-4000-8000-000000000013',
    'Rebozado',
    'single',
    true,
    1,
    1,
    2,
    true
  ),
  (
    '20000000-0000-4000-8000-000000000015',
    '10000000-0000-4000-8000-000000000013',
    'Salsas',
    'multiple',
    false,
    0,
    3,
    3,
    true
  );

insert into public.option_items (
  id, option_group_id, name, price_delta, is_active, sort_order
)
values
  ('30000000-0000-4000-8000-000000000131', '20000000-0000-4000-8000-000000000013', 'Salchicha', 0, true, 1),
  ('30000000-0000-4000-8000-000000000132', '20000000-0000-4000-8000-000000000013', 'Mozzarella', 400, true, 2),
  ('30000000-0000-4000-8000-000000000133', '20000000-0000-4000-8000-000000000013', 'Mitad y mitad', 1000, true, 3),
  ('30000000-0000-4000-8000-000000000141', '20000000-0000-4000-8000-000000000014', 'Clásico', 0, true, 1),
  ('30000000-0000-4000-8000-000000000142', '20000000-0000-4000-8000-000000000014', 'Papa cubitos', 600, true, 2),
  ('30000000-0000-4000-8000-000000000143', '20000000-0000-4000-8000-000000000014', 'Crunchy', 600, true, 3),
  ('30000000-0000-4000-8000-000000000151', '20000000-0000-4000-8000-000000000015', 'Mayonesa', 300, true, 1),
  ('30000000-0000-4000-8000-000000000152', '20000000-0000-4000-8000-000000000015', 'Ketchup', 300, true, 2),
  ('30000000-0000-4000-8000-000000000153', '20000000-0000-4000-8000-000000000015', 'Mostaza', 300, true, 3),
  ('30000000-0000-4000-8000-000000000154', '20000000-0000-4000-8000-000000000015', 'Picante coreana', 400, true, 4)
on conflict (id) do update
set option_group_id = excluded.option_group_id,
    name = excluded.name,
    price_delta = excluded.price_delta,
    is_active = excluded.is_active,
    sort_order = excluded.sort_order,
    updated_at = now();
