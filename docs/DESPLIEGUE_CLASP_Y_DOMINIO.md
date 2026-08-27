# Guía detallada: subir Coffee Bucks a Google Apps Script con Terminal

Esta guía está pensada para macOS y para el paquete Coffee Bucks v0.4.0. El objetivo es subir en una sola operación todos los archivos de `src/` mediante `clasp`, sin crear manualmente cada archivo en el editor de Google Apps Script.

Documentación oficial de referencia:

- `clasp`: https://developers.google.com/apps-script/guides/clasp
- Configuración de la API: https://script.google.com/home/usersettings
- Web Apps: https://developers.google.com/apps-script/guides/web

## 1. Entender qué se sube

El archivo `.clasp.json` contiene:

```json
{
  "scriptId": "EL_SCRIPT_ID_DE_TU_PROYECTO",
  "rootDir": "src"
}
```

Por eso `clasp push` sube únicamente el contenido compatible de `src/`:

- Archivos `.gs` del backend.
- Archivos `.html` de la interfaz.
- `appsscript.json`, que es el manifiesto.
- `LogoBase64.html`, que contiene el logotipo optimizado para Apps Script.

No sube `index.html`, `assets/`, `docs/`, `tests/` ni los PNG. Esos archivos pertenecen a GitHub Pages, documentación y pruebas locales. El logotipo del panel de Apps Script ya está embebido dentro de `LogoBase64.html`, por lo que no depende de una URL externa.

## 2. Descomprimir y abrir la carpeta correcta

1. Descarga y descomprime el ZIP.
2. Abre la aplicación **Terminal** en tu Mac.
3. Escribe `cd`, agrega un espacio y arrastra la carpeta `coffee-bucks-suite` desde Finder hasta Terminal.
4. Presiona **Enter**.

El comando se verá parecido a:

```bash
cd /Users/tu_usuario/Downloads/coffee-bucks-suite
```

Comprueba que estás en la raíz correcta:

```bash
pwd
ls
```

Debes ver, como mínimo:

```text
index.html
package.json
src
assets
docs
tests
```

Todos los comandos siguientes deben ejecutarse desde esa carpeta.

## 3. Comprobar Node.js y npm

Google indica actualmente que `clasp` requiere Node.js 20 o superior.

Ejecuta:

```bash
node -v
npm -v
```

El primer comando debe mostrar `v20` o una versión superior. Si aparece `command not found`, instala una versión LTS desde https://nodejs.org, cierra Terminal, vuelve a abrirla y repite las comprobaciones.

## 4. Activar la API de Google Apps Script

1. Abre https://script.google.com/home/usersettings
2. Inicia sesión con la misma cuenta de Google que será propietaria del proyecto.
3. Activa **Google Apps Script API**.
4. Si acabas de activarla, espera uno o dos minutos antes de continuar.

Esta activación se realiza una sola vez por cuenta de Google.

## 5. Instalar las dependencias del proyecto

Desde la raíz de `coffee-bucks-suite`, ejecuta:

```bash
npm install
```

Esto instala la versión de `@google/clasp` definida en `package.json` dentro del proyecto. No necesitas crear los archivos del editor uno por uno ni instalar `clasp` globalmente.

Comprueba la instalación:

```bash
npm exec -- clasp --version
```

## 6. Iniciar sesión con clasp

Ejecuta:

```bash
npm run clasp:login
```

Se abrirá el navegador:

1. Elige la cuenta propietaria del proyecto.
2. Acepta los permisos solicitados.
3. Regresa a Terminal cuando aparezca la confirmación.

Si el navegador no se abre correctamente, usa:

```bash
npm exec -- clasp login --no-localhost
```

No compartas ni subas a GitHub el archivo de autenticación de `clasp` que se guarda en tu perfil de usuario.

## 7. Crear o conectar el proyecto de Apps Script

### Opción A — Recomendada: crear el proyecto en Google y conectarlo

Esta opción evita que un comando de creación modifique el manifiesto incluido en el paquete.

1. Abre https://script.google.com/home/projects/create
2. Cambia el nombre del proyecto a `Coffee Bucks POS`.
3. En el menú izquierdo entra a **Configuración del proyecto**.
4. En la sección **IDs**, copia el **ID de secuencia de comandos / Script ID**.

