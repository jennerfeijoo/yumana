// Prepara la instantánea estática para la fuente main:/ de GitHub Pages.
// El paso de publicación sigue dependiendo de integrar estos archivos en main.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { site } from '../js/site-config.js';
import { compile } from './build.js';
import { labelDemo } from '../js/domain.js';

if (site.mode !== 'demo' || site.indexable || site.base !== '/yumana/') {
  throw Error(
    'Esta publicación de Pages solo admite el piloto no indexable en /yumana/.',
  );
}
await compile(false, { ...site, productionOrigin: site.pagesOrigin });
const snapshot = new Map();
for (const name of await readdir('dist')) {
  if (name === 'assets' || name === '.yumana') continue;
  if (
    !/^(?:[a-z0-9-]+\.html|app\.js|style\.css|robots\.txt)$/.test(name) ||
    name === 'panel.html'
  ) {
    throw Error('Archivo inesperado en la compilación de Pages: ' + name);
  }
  const body = (await readFile('dist/' + name, 'utf8')).replaceAll(
    '\r\n',
    '\n',
  );
  if (
    name.endsWith('.html') &&
    (!body.includes(labelDemo) ||
      !body.includes('noindex,nofollow') ||
      !body.includes("connect-src 'none'") ||
      !body.includes("form-action 'none'") ||
      body.includes('panel.html'))
  )
    throw Error('Falta aislamiento de la demo en ' + name);
  snapshot.set(name, body);
}
for (const name of [
  'index.html',
  'producto.html',
  'checkout.html',
  'confirmacion.html',
  'seguimiento.html',
  '404.html',
  'style.css',
  'app.js',
  'robots.txt',
]) {
  if (!snapshot.has(name)) throw Error('Falta ' + name);
}
for (const [name, body] of snapshot)
  await writeFile(name, body.replace(/[ \t]+$/gm, '').trimEnd() + '\n');
console.log(
  'Instantánea verificada para Pages · ' +
    snapshot.size +
    ' archivos y assets/',
);
