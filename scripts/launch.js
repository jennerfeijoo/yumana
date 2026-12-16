import { site } from '../js/site-config.js';
import { pending, validate } from '../js/domain.js';
import { existsSync } from 'node:fs';
const errors = validate(site, (s) => existsSync('assets/' + s));
const list = errors.length ? errors : pending(site);
console.log('Evaluación de lanzamiento • ' + site.mode);
for (const v of list) console.log('Pendiente — ' + v);
if (list.length || site.mode !== 'live') {
  console.error('Ventas reales bloqueadas.');
  process.exitCode = 1;
}
