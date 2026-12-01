# Han Dog

Aplicación web para la venta de Corn Dogs con retiro en el local y un panel privado para administrar pedidos y la tienda. El frontend y las operaciones de datos están conectados a Supabase.

> El checkout admite efectivo y transferencia como métodos configurables. No integra una pasarela de pago ni procesa pagos en línea.

## Contenido

- [Funciones](#funciones)
- [Tecnologías](#tecnologías)
- [Requisitos](#requisitos)
- [Inicio rápido](#inicio-rápido)
- [Configurar Supabase](#configurar-supabase)
- [Crear el primer usuario administrador](#crear-el-primer-usuario-administrador)
- [Roles](#roles)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Comandos](#comandos)
- [Seguridad y datos](#seguridad-y-datos)
- [Licencia](#licencia)

## Funciones

### Tienda

- Configurador de Corn Dogs por base, rebozado y salsas, con bebida opcional.
- Carrito persistente en el navegador, edición de cantidades y notas por producto.
- Checkout para pedidos de retiro, con nombre, teléfono, horario y método de pago disponible.
- Consulta y seguimiento público de pedidos con el teléfono parcialmente oculto.
- Estado de apertura, opciones de pago y datos de contacto controlados desde los ajustes de la tienda.

### Administración

- Resumen con indicadores y pedidos recientes; cambios de pedidos en tiempo real mediante Supabase Realtime.
- Gestión de pedidos y estados.
- Alta, edición y desactivación de productos, grupos de opciones, opciones y categorías.
- Carga de imágenes al bucket público `products` de Supabase Storage.
- Administración de usuarios y roles, ajustes de tienda e informes de ventas.
- Reportes de ventas de 7 y 30 días y productos más vendidos.

## Tecnologías

- Next.js 16 (App Router), React 19 y TypeScript.
- Tailwind CSS 4.
- Supabase: PostgreSQL, Auth, Storage y Realtime.
- Zustand para el carrito; React Hook Form y Zod para formularios y validación.
- Vitest y Testing Library para pruebas unitarias; Playwright para pruebas end-to-end.

## Requisitos

- Node.js `20.9.0` o superior y npm.
- Un proyecto Supabase con acceso para configurar Auth, base de datos, Storage y Realtime.
- Supabase CLI, disponible como dependencia de desarrollo del proyecto y ejecutable con `npx supabase`.

## Inicio rápido

1. Clonar el repositorio y entrar en el directorio:

   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd Han-Dog
   ```

2. Instalar dependencias:

   ```bash
   npm install
   ```

3. Crear `.env.local` a partir de la plantilla:

   ```bash
   cp .env.local.example .env.local
   ```

4. Completar las variables de Supabase indicadas en [Variables de entorno](#variables-de-entorno).
5. Configurar la base de datos siguiendo [Configurar Supabase](#configurar-supabase).
6. Iniciar el servidor local:

   ```bash
   npm run dev
   ```

Abrir [http://localhost:3000](http://localhost:3000). Para entrar al dashboard, crear primero un usuario y asignarle un rol siguiendo la sección correspondiente.

### Variables de entorno

La plantilla es [`.env.local.example`](.env.local.example):

| Variable                        | Uso                                                | Exposición                                          |
| ------------------------------- | -------------------------------------------------- | --------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | URL del proyecto Supabase                          | Cliente y servidor                                  |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública de Supabase                          | Cliente y servidor; el acceso está limitado por RLS |
| `SUPABASE_SECRET_KEY`           | Operaciones privilegiadas del checkout en servidor | Solo servidor; nunca agregar `NEXT_PUBLIC_`         |

Obtén la URL y la clave pública desde la configuración API del proyecto Supabase. La clave secreta se obtiene desde la configuración de claves API. No publiques `.env.local`, no la subas a GitHub ni uses la clave secreta en componentes cliente.

## Configurar Supabase

El esquema está versionado en [`supabase/migrations/`](supabase/migrations/) y los datos iniciales están en [`supabase/seed.sql`](supabase/seed.sql). Las migraciones deben ejecutarse en orden; el CLI aplica las pendientes.

1. Crear el proyecto Supabase y configurar las tres variables de entorno.
2. Autenticar el CLI con una cuenta que tenga acceso al proyecto:

   ```bash
   npx supabase login
   ```

3. Enlazar el repositorio con el proyecto remoto. El `project-ref` es el subdominio de `NEXT_PUBLIC_SUPABASE_URL`:

   ```bash
   npx supabase link --project-ref <PROJECT_REF>
   ```

4. Revisar el proyecto y el historial de migraciones enlazado, y aplicar las migraciones pendientes:

   ```bash
   npm run db:push
   ```

   Este comando aplica migraciones pendientes; no usar `supabase db reset` en una base compartida o de producción. Si el CLI no puede conectar, revisar el historial antes de ejecutar migraciones manualmente desde el SQL Editor. No volver a ejecutar a ciegas SQL que ya se aplicó manualmente.

5. En instalaciones nuevas, ejecutar el contenido de `supabase/seed.sql` desde **SQL Editor** en Supabase. El seed está pensado para poder repetirse para los IDs que define.
6. Configurar Auth para el dominio local y el de producción que corresponda. El registro público está desactivado; las cuentas administrativas se crean desde Supabase o desde la sección de usuarios del dashboard.
7. Crear el primer usuario administrador según las instrucciones siguientes.

La aplicación necesita el catálogo del configurador que provisiona `0010_reference_corn_dog_builder.sql`, así como los datos de tienda y productos. Si la tienda no carga el configurador, verifica que las migraciones estén aplicadas y que existan sus grupos de opciones y bebidas.

### Actualizar los tipos de base de datos

Después de aplicar cambios de esquema al proyecto enlazado, regenerar los tipos TypeScript:

```bash
npm run db:types > src/types/database.ts
```

Revisar el diff generado antes de guardar el cambio.

## Crear el primer usuario administrador

1. En Supabase, abrir **Authentication → Users → Add user** y crear una cuenta con email y contraseña, confirmando el email.
2. Copiar el UUID de esa cuenta.
3. En **SQL Editor**, asignar el rol inicial:

   ```sql
   insert into public.admin_users (user_id, role)
   values ('<UUID_DEL_USUARIO>', 'superadmin');
   ```

Después, iniciar sesión desde `/login`. Los usuarios adicionales se pueden crear desde el dashboard con permisos adecuados. No existe registro público.

## Roles

| Rol          | Permisos principales                                                                                      |
| ------------ | --------------------------------------------------------------------------------------------------------- |
| `superadmin` | Acceso administrativo completo y administración de usuarios.                                              |
| `admin`      | Gestión de productos, categorías, ajustes, pedidos y usuarios con restricciones sobre cuentas superadmin. |
| `staff`      | Consulta de pedidos y actualización de sus estados.                                                       |

Los permisos se comprueban en las rutas/acciones del servidor y en las políticas RLS de Supabase; ocultar una opción en la interfaz no sustituye esas comprobaciones.

## Estructura del proyecto

```text
src/
  app/
	 (store)/       Tienda, carrito, checkout y consulta de pedidos
	 dashboard/     Panel administrativo, pedidos, catálogo, usuarios y reportes
	 api/orders/    Validación y creación de pedidos
	 login/         Inicio de sesión
  components/
	 dashboard/     Componentes del panel
	 store/         Componentes de tienda y checkout
	 ui/            Componentes de interfaz compartidos
  lib/
	 storefront/    Reglas del configurador
	 supabase/      Clientes, permisos y acciones de Supabase
	 validations/   Esquemas de validación
  stores/          Estado persistido del carrito
  types/           Tipos TypeScript, incluidos los tipos de la base
supabase/
  migrations/     Historial incremental del esquema y funciones SQL
  seed.sql        Catálogo y ajustes iniciales

  unit/           Pruebas unitarias
  e2e/             Pruebas end-to-end con Playwright
```

### Rutas principales

| Ruta                    | Descripción                         |
| ----------------------- | ----------------------------------- |
| `/`                     | Tienda y configurador de productos. |
| `/carrito`              | Revisión de la bandeja.             |
| `/checkout`             | Datos y confirmación del pedido.    |
| `/pedido/[id]`          | Consulta de un pedido.              |
| `/login`                | Acceso administrativo.              |
| `/dashboard`            | Resumen del panel.                  |
| `/dashboard/pedidos`    | Gestión de pedidos.                 |
| `/dashboard/productos`  | Gestión del catálogo.               |
| `/dashboard/categorias` | Gestión de categorías.              |
| `/dashboard/usuarios`   | Administración de cuentas y roles.  |
| `/dashboard/ajustes`    | Configuración de la tienda.         |
| `/dashboard/reportes`   | Informes de ventas.                 |

## Comandos

| Comando                 | Descripción                                                   |
| ----------------------- | ------------------------------------------------------------- |
| `npm run dev`           | Servidor de desarrollo.                                       |
| `npm run build`         | Compilación de producción.                                    |
| `npm run start`         | Servidor para la compilación de producción.                   |
| `npm run lint`          | Análisis con ESLint.                                          |
| `npx tsc --noEmit`      | Verificación de tipos TypeScript.                             |
| `npm test -- --run`     | Ejecutar pruebas unitarias una vez.                           |
| `npm run test:coverage` | Pruebas unitarias con cobertura.                              |
| `npm run test:e2e`      | Pruebas end-to-end con Playwright.                            |
| `npm run db:push`       | Aplicar migraciones pendientes al proyecto Supabase enlazado. |
| `npm run db:types`      | Generar tipos para el esquema `public` enlazado.              |

Las pruebas end-to-end arrancan Next.js en `http://127.0.0.1:3100` mediante la configuración de Playwright. Los flujos que dependen de Supabase necesitan variables de entorno y datos de prueba válidos.

## Seguridad y datos

- `SUPABASE_SECRET_KEY` se utiliza únicamente en el servidor y no debe exponerse al navegador.
- No se permite el registro público. El acceso al dashboard requiere autenticación y la autorización por rol se aplica también en servidor y base de datos.
- El checkout valida los datos recibidos, consulta productos/opciones activas y recalcula los precios en servidor antes de crear el pedido mediante una función SQL.
- RLS protege los datos de Supabase. Revisa las políticas y los permisos del proyecto antes de desplegarlo.
- Las imágenes del catálogo se guardan en el bucket público `products`; solo usuarios autorizados pueden escribir en él.
- El carrito se guarda en el navegador. Los pedidos, el catálogo, los ajustes y los usuarios administrativos se gestionan con Supabase.
- La zona horaria operativa para reportes y numeración diaria de pedidos es `America/Argentina/Buenos_Aires`.

## Licencia

Este proyecto se distribuye bajo la licencia [MIT](LICENSE).
