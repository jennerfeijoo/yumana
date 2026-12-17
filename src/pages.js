import {
  canBuy,
  escape as e,
  channels,
  labelDemo,
  pending,
} from '../js/domain.js';
import {
  policies as demoPolicies,
  publicPolicies,
  articles,
} from './content.js';
import { button, icon, close, product, waitlist } from './components.js';
import { home, article, guidePage } from './home.js';
import { guides } from './guides.js';
export function pages(c, dev = false) {
  const demo = c.mode === 'demo',
    policies = demo ? demoPolicies : publicPolicies,
    active = canBuy(c),
    p = c.product,
    origin = c.productionOrigin + c.base;
  const data = {
    index: ['Salud y bienestar sexual en Ecuador', c.description, home(c)],
    producto: [
      p.name,
      p.description,
      product(c, true) + (demo && c.features.waitlist ? waitlist() : ''),
    ],
    404: [
      'Página no encontrada',
      'Esta dirección no está disponible.',
      `<div class="wrap narrow reading"><span class="kicker">Error 404</span><h1>Este camino termina aquí.</h1><p>Vuelve al inicio para explorar Yumana.</p><a class="btn" href="index.html">Volver al inicio ${icon('arrow')}</a></div>`,
    ],
  };
  for (const [key, [title, body]] of Object.entries(policies)) {
    data[key] = [
      title,
      body[0][1],
      `<article class="wrap narrow reading"><span class="kicker">Ecuador · ${c.legal.approved ? 'Información' : 'Borrador para revisión'}</span><h1>${e(title)}</h1>${body.map(([h, t]) => `<h2>${e(h)}</h2><p>${e(t)}</p>`).join('')}${[
        c.seller.name,
        c.seller.taxId,
        c.seller.address,
        c.seller.privacyContact,
      ]
        .filter(Boolean)
        .map((v) => `<p>${e(v)}</p>`)
        .join(
          '',
        )}<a class="link" href="index.html">Volver a Yumana</a></article>`,
    ];
  }
  if (c.features.articles) {
    for (const g of guides) {
      data[g.slug] = [g.title, g.answer, guidePage(g), g];
    }
    articles.forEach((a, i) => {
      data[a.slug] = [a.title, a.text[0], article(c, a, i), a];
    });
  }
  if (demo) {
    for (const [key, title] of Object.entries({
      checkout: 'Finalizar compra',
      confirmacion: 'Resultado del pedido',
      seguimiento: 'Seguimiento de pedidos',
    })) {
      data[key] = [
        title,
        'Experiencia de demostración sin cobros ni pedidos reales.',
        `<div class="wrap flow" id="flow"><h1>${title}</h1><p>Activa JavaScript para usar la demostración o <a href="producto.html">vuelve al producto</a>.</p></div>`,
      ];
    }
    if (dev)
      data.panel = [
        'Panel de demostración',
        'Escenarios locales',
        `<section class="wrap narrow reading"><span class="kicker">Solo desarrollo · Datos sintéticos</span><h1>Panel de demostración</h1>
 <div class="actions"><a href="index.html">Tienda demo</a><a href="institutional/">Institucional</a><a href="prelaunch/">Prelanzamiento</a><a href="live/">Live bloqueado</a></div>
 <div id="panel"></div><h2>Antes de abrir ventas</h2><ul>${pending(c)
   .map((t) => `<li>${e(t)}</li>`)
   .join(
     '',
   )}</ul><p>Revisar términos, privacidad, envíos y devoluciones con asesoría profesional. Sin credenciales ni integraciones activas.</p></section>`,
      ];
  }
  const links = `${c.features.articles ? '<a href="index.html#universo">Guías de salud</a>' : ''}<a href="index.html#ayuda">Dónde consultar</a><a href="index.html#historia">Sobre Yumana</a><a href="index.html#preguntas">Preguntas</a>${channels(c).length ? '<a href="index.html#contacto">Contacto</a>' : ''}`;
  const gel = '<a href="producto.html" data-track="select_item">Gel íntimo</a>';
  const logo = (dark) =>
    `<a class="brand" href="index.html" aria-label="${e(c.brand)}, inicio"><img src="assets/${dark ? c.inverseLogo : c.logo}" width="135" height="48" alt="${e(c.brand)}"></a>`;
  const msg = demo
    ? labelDemo
    : c.mode === 'live'
      ? 'Venta desactivada · Sitio informativo'
      : c.mode === 'prelaunch'
        ? 'Próximamente en Ecuador'
        : c.message;
  const footer = (
    editorial,
  ) => `<footer><div class="wrap"><div class="footgrid"><div>${logo(true)}<p>El cuidado es placer.</p></div><nav aria-label="Explorar">${links}${gel}</nav><nav aria-label="Información">${Object.entries(
    policies,
  )
    .map(([k, [t]]) => `<a href="${k}.html">${e(t)}</a>`)
    .join('')}</nav>
 ${demo && !editorial ? `<div><a href="seguimiento.html">Seguir mi pedido</a>${c.features.waitlist ? '<a href="producto.html#novedades">Lista de espera</a>' : ''}${dev ? '<a href="panel.html">Panel de demostración</a>' : ''}<button data-act="reset">Reiniciar demostración</button></div>` : ''}</div>
 ${demo && editorial ? `<p class="demoNote">${e(labelDemo)}</p>` : ''}<div class="between"><span>© ${new Date().getFullYear()} ${e(c.brand)} · Ecuador</span><a href="#arriba">Volver arriba ↑</a></div></div></footer>`;
  const result = {},
    publicURLs = [];
  for (const [key, [page, desc, body, post]] of Object.entries(data)) {
    const indexable =
      c.indexable &&
      !dev &&
      key !== '404' &&
      (c.legal.approved || !(key in policies));
    const url = origin + (key === 'index' ? '' : key + '.html');
    const title = e(page + ' | ' + c.brand);
    if (indexable) publicURLs.push(url);
    const graph = [
      { '@type': 'Organization', name: c.brand },
      {
        '@type': 'WebSite',
        name: c.brand,
        ...(c.productionOrigin ? { url: origin } : {}),
      },
    ];
    if (key === 'producto')
      graph.push({
        '@type': 'Product',
        name: p.name,
        description: p.description,
        category: p.category,
        brand: { '@type': 'Brand', name: c.brand },
      });
    if (post)
      graph.push({ '@type': 'Article', headline: page, description: desc });
    if (c.productionOrigin && key !== 'index')
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: origin },
          { '@type': 'ListItem', position: 2, name: page, item: url },
        ],
      });
    const editorial = key === 'index' || !!post;
    const cart = active && !editorial && key !== 'checkout';
    const head = `${msg && !editorial ? `<div class="top">${e(msg)}</div>` : ''}
 <header><div class="wrap navbar">${button('menu', 'menu', 'Abrir menú')}${logo(false)}<nav aria-label="Principal">${links}</nav>
 <div class="tools">${editorial ? `<a class="btn outline gel" href="producto.html" data-track="select_item">Gel íntimo ${icon('arrow')}</a>` : '<a class="homeLink" href="index.html">Inicio</a>'}
 ${cart ? `<button data-act="cart" aria-label="Abrir carrito">${icon('bag')}<span data-count>0</span></button>` : ''}</div></div></header>
 <dialog id="menu" class="drawer" aria-label="Menú principal"><div class="between">${logo(false)}${close}</div><nav>${links}${gel}${demo && !editorial ? '<a href="seguimiento.html">Seguimiento</a>' : ''}</nav></dialog>
 ${cart ? `<dialog class="drawer" id="cart" aria-labelledby="cartTitle"><div class="between"><h2 id="cartTitle">Tu carrito</h2>${close}</div><p class="notice">${labelDemo}</p><div id="basket"></div><p role="status" id="cartMessage"></p></dialog>` : ''}`;
    result[key + '.html'] =
      `<!doctype html><html lang="es-EC"><head><meta charset="utf-8">
 <meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'self'; object-src 'none'; frame-src 'none'">
 ${key === '404' ? `<base href="${c.base}">` : ''}
 <meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
 <title>${title}</title><meta name="description" content="${e(desc)}"><meta name="theme-color" content="${c.colors.green}">
 <meta name="robots" content="${indexable ? 'index,follow' : 'noindex,nofollow'}">
 <meta property="og:title" content="${title}"><meta property="og:type" content="${post ? 'article' : 'website'}"><meta property="og:locale" content="es_EC">
 <meta property="og:description" content="${e(desc)}"><meta property="og:image" content="${c.productionOrigin ? origin : ''}assets/${editorial && c.story ? c.story.src : c.socialImage}">
 ${c.productionOrigin && key !== '404' ? `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}">` : ''}
 <link rel="icon" href="assets/${c.favicon}"><link rel="preload" href="assets/fonts/DarkerGrotesque-Medium.woff" as="font" type="font/woff" crossorigin>
 <link rel="stylesheet" href="style.css"><script defer src="app.js"></script>
 ${['index', 'producto'].includes(key) || post ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')}</script>` : ''}
 </head><body data-page="${key}" ${editorial ? 'data-editorial' : ''} id="arriba"><a class="skip" href="#contenido">Saltar al contenido</a>${head}
 ${editorial || !demo ? '<noscript><nav class="wrap">' + links + '</nav></noscript>' : '<noscript>Activa JavaScript para probar los controles interactivos. <a href="producto.html">Ver ficha del producto</a></noscript>'}
 <main id="contenido">${body}</main>${footer(editorial)}<div id="toast" role="status"></div></body></html>`;
  }
  result['robots.txt'] = publicURLs.length
    ? 'User-agent: *\nAllow: /\nSitemap: ' + origin + 'sitemap.xml\n'
    : 'User-agent: *\nDisallow: /\n';
  if (publicURLs.length)
    result['sitemap.xml'] =
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${publicURLs.map((v) => '<url><loc>' + e(v) + '</loc></url>').join('')}</urlset>`;
  return result;
}
