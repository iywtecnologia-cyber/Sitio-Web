# Sitio de tecnoros.ar

Una sola página estática: `index.html`.

- **Render:** Build Command `npm install && npm run build`, Publish Directory `dist`. El build solo copia `index.html` a `dist/` (también como `404.html`) y la imagen para redes `og-image.png`.
- No hay dependencias que instalar.
- **Scripts:** el sitio no usa JavaScript en línea ni de terceros, porque el servidor envía una política de seguridad (CSP) con `script-src 'self'`. Todo el código va en `app.js` y `theme.js`; `three.min.js` es three.js r128 (licencia MIT) incluido en el repositorio.
