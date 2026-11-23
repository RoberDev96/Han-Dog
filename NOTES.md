# NOTES

## Fase 2

### Decisiones y approach

- Migraciones versionadas en `supabase/migrations/` y seed idempotente en `supabase/seed.sql`.
- Por no tener Docker en este entorno, el plan para la base es enlazar el proyecto remoto y ejecutar `supabase db push`; el seed se aplica manualmente desde SQL Editor pegando el contenido de `supabase/seed.sql`.
- No se ejecutó ni se incluye `db reset` como criterio de aceptación.
- El proyecto remoto `Han Dog` aparece enlazado al CLI, pero `supabase migration list` quedó esperando en `Initialising login role`; no se confirmó ni ejecutó `supabase db push`.
- Una consulta remota inicial respondió `42501 permission denied for table store_settings`; el permiso de `0008` se aplicó manualmente desde SQL Editor y el usuario confirmó después que los pedidos ya se crean.
- `supabase/migrations/0008_service_role_checkout_select.sql` mantiene ese `GRANT` versionado localmente; no se confirmó el estado del historial de migraciones remotas.
- `.env.local` no se versiona; `.env.local.example` sí. `SUPABASE_SECRET_KEY` es solo de servidor y nunca se importa desde código cliente.
- Next.js del proyecto es 16; la convención vigente es `src/proxy.ts` (el nombre `middleware` está deprecado en esta versión).
- `src/types/database.ts` refleja el schema de las migraciones. Regenerar desde el proyecto remoto enlazado con `npm run db:types > src/types/database.ts` después de aplicar las migraciones.

### Verificación pendiente en el proyecto remoto

1. Verificar el historial remoto y aplicar `0009` con `npm run db:push` solo si falta; no usar `db reset`.
2. Generar los tipos remotos con `npm run db:types > src/types/database.ts` y reconciliar los RPCs nuevos.
3. Crear un usuario `superadmin` desde Authentication y asignar su fila en `admin_users`, si aún no existe.
4. Verificar RLS con los casos requeridos:
   - `anon` no obtiene filas al consultar `orders`.
   - `staff` no puede insertar en `products`.
   - `staff` puede ejecutar `update_order_status` para cambiar un pedido.

### Checklist de implementación

- [x] Migraciones para schema, roles, numeración diaria, RPCs y RLS.
- [x] Seed de cuatro categorías, catorce productos y ajustes tras sumar el configurador y las cuatro bebidas.
- [x] Clientes Supabase browser/server/admin; service role aislada en servidor.
- [x] Proxy de sesión y acceso al dashboard validado por rol.
- [x] Login/logout real, sin signup público.
- [x] Storefront consulta catálogo y opciones reales.
- [x] Checkout valida el payload y recalcula precios desde la base antes de crear pedido atómicamente.
- [x] Confirmación protegida por cookie HttpOnly y búsqueda por teléfono.
- [x] Dashboard consulta pedidos, métricas y permite cambiar estado vía RPC.
- [x] Productos, categorías y ajustes ya tienen CRUD implementado en Fase 3; falta confirmar en el proyecto remoto la ejecución de `0009`.
- [x] Conceder `SELECT` a `service_role` para el checkout (aplicado manualmente; pedidos confirmados por el usuario).
- [ ] Verificar el historial remoto y completar los casos RLS pendientes.

## Fase 3

### Implementado en código

- CRUD de productos con validación Zod en cliente y servidor, guardado atómico de producto y grupos/opciones mediante RPC, edición y desactivación lógica.
- CRUD de categorías con slug generado desde el nombre y desactivación lógica que también desactiva sus productos.
- Edición de ajustes de tienda con autorización `admin`/`superadmin` y revalidación de storefront/checkout.
- Bucket público `products`; las lecturas son públicas y las escrituras Storage requieren `public.is_admin()` en las policies. Las imágenes aceptadas son JPG/PNG/WebP de hasta 5 MB.
- Realtime escucha INSERT/UPDATE de `orders` y refresca pedidos/KPIs; la migración agrega `orders` a `supabase_realtime` si todavía no está.
- El carrito conserva `imageUrl`, limita la cantidad a 50 y migra el estado persistido: descarta ítems viejos con IDs inválidos y limita cantidades existentes.
- La búsqueda pública tiene cooldown visual de 3 segundos ante errores; `get_order_public` devuelve el teléfono enmascarado.
- Las Server Actions de gestión verifican sesión y rol; las RPC sensibles también validan `public.is_admin()`.

