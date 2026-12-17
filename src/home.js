import { escape as e, channels } from '../js/domain.js';
import { icon, img, details } from './components.js';
import { articles, faq } from './content.js';
import { guides, resources, topics, checked } from './guides.js';

function external(key, text) {
  const [label, url] = resources[key];
  return `<a rel="noreferrer" href="${e(url)}">${e(text || label)} <span aria-hidden="true">↗</span></a>`;
}
const libraryLink = `<a class="back" href="index.html#universo">${icon('back')} Todas las guías</a>`;
export function guidePage(g) {
  const [category, pattern] = topics[g.topic];
  const next = guides.find((a) => a.slug === g.related);
  const date = new Intl.DateTimeFormat('es-EC', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(checked));
  return `<article class="guide">
    <div class="guideIntro ${g.topic}"><div class="wrap">
      ${libraryLink}
      <div class="guideTitle"><div><span class="kicker">${e(category)}</span>
        <h1>${e(g.title)}</h1><p>${e(g.answer)}</p></div>
        <img src="assets/${g.topic}.webp" width="370" height="365" alt="">
      </div>
    </div></div>
    <div class="wrap narrow reading">
      ${g.alert ? `<aside class="urgent"><strong>Cuándo actuar de inmediato</strong><p>${e(g.alert)}</p></aside>` : ''}
      <p class="byline">Guía de Yumana · Información general pendiente de revisión clínica. No sustituye una consulta.</p>
      ${g.sections.map(([t, p]) => `<h2>${e(t)}</h2><p>${e(p)}</p>`).join('')}
      <aside class="practice"><img src="assets/${pattern}.webp" alt="" width="100" height="99"><div><strong>Para llevar contigo</strong><p>${e(g.action)}</p></div></aside>
      <h2>Fuentes</h2><p class="byline">Consultadas el <time datetime="${checked}">${date}</time></p>
      <ul class="references">${g.sources.map((k) => `<li>${external(k)}</li>`).join('')}</ul>
      <p class="helpLink"><a href="index.html#ayuda">Dónde buscar atención en Ecuador ${icon('arrow')}</a></p>
      <hr><span class="kicker">Sigue leyendo</span><a class="related" href="${e(next.slug)}.html">${e(next.title)} ${icon('arrow')}</a>
      ${libraryLink}
    </div>
  </article>`;
}
export function article(c, a, n) {
  const next = articles[(n + 1) % articles.length];
  return `<article class="wrap narrow reading"><a class="back" href="index.html#historia">${icon('back')} Sobre Yumana</a>
    <h1>${e(a.title)}</h1><p class="byline">${e(a.category)} · Lectura de Yumana</p>
    ${a.photo === 'story' ? img(c.story, true) : ''}
    ${a.text.map((t) => `<p>${e(t)}</p>`).join('')}
    <hr><a class="link" href="${next.slug}.html">Sigue leyendo · ${e(next.title)} ${icon('arrow')}</a><p>${libraryLink}</p></article>`;
}

