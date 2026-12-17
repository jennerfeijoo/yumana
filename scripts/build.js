import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { build, transform } from 'esbuild';
import { pathToFileURL } from 'node:url';
import { pages } from '../src/pages.js';
import { site } from '../js/site-config.js';
import { validate } from '../js/domain.js';
export async function generate(c, dir, dev = false) {
  const errors = validate(c, (s) => existsSync('assets/' + s));
  if (errors.length) throw Error(errors.join('\n'));
  const files = pages(c, dev);
  const css = await fs.readFile('css/style.css', 'utf8');
  files['style.css'] = (
    await transform(
      ':root{' +
        Object.entries(c.colors)
          .map(([k, v]) => '--' + k + ':' + v)
          .join(';') +
        '}' +
        css,
      { loader: 'css', minify: true },
    )
  ).code;
  await fs.mkdir(dir, { recursive: true });
  await fs.cp('assets', dir + '/assets', { recursive: true });
  await Promise.all(
    Object.entries(files).map(([k, v]) => fs.writeFile(dir + '/' + k, v)),
  );
  const demo = c.mode === 'demo';
  const config = {
    mode: c.mode,
    brand: c.brand,
    locale: c.locale,
    currency: c.currency,
    features: c.features,
    ...(demo
      ? { demo: c.demo, product: c.product, commerce: c.commerce }
      : { product: { images: c.product.images } }),
  };
  await build({
    stdin: {
      contents: `import {init} from './js/main.js';${demo ? "import {shop} from './js/shop.js';" : ''}${dev && demo ? "import {panel,settings} from './js/panel.js';" : ''}
 const c=${JSON.stringify(config)};init(c);if(!document.body.hasAttribute('data-editorial')){${dev && demo ? 'settings(c);' : ''}${demo ? 'const services=shop(c);' : ''}${dev && demo ? 'panel(c,services);' : ''}}`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    minify: true,
    format: 'iife',
    outfile: dir + '/app.js',
  });
  console.log(dir, c.mode, Object.keys(files).length, 'archivos + recursos');
}
export async function compile(dev = false, config = site) {
  const dir = dev
    ? process.argv.includes('--test')
      ? '.qa'
      : '.local'
    : 'dist';
  // Solo limpia el directorio generado por este script.
  if (existsSync(dir) && !existsSync(dir + '/.yumana'))
    throw Error('Directorio reservado sin marca de compilación: ' + dir);
  await fs.rm(dir, { recursive: true, force: true });
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(dir + '/.yumana', '');
  await generate(config, dir, dev);
  if (dev && config.mode === 'demo')
    for (const mode of ['institutional', 'prelaunch', 'live'])
      await generate(
        { ...config, mode, indexable: false, base: config.base + mode + '/' },
        dir + '/' + mode,
        true,
      );
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await compile();