### Migración y verificación remota

- `supabase/migrations/0009_phase3_admin_storage_realtime.sql` crea bucket/policies, RPCs de productos y categorías, máscara de teléfono y configuración Realtime.
- Aplicar con `npm run db:push`; no usar `db reset`. Si el CLI no conecta, ejecutar el contenido de esa migración en el SQL Editor.
- La migración 0008 se aplicó manualmente según el estado de Fase 2. El usuario informó que ejecutó la migración que faltaba; el storefront conectado ahora carga el configurador y sus cuatro bebidas, confirmando que esos datos están disponibles. No se pudo confirmar con el CLI el historial de `0009`/`0010`: `supabase migration list --linked` quedó en `Initialising login role` y venció el timeout. Por eso, el despliegue remoto de CRUD por RPC, Storage, máscara y Realtime sigue sin verificarse.
- La validación local con `db push --dry-run` no pudo conectar porque no hay una base local en Docker. `db push --remote --dry-run` quedó bloqueado en `Initialising login role`; se detuvo sin aplicar cambios. Las policies de 0009 se reemplazan de forma idempotente para permitir el fallback por SQL Editor.
- Probar en Supabase: upload público/denegación de escritura para staff, CRUD con admin, creación/edición de pedido y eventos Realtime en dos sesiones.
- `SUPABASE_SECRET_KEY` debe permanecer exclusivamente en el servidor.

### Storefront: configurador del HTML de referencia

- La página inicial reemplaza el catálogo completo por el flujo de cuatro pasos: base, rebozado, salsas (hasta tres) y bebida opcional.
- La ilustración SVG fija de la esquina inferior izquierda cambia en vivo según la base, el rebozado y las salsas. El resumen inferior muestra el total de la bandeja y permite abrir `/carrito`.
- Corn dogs y bebidas se agregan como líneas separadas. El precio definitivo continúa validándose y recalculándose desde Supabase en el checkout.
- `supabase/migrations/0010_reference_corn_dog_builder.sql` crea el producto configurable y carga las opciones y precios aprobados en el HTML; también alinea las bebidas. `supabase/seed.sql` incluye los mismos datos para instalaciones nuevas.
- Las imágenes fijas `han-dog-hero.jpg` y `han-dog-local.jpg` están en el bucket público `products`, en `storefront/`; la portada y el carrito construyen sus URLs desde `NEXT_PUBLIC_SUPABASE_URL`. Se retiraron las copias locales de `public/`. El valor histórico `/han-dog-hero.jpg` del producto configurador se resuelve a su URL de Storage.
- El usuario ejecutó la migración pendiente. La navegación del storefront ya carga el producto configurador, las opciones y cuatro bebidas desde el Supabase conectado. No se aplicaron migraciones desde este cambio.
- Si se aplica manualmente desde SQL Editor, ejecutar primero las migraciones pendientes en orden y confirmar que exista el producto `Corn Dog`, sus tres grupos de opciones y cuatro bebidas activas antes de probar el storefront.
- Prueba en navegador: base Mozzarella ($4.200), Papa cubitos (+$600), límite de tres salsas y Agua como línea separada (+$1.500); el total esperado de la bandeja fue $7.300. Se limpió el carrito de prueba. No se creó un pedido real.

### Verificación después de aplicar la migración

