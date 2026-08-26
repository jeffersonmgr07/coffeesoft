# Seguridad

## Implementado

- PIN demo almacenado con sal y SHA-256; no se guarda PIN en claro.
- Tokens de sesión aleatorios; solo el hash se almacena.
- Expiración y revocación de sesión.
- Permisos comprobados en backend.
- Alcance de sucursal comprobado en backend.
- Revalidación de productos, modificadores y precios al cobrar.
- Idempotencia y `LockService` en caja y pedido.
- Auditoría de login, caja, pedidos y estados.
- Secretos previstos para Script Properties.

## Antes de producción

- Sustituir login PIN por Google Identity/Firebase Auth o OTP robusto.
- Limitar el acceso del despliegue a la audiencia correcta.
- Agregar rate limiting y rotación de sesiones.
- Configurar respaldos y restauración probada.
- Revisar CSP/XSS y tratamiento de datos personales.
- No conectar una pasarela sin verificación de firma e idempotencia de webhooks.
- No almacenar datos completos de tarjetas.

