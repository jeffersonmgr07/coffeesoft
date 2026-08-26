# Coffee Moments Suite

Primer incremento funcional de **CaféFlow**, un sistema para una sola empresa de cafeterías con múltiples sucursales. Cada empresa compradora utiliza una instalación, un proyecto de Apps Script y un Google Sheet independientes.

La raíz contiene un `index.html` público listo para GitHub Pages. La aplicación operativa privada permanece en `src/` y se despliega con Google Apps Script.

## Incluido en v0.2.0

- Landing e inicio de sesión.
- Empresa demo Coffee Moments configurable.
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

## Aún no incluido

CRUD visual completo de usuarios/sucursales, inventario, recetas, compras, comprobación electrónica, pasarela real, fidelización, campañas y operación offline. Están previstos para siguientes incrementos.

## Instalación rápida

1. Instala Node.js 20 o superior.
2. Ejecuta `npm install` y `npm run clasp:login`.
3. Crea un proyecto independiente en Apps Script.
4. Copia `.clasp.json.example` como `.clasp.json` y coloca el `scriptId`.
5. Ejecuta `npm run clasp:push`.
6. En el editor de Apps Script ejecuta, en este orden:
   - `setupSystem()`
   - `seedDemoData()`
   - `getInstallationDiagnostics()` para revisar el resultado.
7. Despliega como aplicación web:
   - Ejecutar como: propietario del proyecto.
   - Acceso: las personas autorizadas para la instalación.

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
| Superadmin | `superadmin@coffeemoments.demo` | `1234` | Todas |
| Administrador general | `operaciones@coffeemoments.demo` | `2345` | Todas |
| Admin. sucursal | `admin.surco@coffeemoments.demo` | `3456` | Surco |
| Supervisor | `supervisor@coffeemoments.demo` | `4567` | Miraflores y Surco |
| Cajero | `cajero.miraflores@coffeemoments.demo` | `5678` | Miraflores |
| Barista | `barista.miraflores@coffeemoments.demo` | `7890` | Miraflores |

Estas credenciales son exclusivamente para desarrollo. Antes de producción, elimina las semillas y configura autenticación real.

## Pruebas

Ejecuta:

```bash
npm test
```

Las pruebas locales validan la lógica monetaria y las transiciones básicas de pedidos. Las integraciones con Sheets deben probarse en el despliegue dev siguiendo `docs/PRUEBAS.md`.