- `npm run lint`, `npx tsc --noEmit` y `git diff --check` pasan.
- No se ejecutó `npm run build`: había un `next dev` activo usando `.next`, y hacerlo en paralelo puede corromper su caché. Repetir el build luego de detener el servidor de desarrollo.
- La prueba de navegador reportó que Next 16 requiere `data-scroll-behavior="smooth"` cuando `html` tiene `scroll-behavior: smooth`; se añadió al layout raíz.
- Sigue pendiente probar con cuentas reales: CRUD/Storage con admin, denegación para staff, Realtime en dos sesiones y checkout completo. No se registró un pedido de prueba para evitar escribir datos reales.
- El cooldown de consulta pública solo bloquea la interfaz; no es un rate limit del servidor y puede omitirse con llamadas directas.
- Al cierre de Fase 3, `get_order_public` mostraba solo los últimos cuatro dígitos; Fase 4 agrega la máscara con prefijo mediante `0011`, aplicada en el remoto según confirmó el usuario. Falta comprobar la respuesta real de la RPC.
- La tarjeta del local sigue siendo visual, sin pantalla QR ni datos de ubicación confirmados. El botón “Ver bandeja” y la limpieza de imágenes huérfanas que figuraban como pendientes quedaron implementados en Fase 4.

### Revisión del historial de migraciones

- No conviene eliminar ninguno de los archivos `0001`–`0010`: `0001`–`0007` construyen el schema, las funciones de pedidos y RLS; `0008` da el permiso de lectura que necesita el checkout; `0009` agrega CRUD/Storage/Realtime; `0010` provisiona el catálogo del configurador.
- `0005_get_order_public.sql` contiene una versión anterior de la RPC, reemplazada por `0009` para enmascarar el teléfono. Aunque su lógica quedó supersedida, hay que conservarla como parte del historial secuencial; quitarla del repo no deshace su efecto en bases ya migradas.
- `0008_service_role_checkout_select.sql` también se aplicó manualmente según las notas previas. Mantener el `GRANT` versionado permite reproducirlo; antes de `db push`, verificar el historial remoto para evitar una divergencia entre SQL aplicado manualmente y migraciones registradas.
- `0010_reference_corn_dog_builder.sql` duplica intencionalmente los datos de catálogo del `seed.sql`: el seed cubre instalaciones nuevas y la migración actualiza la base existente. No hace falta una migración adicional para borrar las anteriores.
- Recomendación: no borrar ni reescribir migraciones ya publicadas; si más adelante hay que corregir esquema o datos, agregar una migración incremental nueva. No se encontró una migración redundante que sea seguro retirar.

## Fase 4

### Implementado

