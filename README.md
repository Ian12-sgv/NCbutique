# NCBoutique (solo frontend - modo demostración)

Interfaz web de NCBoutique **sin backend**: no necesita servidor, base de datos
ni instalación. Funciona en computador, tablet y celular.

## Cómo abrirlo

- **Publicado en Netlify:** https://ncboutique.netlify.app
- **En el computador:** doble clic en `index.html`.
- **Publicado en internet o en la red local:** subir esta carpeta tal cual a cualquier
  hosting de archivos estáticos (Netlify, Vercel, GitHub Pages, IIS…).

## Acceso

| Usuario | Clave    |
|---------|----------|
| `admin` | `123456` |

Cualquier otro usuario o clave es rechazado.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Página de entrada. |
| `app.js`, `transfer-devreturn-restore.js` | La aplicación (pantallas y lógica de interfaz). |
| `styles.css` | Estilos base. |
| `mobile.css` | Adaptación a celulares y tablets (solo actúa en pantallas de 900 px o menos). |
| `mock-api.js` | **API simulada**: responde en el navegador todo lo que antes respondía el servidor, valida `admin`/`123456` y guarda los datos. |
| `mock-data.js` | Datos base de la simulación (catálogos vacíos, configuración, sucursal NCBoutique). |

## Sobre los datos

- Lo que se guarda (clientes, artículos, tallas, cajas, ventas…) queda en el
  **almacenamiento del navegador** (localStorage) de ese equipo. No se comparte entre
  dispositivos ni navegadores.
- Para borrar todos los datos de prueba: abrir la consola del navegador (F12) y
  ejecutar `ncbDemoReset()`.
- Funciones que necesitan un servidor real (reportes PDF/Excel, importar Excel,
  sincronización con otras sedes, impresión directa a impresoras fiscales) muestran un
  aviso de que no están disponibles en el modo demostración.

## Publicar cambios en Netlify

El sitio `ncboutique` de Netlify está conectado al repositorio
https://github.com/Ian12-sgv/NCbutique: **cada `git push` a `main` se publica solo**
en https://ncboutique.netlify.app (sin paso de compilación).

```bash
git add -A
git commit -m "describe el cambio"
git push
```

Si se cambia `app.js`, `styles.css` u otro archivo, subir también el número `?v=...`
en `index.html` para que los celulares no sigan usando la versión vieja guardada.

## Conectar un backend más adelante

El backend (NestJS + PostgreSQL) quedó guardado aparte en `H:\NCBoutique-backend`.
Para usarlo: quitar `mock-data.js` y `mock-api.js` de `index.html` y servir estos
archivos desde ese backend (carpeta `public/`). `app.js` no necesita cambios.
