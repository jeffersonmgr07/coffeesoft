# Plan de pruebas

## Automatizadas locales

- Cálculo de líneas en céntimos.
- Separación de impuesto incluido.
- Rechazo de cantidades inválidas.
- Transición normal de pedidos.
- Manifiesto e includes.

## Manuales en Apps Script

- [ ] `setupSystem()` ejecutado dos veces no duplica hojas.
- [ ] `seedDemoData()` ejecutado dos veces no duplica semillas.
- [ ] Diagnóstico muestra `healthy: true`.
- [ ] Superadmin ve ambas sucursales y consolidado.
- [ ] Admin Surco no puede consultar Miraflores alterando el request.
- [ ] Supervisor ve sus dos sucursales.
- [ ] Cajero Miraflores solo ve Miraflores.
- [ ] Barista entra directamente al KDS.
- [ ] No se puede vender sin caja abierta.
- [ ] Doble confirmación con el mismo idempotency key devuelve el mismo pedido.
- [ ] Precio manipulado en navegador no modifica el total del servidor.
- [ ] Caja calcula efectivo esperado y diferencia.
- [ ] KDS solo permite la secuencia establecida.

