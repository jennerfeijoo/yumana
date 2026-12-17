import { escape as e, canBuy, money, verified } from '../js/domain.js';
const paths = {
  search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5',
  arrow: 'M3 12h18m-7-7 7 7-7 7',
  back: 'M21 12H3m7-7-7 7 7 7',
  down: 'M12 3v18m-7-7 7 7 7-7',
  bag: 'M4 7h16l1 14H3L4 7Zm4 1V6a4 4 0 0 1 8 0v2',
  menu: 'M2 7h20M2 16h20',
  close: 'M5 5l14 14M19 5 5 19',
  zoom: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  share: 'M12 15V2m-5 5 5-5 5 5M5 11H3v10h18V11h-2',
  drop: 'M12 1C10 6 4 10 4 15a8 8 0 0 0 16 0c0-5-6-9-8-14ZM8 15q0 3 3 4',
  leaf: 'M3 22Q7 14 16 8M6 17C0 7 15 5 21 2c0 12-4 21-15 15ZM10 13l1-4m-1 4h5',
  mountain:
    'M1 20 9 5l5 8 3-4 6 11ZM5 13l4-2 2 2 2-1M15 4a2 2 0 1 0 4 0 2 2 0 0 0-4 0',
  heart:
    'M12 21C9 19 1 13 1 8A5.6 5.6 0 0 1 12 7 5.6 5.6 0 0 1 23 8c0 5-8 11-11 13Zm0-1Q10 14 6 11m6 9q2-6 6-9',
  check: 'M4 13l5 5L21 5',
};
export const icon = (k) =>
  `<svg width="24" height="24" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${Object.hasOwn(paths, k) ? paths[k] : paths.leaf}"/></svg>`;
export const button = (act, k, label) =>
  `<button type="button" class="round" data-act="${act}" aria-label="${label}">${icon(k)}</button>`;
export const close = button('close', 'close', 'Cerrar');
export const img = (i, priority = false, cls = '') =>
  i
    ? `<picture class="${cls}">${i.mobile ? `<source media="(max-width: 700px)" srcset="assets/${i.mobile}">` : ''}<img src="assets/${i.src}" ${i.small ? `srcset="assets/${i.small} 680w, assets/${i.src} 1500w" sizes="${cls === 'scape' ? '100vw' : '(max-width: 850px) 88vw, 43vw'}"` : ''} width="1000" height="1000" alt="${e(i.alt)}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'}></picture>`
    : `<div class="fallback ${cls}">${icon('leaf')} Imagen no disponible</div>`;
export const share = `<button class="link" data-act="share">${icon('share')} Compartir</button>`;
const details = (k, t, i = '') =>
  t
    ? `<details ${i ? `id="${i}"` : ''}><summary>${e(k)}</summary><p>${t}</p></details>`
    : '';
