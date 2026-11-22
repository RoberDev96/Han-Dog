# Han Dog

Storefront de retiro y dashboard administrativo conectado a Supabase. Pagos mock solo en efectivo o transferencia; no incluye Mercado Pago.

## Desarrollo local

1. Instalar dependencias: `npm install`.
2. Copiar `.env.local.example` a `.env.local` y completar la URL, publishable key y secret key de Supabase. `SUPABASE_SECRET_KEY` solo se usa en servidor y nunca debe tener el prefijo `NEXT_PUBLIC_`.
3. Iniciar la aplicación: `npm run dev`.

## Configurar Supabase

Las migraciones versionadas están en `supabase/migrations/`; el seed reproducible es `supabase/seed.sql`.

1. Crear un access token en Supabase y autenticar el CLI: `npx supabase login`.
2. Enlazar el proyecto remoto: `npx supabase link --project-ref <project-ref>`. El project ref es el subdominio de `NEXT_PUBLIC_SUPABASE_URL`.
3. Aplicar solo las migraciones pendientes: `npm run db:push` (equivale a `supabase db push`; no reinicia ni resetea la base).
4. Para cargar datos, abrir el SQL Editor del Dashboard de Supabase y ejecutar el contenido de `supabase/seed.sql`. Este seed es idempotente para los IDs que define.
5. Si el schema cambia, regenerar los tipos con `npm run db:types > src/types/database.ts`.

## Crear el primer superadmin

1. En Supabase → Authentication → Users, seleccionar **Add user** e ingresar email y contraseña con confirmación automática.
2. Copiar el UUID del usuario creado.
3. En el SQL Editor, ejecutar:

```sql
insert into public.admin_users (user_id, role)
values ('<uuid-del-usuario>', 'superadmin');
```

Repetir con `admin` o `staff` para asignar otros roles. No hay registro público.

## Roles

- `superadmin`: acceso administrativo completo y gestión de usuarios vía Supabase.
- `admin`: gestión de productos, categorías y ajustes, además de administración de pedidos.
- `staff`: ver pedidos y cambiar sus estados.

El dashboard permite crear, editar y desactivar productos/categorías, subir imágenes al bucket público `products` y actualizar ajustes de la tienda. Los pedidos y sus indicadores se actualizan con Realtime. El carrito se persiste en el navegador; catálogo, pedidos, usuarios y ajustes usan Supabase.
