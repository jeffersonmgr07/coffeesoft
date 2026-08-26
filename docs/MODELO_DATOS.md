# Modelo de datos v1.0.0

## Configuración y seguridad

- `CONFIG`: pares clave/valor de la instalación.
- `COMPANY`: única empresa configurada.
- `SCHEMA_MIGRATIONS`: versiones aplicadas.
- `USERS`: identidad, rol, alcance y hash del PIN de desarrollo.
- `USER_BRANCHES`: asignaciones múltiples.
- `ROLES` y `ROLE_PERMISSIONS`: RBAC.
- `SESSIONS`: hash del token, expiración y revocación.

## Operación

- `BRANCHES`: sucursales.
- `TERMINALS`: cajas POS por sucursal.
- `CASH_SHIFTS`: apertura y cierre por terminal.
- `ORDERS`: cabecera con snapshot financiero.
- `ORDER_ITEMS`: snapshot de producto y precio.
- `ORDER_ITEM_MODIFIERS`: snapshot de personalizaciones.
- `ORDER_STATUS_HISTORY`: transiciones append-only.
- `PAYMENTS`: pagos aprobados del MVP.
- `IDEMPOTENCY_KEYS`: deduplicación de operaciones críticas.

## Catálogo

- `CATEGORIES`, `PRODUCTS`.
- `MODIFIER_GROUPS`, `MODIFIER_OPTIONS`.
- `PRODUCT_MODIFIER_GROUPS`.
- `PRODUCT_AVAILABILITY`: disponibilidad y precio opcional por sucursal.

## Observabilidad

- `AUDIT_LOG`: eventos sensibles append-only.
- `ERROR_LOG`: errores sanitizados y correlation ID.

Los IDs son strings estables; nunca se usa el número de fila como identidad. Los importes terminan en `_cents` y se almacenan como enteros.

