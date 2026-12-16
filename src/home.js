import { escape as e, canBuy, channels } from '../js/domain.js';
import {
  icon,
  button,
  img,
  product,
  details,
  share,
  waitlist,
} from './components.js';
import { articles, faq } from './content.js';
const photo = (c, a) =>
  a.photo === 'product' ? c.product.images[0] : c[a.photo];
export function article(c, a, n) {
  const next = articles[(n + 1) % articles.length];
  return `<article class="wrap narrow reading"><a href="index.html#universo">← Universo Yumana</a>
 <h1>${e(a.title)}</h1><p>${e(a.category)} · ${Math.ceil(a.text.join(' ').split(' ').length / 200)} min de lectura ${a.date ? e(a.date) : ''} ${e(a.author)}</p>
 ${img(photo(c, a), true)}${a.photo === 'story' || !c.product.conceptual ? '' : '<small>Envase conceptual</small>'}
 ${a.text.map((t) => `<p>${e(t)}</p>`).join('')}
 ${a.sources?.map((t) => `<p>${e(t)}</p>`).join('') || ''}${share}
 <hr><a class="link" href="${next.slug}.html">Sigue leyendo · ${e(next.title)} ${icon('arrow')}</a></article>`;
}
export function home(c) {
  const demo = c.mode === 'demo',
    active = canBuy(c);
  const list = [...faq];
  if (active)
    list.push(
      [
        '¿Cómo pruebo la compra?',
        'Añade el gel al carrito y usa los datos de ejemplo. Puedes simular el pago y seguir un pedido ficticio sin crear una cuenta.',
      ],
      [
        '¿Hay envíos a mi ciudad?',
        'En la demostración puedes elegir una provincia y comparar tarifas ficticias. La cobertura real está por confirmar.',
      ],
    );
  const slides = [
    [
      c.hero,
      'Bienestar íntimo · Ecuador',
      c.slogan,
      c.signature,
      c.product.name + '.',
      'Descubrir el gel',
      '#producto',
      'Nuestra filosofía',
      '#historia',
    ],
    [
      c.story,
      'Nuestra filosofía',
      'El cuidado',
      'es placer.',
      'Desde Ecuador, una mirada al cuerpo y a las plantas sin prejuicios.',
      'Nuestra historia',
      '#historia',
      'Ver producto',
      'producto.html',
    ],
    [
      c.product.images[0],
      'Nuestra fórmula',
      'El origen',
      'está en el agua.',
      'Conoce nuestro primer gel de higiene íntima con cannabis.',
      'Ver producto',
      'producto.html',
      'Modo de uso',
      'producto.html#uso',
    ],
  ];
  return `<section class="hero" aria-label="Destacados">
 ${slides
   .map(
     (
       [pic, label, title, accent, sub, cta, href, link, target],
       i,
     ) => `<div class="slide s${i}" ${i ? 'hidden' : ''}>${img(pic, !i, 'scape')}
 <div class="wrap"><div class="heroCopy"><span class="kicker"><img src="assets/lime.png" alt="" width="34" height="15">${e(label)}</span>
 <${i ? 'h2' : 'h1'}><span>${e(title)}</span> <em>${e(accent)}</em></${i ? 'h2' : 'h1'}>
 <p>${e(sub)}</p><div class="actions"><a class="btn lime" href="${href}" data-track="hero_cta_click">${cta} ${icon('arrow')}</a><a href="${target}" class="link" data-track="hero_cta_click">${link} ${icon('down')}</a></div>
 </div></div>${i !== 1 && c.product.conceptual && pic ? '<small class="caption">Envase conceptual</small>' : ''}</div>`,
   )
   .join('')}
 <div class="slider wrap">${button('slideBack', 'back', 'Anterior')}${button('slideNext', 'arrow', 'Siguiente')}<span id="current" aria-live="polite">01</span><span class="line"></span>03</div></section>
 <div class="band" id="diferencia"><ul class="wrap">${c.product.features
   .filter((v) => v?.[1])
   .map(([k, t]) => `<li>${icon(k)} ${e(t)}</li>`)
   .join('')}</ul></div>
 ${product(c, false)}
 <section id="historia" class="story duo">${img(c.story)}<div><span class="kicker">Nuestra filosofía</span><h2>La naturaleza<br> <em>nos guía.</em></h2>
 <p>En Ecuador, la forma de una hoja, la humedad del bosque y el curso de un río cambian a cada paso. De esa diversidad nace la idea que nos acompaña en Yumana. Cada cuerpo es un paisaje.</p>
 <p>Creamos un espacio para hablar del cuidado íntimo y del placer sin prejuicios. Escuchar tu cuerpo también es decidir qué te hace sentir bien, a tu ritmo.</p>
 ${c.features.articles ? '<a class="link" href="paisaje.html">Leer nuestra historia ' + icon('arrow') + '</a>' : ''}</div></section>
 ${c.features.articles ? `<section class="wrap section" id="universo"><span class="kicker">Lecturas</span><h2>Universo Yumana</h2><div class="articles">${articles.map((a) => `<a href="${a.slug}.html">${img(photo(c, a))}<small>${e(a.category)} ${a.photo !== 'story' && c.product.conceptual ? '· Envase conceptual' : ''}</small><h3>${e(a.title)} ${icon('arrow')}</h3></a>`).join('')}</div></section>` : ''}
 <section class="wrap duo section faq" id="preguntas"><div><span class="kicker">Preguntas frecuentes</span><h2>Antes de elegir.</h2></div><div>${list.map(([q, a], i) => details(q, e(a), 'faq-' + (i + 1))).join('')}</div></section>
 ${demo && c.features.waitlist ? waitlist() : ''}
 ${
   channels(c).length
     ? `<section class="wrap section" id="contacto"><h2>Conversemos</h2><div class="actions">${channels(
         c,
       )
         .map(
           ([k, v]) =>
             `<a class="link" href="${e(v)}" rel="noreferrer" data-track="contact_click">${e(k)}</a>`,
         )
         .join('')}</div></section>`
     : ''
 }`;
}