function library() {
  return `<section class="wrap library" id="universo" aria-labelledby="questions">
   <div class="between"><h2 id="questions">¿Qué te gustaría saber?</h2>
   <label class="search" hidden>${icon('search')}<input type="search" id="busqueda" maxlength="80" spellcheck="false" autocomplete="off" placeholder="Buscar en las guías" aria-label="Buscar en las guías" aria-controls="guides"></label></div>
   <div class="topics" role="group" aria-label="Filtrar por tema" hidden>
   <button type="button" data-topic="all" aria-pressed="true">Todas</button>
   ${Object.entries(topics)
     .map(
       ([k, [t]]) =>
         `<button type="button" data-topic="${k}" aria-pressed="false">${e(t)}</button>`,
     )
     .join('')}</div>
   <div id="matches" role="status" class="sr"></div>
   <div class="guideList" id="guides">${guides
     .map(
       (
         g,
       ) => `<a href="${g.slug}.html" class="guideCard ${g.topic}" data-group="${g.topic}" data-tags="${e([g.tags, ...g.sections.map(([title]) => title)].join(' '))}">
    <div class="art"><img src="assets/${g.topic}.webp" alt="" width="80" height="79">${icon('arrow')}</div>
    <div><small>${e(topics[g.topic][0])}</small><h3>${e(g.title)}</h3></div></a>`,
     )
     .join('')}</div>
   <div class="noResults" hidden><h3>No encontramos una guía con esos términos.</h3><p>Prueba con «sueño», «ITS» o «placer». Si necesitas orientación personal, <a href="#ayuda">consulta las opciones de atención en Ecuador</a>.</p><button class="link" type="button" data-clear>Ver todas las guías ${icon('arrow')}</button></div>
   <p class="editorNote">Información general con fuentes de consulta. No sustituye la atención de un profesional de salud.</p>
  </section>`;
}

function help() {
  return `<section id="ayuda" class="support"><div class="wrap duo"><div><span class="kicker">Atención en Ecuador</span>
 <h2>¿Buscas una consulta?</h2></div><div>
 <p>Para una consulta sin urgencia en un centro de salud del Ministerio de Salud Pública, llama al <a href="tel:171">171</a>, opción 1. Puedes solicitar medicina general, obstetricia o psicología, entre otros servicios.</p>
 <p>En una emergencia, llama al <a href="tel:911">911</a>. ${external('urgencias', 'Información del ECU 911')}</p>
 <p>${external('citas', 'Ver opciones de cita en el MSP')}</p></div></div></section>`;
}

export function home(c) {
  const read = c.features.articles;
  return `<section class="hero" aria-labelledby="headline">${img(c.story, true, 'scape')}
 <div class="wrap"><div class="heroCopy"><span class="kicker"><img src="assets/lime.png" alt="" width="34" height="15">Salud y bienestar sexual</span>
 <h1 id="headline">Tu cuerpo es <span>un paisaje.</span></h1>
 <p>${read ? 'Guías de salud, intimidad y placer para conocer tu cuerpo sin prejuicios.' : 'Un espacio para hablar de salud, intimidad y placer sin prejuicios.'}</p>
 <a class="btn lime" href="${read ? '#universo' : '#historia'}" data-track="hero_cta_click">${read ? 'Explorar las guías' : 'Conocer Yumana'} ${icon('down')}</a></div></div></section>
 ${read ? library() : ''}
 ${help()}
 <section id="historia" class="story"><div class="wrap duo"><div><span class="kicker">Sobre Yumana</span><h2>El cuidado es placer.</h2>
 <p>Yumana nació en Ecuador. Nos inspira la diversidad de nuestros paisajes y la forma en que cada persona vive su cuerpo. Aquí hay espacio para preguntar, cambiar de opinión y descubrir qué te hace sentir bien.</p></div>
 ${read ? `<div class="notes">${articles.map((a) => `<a href="${a.slug}.html">${e(a.title)} ${icon('arrow')}</a>`).join('')}</div>` : ''}</div></section>
 <section class="feature duo" id="producto">${img(c.hero)}<div><span class="kicker">Producto Yumana</span><h2>${e(c.product.name)}</h2>
 <p>${e(c.product.description)}</p>${c.product.conceptual ? '<p class="small">Envase conceptual · Sin venta al público</p>' : ''}
 <a class="btn" href="producto.html" data-track="select_item">Ver ficha del gel ${icon('arrow')}</a></div></section>
 <section class="wrap duo section faq" id="preguntas"><div><span class="kicker">Preguntas frecuentes</span><h2>¿Te queda alguna duda?</h2></div><div>${(read ? faq : faq.slice(-1)).map(([q, a], i) => details(q, e(a), 'faq-' + (i + 1))).join('')}</div></section>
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
