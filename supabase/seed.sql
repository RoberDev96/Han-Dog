insert into public.categories (id, name, slug, sort_order, is_active)
values
  ('00000000-0000-4000-8000-000000000001', 'Clásicos', 'clasicos', 1, true),
  ('00000000-0000-4000-8000-000000000002', 'Especiales', 'especiales', 2, true),
  ('00000000-0000-4000-8000-000000000003', 'Veggie', 'veggie', 3, true),
  ('00000000-0000-4000-8000-000000000004', 'Bebidas', 'bebidas', 4, true)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

insert into public.products (
  id, category_id, name, description, price, image_url, is_active, is_featured, sort_order
)
values
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'Han Clásico', 'Salchicha, salsa han y cebolla.', 4200, 'https://placehold.co/600x400/ffc93c/1a1210/png?text=Han+Dog', true, true, 1),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', 'Americano', 'Mostaza, ketchup y papitas.', 3900, 'https://placehold.co/600x400/e8372c/fff7ec/png?text=Americano', true, false, 2),
  ('10000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000001', 'Chori Dog', 'Chorizo parrillero y chimichurri.', 4800, 'https://placehold.co/600x400/ff4fa3/1a1210/png?text=Chori+Dog', true, false, 3),
  ('10000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000002', 'Han Cheese', 'Doble cheddar, panceta y salsa barbacoa.', 5600, 'https://placehold.co/600x400/ffc93c/1a1210/png?text=Han+Cheese', true, true, 1),
  ('10000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000002', 'Bacon Bomb', 'Panceta crocante, huevo y salsa picante.', 5900, 'https://placehold.co/600x400/e8372c/fff7ec/png?text=Bacon+Bomb', true, true, 2),
  ('10000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000002', 'Mexicano', 'Guacamole, porotos negros y jalapeños.', 5200, 'https://placehold.co/600x400/ffc93c/1a1210/png?text=Mexicano', true, false, 3),
  ('10000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000003', 'Verde', 'Salchicha vegetal, palta y pepino.', 4600, 'https://placehold.co/600x400/72ad62/fff7ec/png?text=Verde', true, true, 1),
  ('10000000-0000-4000-8000-000000000008', '00000000-0000-4000-8000-000000000003', 'Falafel Dog', 'Falafel, hummus y vegetales.', 4900, 'https://placehold.co/600x400/72ad62/fff7ec/png?text=Falafel', true, false, 2),
  ('10000000-0000-4000-8000-000000000009', '00000000-0000-4000-8000-000000000003', 'Hongos', 'Hongos salteados y salsa mostaza.', 4700, 'https://placehold.co/600x400/72ad62/fff7ec/png?text=Hongos', true, false, 3),
  ('10000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000004', 'Gaseosa', 'Lata', 1800, null, true, false, 1),
  ('10000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000004', 'Agua', 'Sin gas', 1500, null, true, false, 2),
  ('10000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000004', 'Cerveza Stella', 'Botella', 3500, null, true, false, 3),
  ('10000000-0000-4000-8000-000000000013', '00000000-0000-4000-8000-000000000001', 'Corn Dog', 'Korean street food para armar a tu gusto.', 3800, '/han-dog-hero.jpg', true, true, 1),
  ('10000000-0000-4000-8000-000000000016', '00000000-0000-4000-8000-000000000004', 'Soju', 'Botella · +18', 4500, null, true, false, 4)
on conflict (id) do update set
  category_id = excluded.category_id,
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  image_url = excluded.image_url,
  is_active = excluded.is_active,
  is_featured = excluded.is_featured,
  sort_order = excluded.sort_order;

insert into public.option_groups (
  id, product_id, name, selection_type, is_required, min_selections, max_selections, sort_order, is_active
)
select
  ('20000000-0000-4000-8000-' || right(p.id::text, 12))::uuid,
  p.id,
  'Extras',
  'multiple',
  false,
  0,
  3,
  1,
  true
from public.products p
where p.id between '10000000-0000-4000-8000-000000000001'::uuid
  and '10000000-0000-4000-8000-000000000009'::uuid
on conflict (id) do update set
  name = excluded.name,
  selection_type = excluded.selection_type,
  is_required = excluded.is_required,
  min_selections = excluded.min_selections,
  max_selections = excluded.max_selections,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

insert into public.option_items (id, option_group_id, name, price_delta, is_active, sort_order)
select
  ('30000000-0000-4000-8000-' || lpad((right(g.product_id::text, 12)::bigint * 10 + option_data.sort_order)::text, 12, '0'))::uuid,
  g.id,
  option_data.name,
  option_data.price_delta,
  true,
  option_data.sort_order
from public.option_groups g
cross join (values
  ('Cheddar', 900::numeric, 1),
  ('Panceta', 1200::numeric, 2),
  ('Cebolla crispy', 700::numeric, 3)
) as option_data(name, price_delta, sort_order)
where g.id::text like '20000000-0000-4000-8000-%'
on conflict (id) do update set
  option_group_id = excluded.option_group_id,
  name = excluded.name,
  price_delta = excluded.price_delta,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order;

insert into public.option_groups (
  id, product_id, name, selection_type, is_required, min_selections, max_selections, sort_order, is_active
)
values
  ('20000000-0000-4000-8000-000000000013', '10000000-0000-4000-8000-000000000013', 'Base', 'single', true, 1, 1, 1, true),
  ('20000000-0000-4000-8000-000000000014', '10000000-0000-4000-8000-000000000013', 'Rebozado', 'single', true, 1, 1, 2, true),
  ('20000000-0000-4000-8000-000000000015', '10000000-0000-4000-8000-000000000013', 'Salsas', 'multiple', false, 0, 3, 3, true)
on conflict (id) do update set
  name = excluded.name,
  selection_type = excluded.selection_type,
  is_required = excluded.is_required,
  min_selections = excluded.min_selections,
  max_selections = excluded.max_selections,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

insert into public.option_items (id, option_group_id, name, price_delta, is_active, sort_order)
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
on conflict (id) do update set
  option_group_id = excluded.option_group_id,
  name = excluded.name,
  price_delta = excluded.price_delta,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order;

insert into public.store_settings (
  id, store_name, is_open, payment_cash, payment_transfer, payment_transfer_alias, whatsapp
)
values (1, 'Han Dog', true, true, true, 'HANDOG.PAGO', '5491122334455')
on conflict (id) do update set
  store_name = excluded.store_name,
  is_open = excluded.is_open,
  payment_cash = excluded.payment_cash,
  payment_transfer = excluded.payment_transfer,
  payment_transfer_alias = excluded.payment_transfer_alias,
  whatsapp = excluded.whatsapp;