Regresa a Terminal y crea la configuración local:

```bash
cp .clasp.json.example .clasp.json
nano .clasp.json
```

Reemplaza solamente:

```text
REEMPLAZAR_CON_EL_SCRIPT_ID_DE_APPS_SCRIPT
```

por el Script ID copiado. El archivo debe quedar así:

```json
{
  "scriptId": "TU_SCRIPT_ID_REAL",
  "rootDir": "src"
}
```

Para guardar en `nano`:

1. Presiona `Control + O`.
2. Presiona **Enter**.
3. Presiona `Control + X`.

Importante: no copies la URL completa y no coloques el Deployment ID. Debe ser el **Script ID**.

### Opción B — Crear también el proyecto desde Terminal

Puedes ejecutar:

```bash
npm run clasp:create
```

Este comando crea el proyecto `Coffee Bucks POS` y genera `.clasp.json`. Como `clasp create` también puede crear o actualizar el manifiesto, revisa después que `src/appsscript.json` siga conteniendo la configuración entregada. Por eso la opción A es la recomendada para este paquete ya desarrollado.

## 8. Verificar antes de subir

Comprueba la conexión:

```bash
npm run clasp:status
```

La lista debe incluir los archivos de `src/`, entre ellos:

```text
00_Config.gs
01_Main.gs
02_Api.gs
...
Index.html
Styles.html
Scripts.html
LogoBase64.html
appsscript.json
```

Luego ejecuta las pruebas locales:

```bash
npm test
```

No continúes si las pruebas indican errores.

## 9. Subir todos los archivos a Apps Script

Ejecuta:

```bash
npm run clasp:push
```

Cuando termine correctamente, Terminal mostrará que se enviaron los archivos. Si pregunta si deseas sobrescribir el manifiesto remoto, confirma únicamente si el Script ID pertenece al proyecto correcto.

Abre el proyecto remoto:

```bash
npm run clasp:open
```

En el editor de Apps Script comprueba que aparezcan todos los `.gs` y `.html`. Apps Script puede mostrarlos en un orden diferente; eso no afecta la ejecución.

## 10. Preparar Google Sheets y los datos demo

En el editor de Apps Script, usa el selector de funciones de la barra superior y ejecuta una por una, en este orden:

1. `setupSystem()`
2. `seedDemoData()`
3. `getInstallationDiagnostics()`

### Primera autorización

Al ejecutar `setupSystem()` por primera vez:

1. Presiona **Revisar permisos**.
2. Elige la cuenta propietaria.
3. Si Google muestra que la aplicación aún no está verificada, entra a **Configuración avanzada** solamente si reconoces que es tu propio proyecto.
4. Autoriza el acceso solicitado a Google Sheets y servicios necesarios.

`setupSystem()` crea la base de datos en Google Sheets y guarda su ID en las propiedades del proyecto. `seedDemoData()` agrega las sucursales, usuarios y catálogo de demostración. Ambas funciones están diseñadas para poder ejecutarse nuevamente sin duplicar la estructura principal.

En `getInstallationDiagnostics()`, abre el **Registro de ejecución** y verifica que no existan errores.

## 11. Probar la aplicación antes de publicarla

En Apps Script entra a:

**Implementar → Probar implementaciones → Aplicación web**

Esta URL de prueba usa el código más reciente guardado y sirve para comprobar el login y la interfaz antes de crear una versión pública.

Credenciales demo:

```text
Usuario: superadmin@coffeebucks.demo
PIN: 1234
```

Estas credenciales no deben mantenerse en producción.

## 12. Crear la primera implementación web

La primera vez conviene hacerlo desde el editor para elegir claramente los permisos:

1. Entra a **Implementar → Nueva implementación**.
2. Presiona el engranaje y selecciona **Aplicación web**.
3. Descripción: `Coffee Bucks v0.4.0`.
4. Ejecutar como: **Yo**, es decir, el propietario.
5. Quién tiene acceso: usa la opción más restrictiva que permita tu prueba.
6. Presiona **Implementar**.
7. Copia la URL que termina en `/exec`.

Para una prueba personal usa acceso solo para ti. No abras el acceso general a clientes mientras continúen activos los usuarios demo, los PIN conocidos y la autenticación inicial de desarrollo.

