# Coffee Bucks Suite

Primer incremento funcional de **CaféFlow**, un sistema para una sola empresa de cafeterías con múltiples sucursales. Cada empresa compradora utiliza una instalación, un proyecto de Apps Script y un Google Sheet independientes.

La raíz contiene un `index.html` público listo para GitHub Pages. La aplicación operativa privada permanece en `src/` y se despliega con Google Apps Script.

## Incluido en v0.4.0

- Landing e inicio de sesión.
- Empresa demo Coffee Bucks configurable.
- Dos sucursales y usuarios con acceso a una, varias o todas las sucursales.
- Roles backend: superadmin, administrador general, administrador de sucursal, supervisor, cajero y barista.
- Dashboard por sucursal o consolidado según permisos.
- Catálogo con categorías, productos, tamaños y modificadores.
- POS táctil, carrito, recálculo seguro en backend, pago e idempotencia.
- Apertura y cierre de caja.
- KDS básico con avance de estados.
- Auditoría y registro de errores.
- Instalador y semillas idempotentes.
- Index público independiente para GitHub Pages.
- Demostración interactiva del POS sin usar datos reales.
- Enlace configurable desde la portada hacia la Web App de Apps Script.
- Logotipo oficial sin isotipo y con fondo transparente en `assets/brand/coffee-bucks-logo-wordmark.png`.
- Versión web optimizada en `assets/brand/coffee-bucks-logo-wordmark-web.png`.
- Logotipo integrado en GitHub Pages y embebido en Apps Script para que `clasp push` no dependa de alojamientos externos.

## Aún no incluido

CRUD visual completo de usuarios/sucursales, inventario, recetas, compras, comprobación electrónica, pasarela real, fidelización, campañas y operación offline. Están previstos para siguientes incrementos.

## Instalación rápida por terminal

1. Instala Node.js 20 o superior y comprueba `node -v` y `npm -v`.
2. Activa la API de Apps Script en `https://script.google.com/home/usersettings`.
3. Desde la raíz del proyecto ejecuta `npm install` y `npm run clasp:login`.
4. Crea un proyecto con `npm run clasp:create`, o conecta uno existente copiando `.clasp.json.example` como `.clasp.json` y colocando su `scriptId`.
5. Ejecuta `npm run clasp:push`; todos los `.gs`, `.html` y `appsscript.json` de `src/` se cargan juntos. Los PNG de `assets/` no se suben a Apps Script; el logo operativo ya está embebido en `src/LogoBase64.html`.
6. En el editor de Apps Script ejecuta, en este orden:
   - `setupSystem()`
   - `seedDemoData()`
   - `getInstallationDiagnostics()` para revisar el resultado.
7. Despliega como aplicación web:
   - Ejecutar como: propietario del proyecto.
   - Acceso: las personas autorizadas para la instalación.

Consulta la guía completa en `docs/DESPLIEGUE_CLASP_Y_DOMINIO.md`.

## Publicar el index en GitHub Pages

1. Sube todo el proyecto al repositorio de GitHub.
2. En `assets/config.js`, coloca la URL del despliegue de Apps Script en `webAppUrl`.
3. En GitHub entra a **Settings → Pages**.
4. Selecciona **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
5. Guarda y espera la publicación.

GitHub Pages solo sirve la portada pública y su demostración visual. No coloques IDs de Sheets, tokens ni secretos en `assets/config.js`.

`setupSystem()` crea un Google Sheet y guarda su ID en Script Properties bajo `DATABASE_SPREADSHEET_ID`. Es idempotente: puede ejecutarse nuevamente sin duplicar hojas.

## Usuarios de demostración

| Rol | Usuario | PIN | Alcance |
| --- | --- | --- | --- |
| Superadmin | `superadmin@coffeebucks.demo` | `1234` | Todas |
| Administrador general | `operaciones@coffeebucks.demo` | `2345` | Todas |
| Admin. sucursal | `admin.surco@coffeebucks.demo` | `3456` | Surco |
| Supervisor | `supervisor@coffeebucks.demo` | `4567` | Miraflores y Surco |
| Cajero | `cajero.miraflores@coffeebucks.demo` | `5678` | Miraflores |
| Barista | `barista.miraflores@coffeebucks.demo` | `7890` | Miraflores |

Estas credenciales son exclusivamente para desarrollo. Antes de producción, elimina las semillas y configura autenticación real.

## Pruebas

Ejecuta:

```bash
npm test
```

Las pruebas locales validan la lógica monetaria y las transiciones básicas de pedidos. Las integraciones con Sheets deben probarse en el despliegue dev siguiendo `docs/PRUEBAS.md`.