export function gallery(p, full) {
  const multi = p.images.length > 1,
    first = p.images[0];
  if (!first) return img(null, false, 'stage');
  const arrows = multi
    ? button('prev', 'back', 'Foto anterior') +
      button('next', 'arrow', 'Foto siguiente')
    : '';
  return `<figure class="gallery">
 <div class="stage">${img(first, full)}${button('zoom', 'zoom', 'Ampliar imagen')}${arrows}</div>
 <figcaption>${p.conceptual ? 'Envase conceptual' : ''} ${multi ? '<span class="pos" aria-live="polite">1 / ' + p.images.length + '</span>' : ''}</figcaption>
 ${multi ? `<div class="thumbs">${p.images.map((i, n) => `<button data-index="${n}" aria-pressed="${!n}" aria-label="Ver foto ${n + 1}">${img(i)}</button>`).join('')}</div>` : ''}
 <dialog aria-label="Galería ampliada" id="zoom">${close}${img(first)}${arrows}</dialog></figure>`;
}
export function product(c, full) {
  const p = c.product,
    active = canBuy(c),
    demo = c.mode === 'demo';
  const h = full ? 'h1' : 'h2';
  const info = [
    ['Indicación', 'indication'],
    ['Zona', 'area'],
    ['Cantidad', 'amount'],
    ['Frecuencia', 'frequency'],
    ['Aplicación', 'application'],
  ]
    .filter(([, k]) => p.usage[k])
    .map(([l, k]) => `<b>${l}</b> · ${e(p.usage[k])}`)
    .join('<br>');
  const rows =
    details(
      'Ingredientes',
      e(p.ingredients.join(', ')) ||
        'La lista completa está pendiente de verificación. Comprueba los ingredientes en la etiqueta antes de usarlo.',
      'ingredientes',
    ) +
    details(
      'Modo de uso',
      info ||
        'Consulta la etiqueta oficial y sigue las indicaciones de aplicación, cantidad y frecuencia.',
      'uso',
    ) +
    details(
      'Precauciones',
      e([...p.precautions, ...p.warnings].join(' ')) ||
        'Revisa las advertencias del envase antes de utilizarlo.',
    ) +
    details('Conservación', e(p.storage)) +
    details('Fabricante', e(p.manufacturer)) +
    details(
      'Información sanitaria',
      p.regulatory.verified ? e(p.regulatory.publicCode) : '',
    ) +
    (demo
      ? details(
          'Envíos y devoluciones',
          'Consulta las <a href="envios.html">condiciones de envío</a> y la información sobre <a href="devoluciones.html">cambios y devoluciones</a>.',
        )
      : '');
  const title = e(p.name);
  return `${full ? '<div class="wrap crumbs"><a href="index.html">Inicio</a> &nbsp; / &nbsp; Producto</div>' : ''}
 <section id="producto" class="wrap duo product ${full ? 'full' : ''}">${gallery(p, full)}
 <div class="copy"><div class="between"><span class="kicker">${full ? e(p.category) : 'Nuestro primer producto'}</span>${full ? share : ''}</div>
 <${h}>${title}</${h}>${p.volume ? `<p>${e(p.volume)}</p>` : ''}
 <p>${e(p.description)}</p>
 ${
   active
     ? `<div class="price"><strong>${money(p.priceCents, c)}</strong> ${e(c.currency)} · Precio de prueba</div>
 <p class="availability">Disponible para simulación</p>
 <div class="buy"><div class="qty"><button data-act="less" aria-label="Disminuir cantidad" disabled>−</button><output id="quantity">1</output><button data-act="more" aria-label="Aumentar cantidad">+</button></div>
 <button class="btn" data-act="add">${icon('bag')} Añadir al carrito</button></div>
 <button class="btn outline wide" data-act="direct">Simular compra ahora ${icon('arrow')}</button>
 <p class="small">Envío según destino · Pago simulado, sin datos bancarios.<br><a href="envios.html">Envíos</a> &nbsp; <a href="devoluciones.html">Cambios y devoluciones</a></p>`
     : `<p class="notice">${demo ? 'Producto no disponible para simulación.' : c.mode === 'prelaunch' ? 'Próximamente en Ecuador.' : 'Venta aún no habilitada.'} <a href="index.html#preguntas">Ver preguntas</a></p>`
 }
 ${full && c.features.articles ? '<p class="small"><a href="etiqueta.html">Cómo leer una etiqueta</a></p>' : ''}
 ${full ? rows : `<a class="link" href="producto.html">Ver ficha del gel ${icon('arrow')}</a>`}
 </div></section>
 ${full && active ? `<div class="sticky" hidden><strong>${money(p.priceCents, c)}</strong><button class="btn" data-act="add">Añadir al carrito</button></div>` : ''}
 ${
   verified(c).length
     ? `<section class="wrap section"><h2>Opiniones verificadas</h2>${verified(
         c,
       )
         .map(
           (r) =>
             `<blockquote>${e(r.text)}<br>${e(r.name)} · ${r.rating}/5 · ${e(r.date)}</blockquote>`,
         )
         .join('')}</section>`
     : ''
 }`;
}
export function waitlist() {
  return `<section class="signup" id="novedades"><div class="wrap duo"><div><span class="kicker">Lista de espera · Demostración</span><h2>Sigamos en contacto.</h2><p>Prueba el registro con datos ficticios. No se enviarán correos.</p></div>
 <form id="signup" autocomplete="off" novalidate><label>Nombre (opcional)<input name="first" maxlength="60" value="Luz"></label><label>Correo de prueba<input name="email" type="email" required value="luz@example.invalid" aria-describedby="list-result"></label>
 <label class="inline"><input name="consent" type="checkbox" required aria-describedby="list-result">Acepto simular la inscripción.</label> <a href="privacidad.html">Privacidad</a>
 <div class="actions"><button class="btn">Simular inscripción</button><button type="button" class="link" data-act="unlist">Reiniciar</button></div><p id="list-result" role="status"></p></form></div></section>`;
}
export { details };
