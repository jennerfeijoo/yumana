import { gzipSync } from 'node:zlib';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { compile } from './build.js';
import { site } from '../js/site-config.js';
const dev = process.argv.includes('--dev'),
  port = Number(process.env.PORT) || (dev ? 4173 : 4174);
const open = process.argv.includes('--open') && process.platform === 'win32';
const url = 'http://127.0.0.1:' + port + site.base;
async function openBrowser() {
  const { execFile } = await import('node:child_process');
  execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url]);
}
if (open) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(1000),
    redirect: 'error',
  }).catch(() => null);
  if (response?.headers.get('X-Yumana-Preview') === 'local') {
    await openBrowser();
    process.exit(0);
  }
}
if (dev) await compile(true);
const root = dev
  ? process.argv.includes('--test')
    ? '.qa/'
    : '.local/'
  : 'dist/';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};
export const server = createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405);
    res.end();
    return;
  }
  if (dev) res.setHeader('X-Yumana-Preview', 'local');
  let path;
  try {
    path = new URL(req.url, 'http://localhost').pathname;
  } catch {
    res.writeHead(400);
    res.end();
    return;
  }
  if ((path === '/' && site.base !== '/') || path === site.base.slice(0, -1)) {
    res.writeHead(302, { Location: site.base });
    return res.end();
  }
  let file = path.startsWith(site.base)
    ? path.slice(site.base.length)
    : path.slice(1);
  if (!file || file.endsWith('/')) file += 'index.html';
  res.setHeader('Cache-Control', dev ? 'no-store' : 'no-cache');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  try {
    if (!/^[a-z0-9_/-]+\.[a-z]+$/i.test(file) || !types[extname(file)])
      throw Error();
    const body = await readFile(root + file);
    res.setHeader('Content-Type', types[extname(file)]);
    if (
      /\.(css|js|html|xml)$/.test(file) &&
      /\bgzip\b/.test(req.headers['accept-encoding'] || '')
    ) {
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.end(gzipSync(body));
    } else res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': types['.html'] });
    res.end(
      await readFile(root + '404.html').catch(() => 'Ejecuta npm run build.'),
    );
  }
}).listen(port, '127.0.0.1', async () => {
  console.log(url);
  if (open) await openBrowser();
});
