import { analytics } from './services.js';
export const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
export const page = document.body.dataset.page;
let timer, events;
export function toast(text) {
  const node = $('#toast');
  node.textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => (node.textContent = ''), 4600);
}
export const track = (name, o) => events.track(name, o);
function swipe(el, move) {
  let x, y;
  el.addEventListener(
    'touchstart',
    (ev) => {
      x = ev.touches[0].clientX;
      y = ev.touches[0].clientY;
    },
    { passive: true },
  );
  el.addEventListener(
    'touchend',
    (ev) => {
      const t = ev.changedTouches[0],
        dx = t.clientX - x;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(t.clientY - y))
        move(dx < 0 ? 1 : -1);
    },
    { passive: true },
  );
}
export function init(c) {
  events = analytics(c);
  if (c.mode === 'demo') window.yumanaEvents = events.log;
  track('page_view');
  function fallback(el) {
    el.hidden = true;
    const box = el.closest('picture') || el.parentElement;
    if (box.querySelector('.missing')) return;
    const note = document.createElement('span');
    note.className = 'missing';
    note.textContent = el.closest('.brand')
      ? c.brand
      : el.alt
        ? 'Imagen no disponible'
        : '';
    box.append(note);
  }
  document.addEventListener(
    'error',
    (ev) => {
      if (ev.target instanceof HTMLImageElement) fallback(ev.target);
    },
    true,
  );
  all('img')
    .filter((i) => i.complete && !i.naturalWidth)
    .forEach(fallback);
  const menu = $('#menu'),
    trigger = $('[data-act=menu]');
  trigger.setAttribute('aria-controls', 'menu');
  trigger.setAttribute('aria-expanded', 'false');
  menu.onclose = () => trigger.setAttribute('aria-expanded', 'false');
  menu.onclick = (ev) => {
    if (ev.target.closest('a')) menu.close();
  };
  matchMedia('(min-width: 1001px)').onchange = (ev) => {
    if (ev.matches) menu.close();
  };
  all('dialog').forEach((d) =>
    d.addEventListener('click', (ev) => {
      if (ev.target !== d) return;
      const b = d.getBoundingClientRect();
      if (
        ev.clientX < b.left ||
        ev.clientX > b.right ||
        ev.clientY < b.top ||
        ev.clientY > b.bottom
      )
        d.close();
    }),
  );
  initLibrary();
  let photo = 0;
  const zoom = $('#zoom'),
    pics = c.product.images;
  function change(n) {
    if (!zoom || pics.length < 2) return;
    photo = (n + pics.length) % pics.length;
    const pic = pics[photo];
    for (const el of all('.stage img, #zoom img')) {
      el.closest('picture').querySelector('.missing')?.remove();
      el.hidden = false;
      el.removeAttribute('srcset');
      el.src = 'assets/' + pic.src;
      el.alt = pic.alt;
    }
    $('.pos').textContent = photo + 1 + ' / ' + pics.length;
    all('[data-index]').forEach((el, k) =>
      el.setAttribute('aria-pressed', String(k === photo)),
    );
    track('view_product_gallery');
  }
  if (zoom)
    for (const el of [zoom, $('.stage')]) {
      swipe(el, (d) => change(photo + d));
      el.onkeydown = (ev) => {
        if (['ArrowLeft', 'ArrowRight'].includes(ev.key))
          change(photo + (ev.key === 'ArrowRight' ? 1 : -1));
      };
    }
  document.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button,a');
    if (!b) return;
    if (b.dataset.track) track(b.dataset.track);
    if (b.dataset.index != null) change(Number(b.dataset.index));
    switch (b.dataset.act) {
      case 'menu':
        menu.showModal();
        trigger.setAttribute('aria-expanded', 'true');
        break;
      case 'close':
        b.closest('dialog').close();
        break;
      case 'zoom':
        zoom.showModal();
        track('view_product_gallery');
        break;
      case 'prev':
        change(photo - 1);
        break;
      case 'next':
        change(photo + 1);
        break;
      case 'share':
        track('share_product');
        try {
          if (navigator.share)
            await navigator.share({
              title: document.title,
              url: location.href,
            });
          else {
            await navigator.clipboard.writeText(location.href);
            toast('Enlace copiado.');
          }
        } catch (err) {
          if (err.name !== 'AbortError')
            toast('Copia la dirección de esta página desde el navegador.');
        }
    }
  });
  all('details').forEach(
    (el) =>
      (el.ontoggle = () => {
        if (el.open)
          track(
            { ingredientes: 'view_ingredients', uso: 'view_usage' }[el.id] ||
              'faq_open',
          );
      }),
  );
  function anchor() {
    const el = document.getElementById(location.hash.slice(1));
    if (el?.tagName === 'DETAILS') el.open = true;
  }
  anchor();
  window.addEventListener('hashchange', anchor);
  if (page === 'producto' && $('#producto'))
    new IntersectionObserver(([entry], obs) => {
      if (entry.isIntersecting) {
        track('view_item');
        obs.disconnect();
      }
    }).observe($('#producto'));
  const bar = $('.sticky');
  if (bar) {
    const update = () => {
      if (!bar.isConnected) return;
      const r = $('.buy').getBoundingClientRect();
      bar.hidden =
        innerWidth > 700 ||
        scrollY < 40 ||
        (r.top < innerHeight && r.bottom > 0) ||
        $('dialog[open]') ||
        $('footer').getBoundingClientRect().top < innerHeight ||
        window.visualViewport?.height < innerHeight * 0.75;
    };
    update();
    for (const name of ['resize', 'scroll'])
      window.addEventListener(name, update, { passive: true });
  }
}

// El filtro opera sobre texto ya presente en el documento. No serializar la consulta.
function initLibrary() {
  const input = $('#busqueda');
  if (!input) return;
  const normalize = (s) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  const cards = all('[data-group]').map((node) => [
    node,
    normalize(
      [
        node.querySelector('small').textContent,
        node.querySelector('h3').textContent,
        node.dataset.tags,
      ].join(' '),
    ).split(' '),
  ]);
  const buttons = all('[data-topic]');
  $('.search').hidden = $('.topics').hidden = false;
  let topic = 'all';
  // Ignorar palabras funcionales, sin descartar los términos que distinguen temas de salud.
  const ignored = new Set(
    'a al como cual cuando con de del donde el en la las los me mi mucho para por que se un una y'.split(
      ' ',
    ),
  );
  function update() {
    const words = normalize(input.value)
      .split(' ')
      .filter((w) => w && !ignored.has(w));
    let count = 0;
    for (const [node, terms] of cards) {
      node.hidden =
        (topic !== 'all' && node.dataset.group !== topic) ||
        !words.every((w) =>
          terms.some((term) =>
            w.length <= 4 ? term === w : term.startsWith(w),
          ),
        );
      if (!node.hidden) count++;
    }
    for (const b of buttons)
      b.setAttribute('aria-pressed', String(b.dataset.topic === topic));
    $('#matches').textContent =
      count === 1 ? '1 guía encontrada' : count + ' guías encontradas';
    $('.noResults').hidden = count !== 0;
  }
  input.addEventListener('input', update);
  buttons.forEach(
    (b) =>
      (b.onclick = () => {
        topic = b.dataset.topic;
        update();
      }),
  );
  $('[data-clear]').onclick = () => {
    input.value = '';
    topic = 'all';
    update();
    input.focus();
  };
  window.addEventListener('pageshow', update);
}
