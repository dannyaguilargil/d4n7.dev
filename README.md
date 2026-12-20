# d4n7.dev

Portafolio de desarrollo de software y automatización en Cúcuta. React 19 genera HTML durante la compilación. El navegador activa los controles sobre el HTML existente. Node.js sirve los recursos y Three.js se carga en un módulo separado.

## Desarrollo

Con Node.js 22 y npm, ejecuta `npm ci` y `npm run dev`. Abre http://localhost:3000. Para aplicar cambios, detén el servidor y vuelve a ejecutar `npm run dev`. Usa `npm test` para compilar y probar el resultado.

## SiteGround

Importa la raíz del repositorio como proyecto Node.js 22. Usa npm, `npm run build` y `npm start`. La plataforma asigna PORT. El dominio canónico es https://d4n7.dev/. Verifica HTTPS antes de enviar https://d4n7.dev/sitemap.xml en Google Search Console.

Para habilitar el botón de Eliot define ELIOT_WHATSAPP en el entorno del servidor con el indicativo y el número, solo dígitos. En desarrollo puedes copiar .env.example a .env. Si falta el valor, se oculta el botón. La redirección permite conocer el número a quien visite el enlace.

## Mantenimiento

- src/App.jsx contiene la presentación, los servicios y el contacto.
- src/projects.jsx contiene los datos e iconos de las fichas.
- src/ProjectsView.jsx y src/Terminal.jsx controlan las interacciones.
- src/page.jsx incluye metadatos y datos estructurados.
- src/eagle3d.js utiliza Three.js 0.180.0 con licencia MIT incluida en vendor/three. El águila sigue el desplazamiento y respeta la preferencia de movimiento reducido.
- scripts/build.mjs produce dist. El servidor solo permite recursos de su lista pública.

Revisa los cambios antes de publicarlos. Mantén las credenciales y los datos privados fuera del repositorio, del contenido de React y de los archivos generados.
