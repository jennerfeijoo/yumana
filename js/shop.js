import { canBuy, quote, labelDemo } from './domain.js';
import {
  storage,
  cartService,
  orderService,
  checkoutService,
  waitlistService,
  prefix,
} from './services.js';
import { $, all, page, toast, track } from './main.js';
import { flow } from './flow.js';
import { totals, item } from './summary.js';
export function shop(c) {
  const failure = () =>
    toast(
      'Almacenamiento no disponible. La prueba solo dura en esta página. Habilítalo para continuar entre páginas.',
    );
  const local = storage('localStorage', failure),
    session = storage('sessionStorage', failure);
  const cart = cartService(c, local),
    orders = orderService(c, session),
    checkout = checkoutService(c, orders),
    list = waitlistService(c, session);
  const d = $('#cart'),
    max = c.demo.maxQty;
  let count = 1;
  function sync() {
    const q = cart.get();
    all('[data-count]').forEach((node) => {
      node.textContent = q;
      node.parentElement.setAttribute(
        'aria-label',
        'Abrir carrito, ' + q + ' unidades',
      );
    });
    if (!d) return;
    const focused = document.activeElement?.dataset.act;
    const a = q ? quote(c, q) : null;
    $('#basket').innerHTML = q
      ? `${item(c, a)}
 <div class="between"><div class="qty"><button data-act="minus" aria-label="Quitar una unidad" ${q === 1 ? 'disabled' : ''}>−</button><output>${q}</output><button data-act="plus" aria-label="Sumar una unidad" ${q >= max ? 'disabled' : ''}>+</button></div><button class="link" data-act="delete">Eliminar</button></div>
 ${totals(c, a)}<a class="btn wide" href="checkout.html">Continuar con la compra →</a><div class="between"><button class="link" data-act="continue">Seguir explorando</button><button class="link" data-act="empty">Vaciar carrito</button></div>`
      : `<div class="empty"><img src="assets/mark.png" width="72" height="32" alt=""><h3>Tu carrito está vacío.</h3><p>Descubre nuestro gel de higiene íntima.</p><a class="btn" href="producto.html">Ver producto →</a></div>`;
    if (d.open) {
      const next = all('#cart [data-act]').find(
        (n) => n.dataset.act === focused && !n.disabled,
      );
      (next || $('#cart button')).focus();
    }
  }
  function open(text = '') {
    sync();
    $('#cartMessage').textContent = text;
    if (!d.open) d.showModal();
    track('view_cart');
  }
  function reset() {
    if (
      !confirm('¿Borrar carrito, pedidos de esta pestaña y ajustes de prueba?')
    )
      return;
    cart.set(0);
    for (const k of ['orders', 'list', 'settings']) session.remove(k);
    if (page === 'producto') {
      history.replaceState(null, '', 'producto.html#reinicio');
      location.reload();
    } else location.replace('producto.html#reinicio');
  }
  sync();
  window.addEventListener('storage', (ev) => {
    if (ev.key === prefix + 'cart' || ev.key === null) sync();
  });
  window.addEventListener('pageshow', sync);
  if (location.hash === '#carrito' && d) {
    open();
    history.replaceState(null, '', location.pathname);
  }
  if (location.hash === '#reinicio') {
    toast('Demostración reiniciada.');
    history.replaceState(null, '', location.pathname);
  }
  document.addEventListener('click', (ev) => {
    const act = ev.target.closest('button')?.dataset.act;
    if (act === 'reset') return reset();
    if (act === 'unlist') {
      list.reset();
      $('#signup').reset();
      all('#signup input').forEach((el) => el.removeAttribute('aria-invalid'));
      $('#list-result').textContent = 'Prueba reiniciada.';
    }
    if (!canBuy(c) || !d) return;
    const q = cart.get();
    switch (act) {
      case 'cart':
        open();
        break;
      case 'less':
      case 'more':
        count = Math.max(1, Math.min(max, count + (act === 'less' ? -1 : 1)));
        $('#quantity').value = count;
        $('[data-act=less]').disabled = count === 1;
        $('[data-act=more]').disabled = count === max;
        break;
      case 'direct':
      case 'add':
        if (q + count > max) {
          open(
            'El máximo de la prueba es de ' +
              max +
              ' unidades. Ajusta la cantidad.',
          );
          break;
        }
        cart.set(q + count);
        track('add_to_cart');
        if (act === 'direct') location.href = 'checkout.html';
        else open('Gel añadido. ' + cart.get() + ' en el carrito.');
        break;
      case 'plus':
      case 'minus':
        if (q) {
          cart.set(Math.min(max, Math.max(1, q + (act === 'plus' ? 1 : -1))));
          sync();
          track('update_cart');
          $('#cartMessage').textContent =
            'Cantidad actualizada a ' + cart.get();
        }
        break;
      case 'empty':
      case 'delete':
        if (act === 'empty' && !confirm('¿Vaciar el carrito de prueba?'))
          return;
        cart.set(0);
        sync();
        track('remove_from_cart');
        $('#cartMessage').textContent = 'Producto eliminado.';
        break;
      case 'continue':
        d.close();
        break;
    }
  });
  const form = $('#signup');
  if (form)
    form.onsubmit = async (ev) => {
      ev.preventDefault();
      const node = $('#list-result');
      form
        .querySelectorAll('input')
        .forEach((el) => el.removeAttribute('aria-invalid'));
      const submit = form.querySelector('button');
      submit.disabled = true;
      node.textContent = 'Simulando…';
      try {
        node.textContent = await list.subscribe(
          Object.fromEntries(new FormData(form)),
        );
        if (node.textContent.startsWith('Inscripción'))
          track('waitlist_signup');
      } catch (err) {
        node.textContent = err.message;
        const field = err.message.startsWith('Confirma')
          ? form.elements.consent
          : form.elements.email;
        field.setAttribute('aria-invalid', 'true');
        field.focus();
      } finally {
        submit.disabled = false;
      }
    };
  if ($('#flow')) flow({ c, cart, orders, checkout, session, labelDemo });
  if (page === 'panel') return { cart, orders, checkout, session };
}
