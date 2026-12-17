import { scenarios, canBuy } from './domain.js';
import { demoCustomer, storage } from './services.js';
import { $, all, toast } from './main.js';
import { options } from './flow.js';
import { id } from './summary.js';
// Este módulo solo se importa en el servidor local de desarrollo.
export function settings(c) {
  const session = storage('sessionStorage', () =>
    toast('Ajustes de sesión no disponibles.'),
  );
  let s;
  try {
    s = JSON.parse(session.get('settings'));
  } catch {
    return;
  }
  if (
    !s ||
    !Number.isInteger(s.price) ||
    s.price <= 0 ||
    s.price > 1000000 ||
    !Number.isInteger(s.rate) ||
    s.rate < 0 ||
    s.rate > 100000 ||
    !Object.hasOwn(scenarios, s.scenario)
  )
    return;
  c.product.priceCents = s.price;
  if (c.demo.shipping[0]) c.demo.shipping[0].cents = s.rate;
  c.demo.available = s.available === true;
  c.demo.scenario = s.scenario;
  const value = new Intl.NumberFormat(c.locale, {
    style: 'currency',
    currency: c.currency,
  }).format(s.price / 100);
  all('.price strong,.sticky strong').forEach((el) => (el.textContent = value));
  if (!c.demo.available) {
    all(
      '.buy,.price,[data-act=direct],.sticky,[data-act=cart],.tools .btn',
    ).forEach((el) => el.remove());
    if ($('.availability'))
      $('.availability').textContent = 'Sin inventario simulado';
  }
}
export function panel(c, services) {
  if (!$('#panel')) return;
  const { orders, session, checkout } = services;
  $('#panel').innerHTML = `<h2>Configurar la prueba</h2><form>
 <label>Precio de prueba en USD<input name="price" type="number" step=".01" min=".01" max="10000" required value="${c.product.priceCents / 100}"></label>
 <label>Entrega estándar en USD<input name="rate" type="number" min="0" max="1000" step=".01" required value="${(c.demo.shipping[0]?.cents ?? 0) / 100}"></label>
 <label>Pago<select name="scenario">${options(scenarios, c.demo.scenario)}</select></label>
 <label class="inline"><input name="available" type="checkbox" ${c.demo.available ? 'checked' : ''}>Con inventario</label>
 <button class="btn">Aplicar y ver tienda</button></form>
 <h2>Pedidos sintéticos</h2><button class="btn" id="create">Simular pedido</button><p role="status" id="result"></p>${orders
   .list()
   .map((o) => `<p><a href="seguimiento.html#${o.id}">${o.id}</a></p>`)
   .join('')}<button class="link" data-act="reset">Reiniciar prueba</button>`;
  $('#panel form').onsubmit = (ev) => {
    ev.preventDefault();
    const f = ev.target;
    session.set(
      'settings',
      JSON.stringify({
        price: Math.round(f.price.value * 100),
        rate: Math.round(f.rate.value * 100),
        scenario: f.scenario.value,
        available: f.available.checked,
      }),
    );
    location.href = 'producto.html';
  };
  $('#create').onclick = async (ev) => {
    const b = ev.target;
    b.disabled = true;
    try {
      if (!canBuy(c)) throw Error();
      const r = await checkout.submit(
        id(),
        1,
        demoCustomer,
        $('#panel select').value,
      );
      if (r.error) $('#result').textContent = r.error;
      else location.href = 'seguimiento.html#' + r.id;
    } catch {
      $('#result').textContent =
        'Revisa la disponibilidad y los métodos de entrega.';
    } finally {
      b.disabled = false;
    }
  };
}