- Gestión de usuarios bajo `/dashboard/usuarios`, visible para `admin` y `superadmin`; `staff` sigue sin acceso. El listado combina Auth Admin (`auth.admin.listUsers`) con `admin_users`; todas las Server Actions verifican el rol. El admin solo puede crear/editar roles `admin`/`staff` y no puede editar/eliminar superadmins ni editar/eliminarse a sí mismo.
- La pantalla de usuarios presenta una tabla; creación y edición de email/rol se realizan en modales, y las acciones por fila permiten editar o eliminar.
- Las cuentas creadas quedan con email confirmado para que puedan iniciar sesión de inmediato. Solo se asignan roles `admin` y `staff`; no se permite degradar/eliminar un superadmin ni eliminar la propia cuenta.
- Auth Admin crea y elimina las cuentas; las lecturas/escrituras de `admin_users` usan la sesión autenticada de `admin`/`superadmin` y las policies RLS. Se evita depender de privilegios SQL de `service_role` sobre esa tabla.
- `0012_phase4_user_roles_timezone.sql` agrega policies RLS para que admin lea y gestione roles no superadmin, y alinea `next_daily_order_number`, `create_order` y `order_day` con `America/Argentina/Buenos_Aires`.
- El dashboard y reportes calculan los límites del día en `America/Argentina/Buenos_Aires`; el resumen filtra por `created_at` local, incluyendo pedidos históricos cuyo `order_day` UTC podría no coincidir.
- Se quitó la búsqueda global de la barra del dashboard; la sección de productos tiene un filtro instantáneo por nombre y categoría. La tarjeta storefront enlaza a una búsqueda placeholder en Google Maps y a WhatsApp con el número de `store_settings` cuando está configurado.
- La barra superior del dashboard ofrece “Cerrar sesión” en todas sus secciones. El cálculo de fecha de resumen/reportes se realiza al recibir la solicitud, bajo `Suspense`, para evitar el error de valor de tiempo inestable de Cache Components.
- Reportes en `/dashboard/reportes`: ventas de los últimos 7 y 30 días, top 5 por unidades de `order_items` y barras diarias durante 30 días. Se excluyen pedidos cancelados de ventas y del top.
- El resumen del dashboard muestra fecha y hora argentina en los pedidos recientes (con etiquetas Hoy/Ayer) y cuenta todos los pedidos `pending` para el KPI de pendientes. Ventas y pedidos de hoy conservan el límite diario de Buenos Aires. La tabla inicia con diez filas y permite mostrar diez más por vez; Realtime refresca la vista y los KPIs.
- El botón “Ver bandeja” abre el panel `CartSheet` dentro del configurador y permite editar cantidades, quitar ítems y pasar al checkout.
- Al guardar correctamente el reemplazo de imagen, se elimina el objeto anterior si pertenece al bucket `products` de este proyecto. Las URL históricas externas al bucket no se borran; si falla la limpieza, el producto queda guardado y la interfaz lo advierte.
- `0011_phase4_reports_phone_mask.sql` actualiza `get_order_public` para mostrar prefijo argentino legible (por ejemplo `+54 9 11 **** 1234`) y conserva una máscara de fallback para otros formatos.
- Formularios: alta/edición de usuarios y consulta pública de pedidos validan en cliente con React Hook Form + Zod y vuelven a validarse en sus Server Actions. Checkout, login, productos, categorías y ajustes ya usan este patrón.
- Separación de lógica: las reglas puras de selección de opciones, límites, opciones elegidas y precio del configurador viven en `src/lib/storefront/product-builder.ts`; `ProductBuilder` conserva el estado de interacción y la presentación.
- Se aplicó Prettier al código TS/TSX/CSS, configuración TypeScript/Next/ESLint y JSON del proyecto. La versión instalada de Prettier no incluye parser SQL; las migraciones SQL no se modificaron con Prettier.
- Dashboard y storefront esperan una solicitud real antes de acceder a datos de sesión/tienda (`connection()` dentro de `Suspense`) para evitar errores durante prerender en Next 16. Zustand difiere la restauración del carrito hasta después de hidratar el cliente para evitar discrepancias entre el total renderizado por servidor y navegador.
- Comprobación de este ajuste: `npm run lint`, `npx tsc --noEmit` y `git diff --check` pasan. No se ejecutó `npm run build`, según la instrucción de no depurar los fallos de build de este entorno.

### Aplicación manual de migración

El usuario confirmó que ya ejecutó `supabase/migrations/0011_phase4_reports_phone_mask.sql` desde SQL Editor. El historial remoto del CLI sigue sin verificarse. Después, probar una búsqueda pública con un pedido cuyo teléfono esté guardado como `+54911...`; se debe conservar la identidad del pedido y devolver el teléfono con prefijo y últimos cuatro dígitos visibles.

La migración nueva `supabase/migrations/0012_phase4_user_roles_timezone.sql` debe pegarse completa en Supabase → SQL Editor y ejecutarse manualmente. No usar `db reset`. Esta migración es necesaria para que la UI admin pueda leer roles ajenos y para que las mutaciones RLS de `admin_users` y las nuevas órdenes usen el día operativo argentino.

### Verificación pendiente

- Comprobar en el proyecto remoto la respuesta de `get_order_public` tras aplicar `0011`.
- Probar acceso/creación/edición/eliminación con `admin` y `superadmin`; confirmar que admin no modifica superadmins ni su propia cuenta, y que staff sigue sin acceso.
- Comprobar los importes y productos de reportes contra pedidos reales, y probar el reemplazo de imagen en Storage.

### Verificación local de Fase 4

- `npm run lint`, `npx tsc --noEmit` y `git diff --check` pasan.
- `npm run build` no pudo completarse: Next/Turbopack falló internamente procesando CSS al intentar crear un proceso auxiliar y enlazar un puerto, también al repetir fuera del sandbox. `npx next build --webpack` terminó con `Could not parse output from TypeScript's --showConfig`, aunque `tsc --showConfig` y `tsc --noEmit` funcionan directamente. El build de producción sigue pendiente de resolver/verificar en otro entorno.
- No se probaron acciones contra cuentas Auth reales, ni la mutación de Storage o la RPC después de aplicar `0011`; esas verificaciones requieren el proyecto Supabase remoto.