## 13. Conectar el botón del index de GitHub

Abre `assets/config.js` y coloca la URL `/exec`:

```javascript
window.CAFEFLOW_CONFIG = Object.freeze({
  companyName: 'Coffee Bucks',
  webAppUrl: 'https://script.google.com/macros/s/TU_DEPLOYMENT_ID/exec'
});
```

Este archivo se publica en GitHub Pages, no mediante `clasp push`.

## 14. Flujo para futuras actualizaciones

Cada vez que recibas una versión corregida:

```bash
cd /ruta/a/coffee-bucks-suite
npm install
npm test
npm run clasp:status
npm run clasp:push
```

`clasp push` actualiza el código del proyecto, pero una Web App versionada no cambia automáticamente hasta apuntar su implementación a una versión nueva.

Crea una versión:

```bash
npm exec -- clasp version "Coffee Bucks v0.4.1"
```

Anota el número que devuelve, por ejemplo `Created version 8`.

Lista los despliegues:

```bash
npm run clasp:deployments
```

Identifica el Deployment ID de la Web App y actualízala:

```bash
npm exec -- clasp redeploy DEPLOYMENT_ID --versionNumber 8 --description "Coffee Bucks v0.4.1"
```

Sustituye `DEPLOYMENT_ID` y `8` por los valores reales. El **Script ID**, el **Deployment ID** y el **número de versión** son datos distintos. Esta sintaxis fue verificada con `clasp` 3.4.x, la versión instalada por el paquete actual.

Si `redeploy` no está disponible en la versión instalada, realiza solo el último paso desde Apps Script:

**Implementar → Gestionar implementaciones → Editar → Nueva versión → Implementar**.

## 15. Comandos que debes evitar al comenzar

- No uses `clasp pull` después de editar localmente sin una copia: puede reemplazar tus archivos locales con la versión remota.
- No uses `clasp push --force` hasta confirmar el Script ID y decidir que GitHub/local es la fuente oficial.
- No subas `.clasp.json` ni credenciales a GitHub.
- No borres `LogoBase64.html`; contiene el logotipo usado por la Web App.
- No copies archivos manualmente al editor y luego ejecutes `pull`, porque puedes crear diferencias difíciles de rastrear.

## 16. Solución de errores frecuentes

### `User has not enabled the Apps Script API`

Activa la API en https://script.google.com/home/usersettings, espera unos minutos y repite:

```bash
npm run clasp:login
npm run clasp:push
```

### `No valid .clasp.json project file`

Estás en una carpeta incorrecta o todavía no conectaste el proyecto. Ejecuta:

```bash
pwd
ls -la
```

Debe existir `.clasp.json` en la raíz de `coffee-bucks-suite`.

### `Permission denied` o `401 Unauthorized`

Vuelve a autenticarte con la cuenta propietaria:

```bash
npm exec -- clasp logout
npm run clasp:login
```

### Se subió a otro proyecto

Abre `.clasp.json`, confirma el `scriptId` y usa:

```bash
npm run clasp:open
```

Este comando debe abrir exactamente el proyecto Coffee Bucks esperado.

### `Push` termina pero no ves cambios en `/exec`

El código se actualizó, pero la implementación sigue apuntando a una versión anterior. Crea una nueva versión y usa `redeploy`, o actualiza la versión desde **Gestionar implementaciones**.

### El logo no aparece

Comprueba que `LogoBase64.html` exista en Apps Script y que `Index.html` contenga `include('LogoBase64')`. No es necesario subir el PNG a Google Drive ni alojarlo en otro dominio.

## 17. Dominio propio

Apps Script continuará generando una URL de Google si se abre directamente. Para una demo comercial donde el cliente solo vea `app.tudominio.com`, la siguiente arquitectura sigue siendo la recomendada:

```text
app.tudominio.com
  → frontend en Cloudflare Pages
  → gateway en Cloudflare Worker
  → API de Apps Script
  → Google Sheets
```

El paquete v0.4.0 mantiene `HtmlService` para el MVP funcional. La separación completa del frontend y el gateway corresponde a una siguiente etapa; no debe resolverse ocultando la Web App dentro de un `iframe`.
