# NOTES

## Decisiones

- Se usó la estructura `app/` existente en lugar de crear una carpeta `src/` paralela.
- Los datos y pedidos viven en `lib/mock-data.ts`; los estados locales simulados no persisten al recargar.
- El carrito usa Zustand con persistencia en `localStorage`.
- Las imágenes remotas se sirven desde `placehold.co`.
- El checkout crea una confirmación mock y limpia el carrito.

## Dudas pendientes

- Falta definir si las opciones de producto podrán administrarse desde el dashboard en la fase 2.
- Falta integrar persistencia real de productos, categorías, ajustes y estados de pedidos.

## Checklist

- [x] Storefront de menú y categorías
- [x] Modal de producto con opciones
- [x] Carrito persistente
- [x] Checkout con validación Zod
- [x] Confirmación de pedido
- [x] Dashboard y navegación responsive
- [x] Pedidos mock y cambio visual de estado
- [x] CRUD visual de productos
- [x] Categorías mock
- [x] Ajustes mock
- [x] Login visual
- [x] Tema claro/oscuro
