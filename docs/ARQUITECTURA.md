# Arquitectura

## Decisión principal

La aplicación es **single-company y multisucursal**. Una instalación pertenece a una sola empresa y utiliza:

- Un repositorio GitHub.
- Un proyecto Google Apps Script.
- Un Google Sheet creado por `setupSystem()`.
- Un despliegue Web App.

Si el producto se vende a otra empresa, se crea otra instalación independiente. No existen `tenant_id`, tablas de tenants ni selector de empresa.

## Superficies web

- GitHub Pages (`/index.html`): landing pública y demo visual sin datos reales.
- Apps Script (`/src/Index.html`): aplicación privada actual con POS, caja, KDS y dashboards.
- `assets/config.js` enlaza la landing con la URL desplegada, pero nunca contiene secretos.

## Dominio propio

Apps Script entrega sus Web Apps mediante una URL de Google y no ofrece enlace nativo de dominio personalizado. La portada puede usar un dominio propio en GitHub Pages, pero eso no cambia la URL de la aplicación operativa.

La evolución recomendada desacopla el frontend operativo de `HtmlService`: se publica como sitio estático en `app.dominio.com`, consume una API JSON y un gateway server-side reenvía las solicitudes al backend Apps Script. El navegador no recibe la URL de Apps Script. En esta fase, Google Sheets puede conservarse como base; en una fase de mayor concurrencia se migra el repositorio a una base transaccional.

## Jerarquía

`EMPRESA → SUCURSAL → TERMINAL → TURNO DE CAJA → PEDIDO`

Un usuario tiene `ALL_BRANCHES` o `SELECTED_BRANCHES`. En el segundo caso, `USER_BRANCHES` contiene una o más asignaciones.

## Capas implementadas

- UI: `Index.html`, `Styles.html`, `Scripts.html`.
- API/controller: `01_Main.gs`, `02_Api.gs`.
- Dominio: `03_Domain.gs`.
- Repositorio Sheets: `04_Repository.gs`.
- Infraestructura/instalación: `05_Setup.gs`, `13_Audit.gs`.
- Seguridad: `06_Auth.gs`, `07_Rbac.gs`.
- Datos demo: `08_Seed.gs`.
- Servicios: catálogo, caja, pedidos, dashboard y KDS.

## Flujo crítico de venta

1. El usuario inicia sesión y recibe una sesión temporal.
2. Backend resuelve rol, permisos y sucursales.
3. El cajero selecciona sucursal y terminal autorizadas.
4. Debe existir un turno de caja abierto.
5. El backend vuelve a obtener productos y modificadores desde Sheets.
6. Recalcula el pedido con enteros en céntimos.
7. Registra idempotencia, pedido, líneas, modificadores, pago e historial.
8. El KDS muestra el pedido y controla las transiciones permitidas.

## Migración futura

Los servicios no deberían incorporar consultas complejas de Sheets. El siguiente refactor técnico separará interfaces de repositorio por agregado antes de migrar a una base transaccional.
