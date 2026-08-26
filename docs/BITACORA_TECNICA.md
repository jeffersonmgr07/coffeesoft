# Bitácora técnica

## 2026-08-26 · v0.2.0

### Objetivo

Agregar una portada pública real para GitHub Pages y unificar la identidad visual verde de Coffee Moments.

### Implementado

- `index.html` en la raíz del repositorio.
- CSS responsive y accesible sin librerías externas.
- Demostración interactiva y local del carrito POS.
- `assets/config.js` para enlazar el despliegue privado de Apps Script.
- Paleta inspirada en cafeterías premium: verde `#00754A`, verde oscuro `#1E3932`, crema y dorado.
- La portada no accede a Sheets ni contiene secretos.

## 2026-08-26 · v0.1.0

### Objetivo

Iniciar un sistema single-company para Coffee Moments con múltiples sucursales y flujos mínimos verificables de POS.

### Decisiones

- Se eliminó el modelo multiempresa compartido.
- Cada cliente utilizará una instalación y un libro independientes.
- Usuarios con acceso a todas, una o varias sucursales.
- Dinero en céntimos e impuestos configurables.
- Apps Script/Sheets se considera infraestructura de MVP.

### Implementado

- Instalación idempotente y diagnóstico.
- Semillas de empresa, sucursales, terminales, usuarios, roles y catálogo.
- Login demo, sesiones, RBAC y alcance por sucursal.
- Landing, app shell, dashboard, POS, caja y KDS.
- Creación idempotente de pedidos con snapshots.
- Auditoría, errores y pruebas de dominio.

### Pendiente inmediato

- CRUD de usuarios, sucursales y catálogo.
- Recuperación formal de operaciones parciales.
- Impresión de ticket.
- Inventario y recetas.
- Autenticación de producción.
