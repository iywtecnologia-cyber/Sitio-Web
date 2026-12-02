// Arma dist/: copia los archivos y agrega a cada script un sufijo de versión
// (?v=hash del contenido) para que los navegadores no usen una copia vieja.
const fs = require('fs');
const crypto = require('crypto');

const scripts = ['app.js', 'theme.js', 'three.min.js'];
const statics = ['og-image.png', 'robots.txt', 'sitemap.xml', 'tecnoros-agro.mp4', 'tecnoros-agro-poster.jpg'];

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist');

let html = fs.readFileSync('index.html', 'utf8');
for (const name of scripts) {
  const data = fs.readFileSync(name);
  const v = crypto.createHash('md5').update(data).digest('hex').slice(0, 8);
  const tag = `src="${name}"`;
  if (!html.includes(tag)) throw new Error(`index.html no referencia ${name}`);
  html = html.split(tag).join(`src="${name}?v=${v}"`);
  fs.writeFileSync(`dist/${name}`, data);
}
for (const name of statics) fs.copyFileSync(name, `dist/${name}`);
fs.writeFileSync('dist/index.html', html);
fs.writeFileSync('dist/404.html', html);
console.log('dist listo');
