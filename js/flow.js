import {
  money,
  escape as e,
  provinces,
  steps,
  scenarios,
  shipping,
  quote,
  issues,
  canBuy,
  clean,
} from './domain.js';
import { $, all, page, track } from './main.js';
import { id, item, totals } from './summary.js';
import { demoCustomer } from './services.js';
export function options(items, value) {
  return Object.entries(items)
    .map(
      ([v, t]) =>
        `<option value="${e(v)}" ${value === v ? 'selected' : ''}>${e(t)}</option>`,
    )
    .join('');
}
const link = (a, t) =>
  `<button type="button" class="link" data-go="${a}">${t}</button>`;
const control = (key, t, body) =>
  `<label>${t}${body}<span class="error" id="err-${key}"></span></label>`;
const select = (key, t, items, value, blank = true) =>
  control(
    key,
    t,
    `<select name="${key}" aria-describedby="err-${key}">${blank ? '<option value="">Selecciona</option>' : ''}${options(items, value)}</select>`,
  );
function receipt(c, o) {
  const state = {
    approved: 'Pago confirmado',
    pending: 'Pago pendiente',
    cancelled: 'Cancelado',
    refunded: 'Reembolsado',
  }[o.status];
  const method = c.demo.shipping.find((m) => m.id === o.method);
  const trackable = o.status === 'approved';
  return `<div class="seal" aria-hidden="true">${o.status === 'approved' ? '✓' : o.status === 'pending' ? '…' : '↶'}</div><span class="kicker">Pedido simulado · ${e(o.id)}</span><h1>${state}</h1>
 <p>${o.status === 'pending' ? 'El pedido permanece en espera. ' : ''}Esta es una simulación. No se realizó ningún cobro ni se emitió una factura.</p>
 ${item(c, o.cost)}${totals(c, o.cost)}
 <p>${e(o.payment)}<br>${e(method.name)} · ${e(o.province)} · Entrega simulada</p>
 ${
   page === 'seguimiento'
     ? `<h2>Seguimiento</h2><ol class="timeline">${steps.map((s, i) => `<li ${i === o.stage ? 'aria-current="step"' : ''}>${s} · ${i < o.stage ? 'Completado' : i === o.stage ? 'Estado actual' : trackable ? 'Por hacer' : 'Sin avance'}</li>`).join('')}</ol>
 <div class="actions">${trackable ? (o.stage < steps.length - 1 ? link('ship', 'Simular siguiente etapa') : '') + link('refund', 'Simular reembolso') : o.status === 'pending' ? link('pay', 'Simular aprobación') + link('cancel', 'Cancelar pedido') : ''}</div>`
     : `<a class="btn follow" href="seguimiento.html#${o.id}">Seguir pedido →</a>`
 }
 <div class="actions"><a href="index.html">Volver al inicio</a><button type="button" class="link" data-act="reset">Reiniciar prueba</button></div>`;
}
export function flow({ c, cart, orders, checkout, labelDemo }) {
  const container = $('#flow');
  const q = cart.get(),
    token = id();
  let data = { scenario: c.demo.scenario },
    step = 0,
    processing = false,
    finished = false;
  const names = ['Contacto', 'Entrega', 'Pago', 'Revisión'];
  const notice = `<p class="notice">${labelDemo} Usa solo datos ficticios.</p>`;
  const field = (k, title, type = 'text') =>
    control(
      k,
      title,
      `<input maxlength="100" type="${type}" name="${k}" value="${e(data[k])}" autocomplete="off" aria-describedby="err-${k}">`,
    );
  const methods = () =>
    Object.fromEntries(
      shipping(c, data.province, q).map((m) => [
        m.id,
        m.name + ' · ' + money(m.cents, c) + (m.eta ? ' · ' + m.eta : ''),
      ]),
    );
  const chosen = () =>
    shipping(c, data.province, q).find((m) => m.id === data.method);
  function summary() {
    const a = quote(c, q, chosen()?.cents ?? null);
    return `<h2>Resumen</h2>${item(c, a)}${totals(c, a)}<a href="producto.html#carrito">Editar carrito</a>`;
  }
  function contact() {
    return `<div class="fields">${field('first', 'Nombres')}${field('last', 'Apellidos')}${field('email', 'Correo electrónico', 'email')}${field('phone', 'Teléfono · +593', 'tel')}</div>
 <p class="small">Los datos de contacto permanecen en esta pantalla. <a target="_blank" rel="noopener" href="privacidad.html">Privacidad</a></p>`;
  }
  function delivery() {
    return `<p>País · Ecuador</p><div class="fields">
 ${select('province', 'Provincia', Object.fromEntries(provinces.map((p) => [p, p])), data.province)}
 ${field('city', 'Ciudad o cantón')}${field('address', 'Dirección')}${field('number', 'Número (opcional)')}
 </div><details><summary>Más detalles (opcional)</summary><div class="fields">
 ${field('parish', 'Parroquia')}${field('zip', 'Código postal')}${field('reference', 'Referencia')}${field('notes', 'Instrucciones')}</div></details><div id="method">${shippingSelect()}</div>`;
  }
  function shippingSelect() {
    return data.province && !Object.keys(methods()).length
      ? '<p role="alert">Sin cobertura de prueba. Elige otra provincia.</p>'
      : select('method', 'Entrega y tarifa simuladas', methods(), data.method);
  }
  function payment() {
    return `<p>Elige un resultado para la prueba. Nunca ingreses datos de tarjetas.</p>${select('payment', 'Método de pago', c.demo.paymentMethods, data.payment)}${select('scenario', 'Resultado del simulador', scenarios, data.scenario, false)}`;
  }
  function review() {
    const section = (n, text) =>
      `<div class="between"><b>${names[n]}</b>${link(n, 'Editar ' + names[n].toLowerCase())}</div><p>${e(text)}</p>`;
    return (
      section(0, [data.first, data.last, data.email, data.phone].join(' ')) +
      section(
        1,
        [
          data.address,
          data.number,
          data.parish,
          data.city,
          data.province,
          data.zip,
          data.reference,
          data.notes,
          methods()[data.method],
        ]
          .filter(Boolean)
          .join(' · '),
      ) +
      section(
        2,
        c.demo.paymentMethods[data.payment] + ' · ' + scenarios[data.scenario],
      ) +
      `<p class="small">Revisa los <a href="terminos.html" target="_blank" rel="noopener">términos</a>, <a href="envios.html" target="_blank" rel="noopener">envíos</a> y <a href="devoluciones.html" target="_blank" rel="noopener">devoluciones</a>.</p>`
    );
  }
  function draw(focus = true) {
    if (!q || !canBuy(c) || cart.get() !== q) {
      container.innerHTML = `<h1>Revisa tu carrito</h1><p>Está vacío o cambió desde que empezaste la compra.</p><a class="btn" href="producto.html#carrito">Volver al producto</a>`;
      return;
    }
    container.innerHTML = `<ol class="progress">${[...names, 'Fin'].map((n, i) => `<li ${i === step ? 'aria-current="step"' : ''}>${i + 1} ${n}</li>`).join('')}</ol>
 <div class="checkout"><form id="checkout" novalidate autocomplete="off"><h1 tabindex="-1">${names[step]}</h1>${notice}
 ${step < 2 ? link('fill', 'Usar datos de ejemplo') : ''}
 ${[contact, delivery, payment, review][step]()}
 <p id="errors" class="error" role="alert"></p>
 <div class="actions">${step ? link(step - 1, '← Atrás') : ''}<button class="btn" type="submit">${step === 3 ? 'Confirmar pedido simulado' : 'Continuar →'}</button></div>
 <a class="cancel" href="producto.html#carrito">Cancelar y volver al carrito</a></form><aside>${summary()}</aside></div>`;
    if (focus) {
      $('#flow h1').focus({ preventScroll: true });
      container.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    const form = $('#checkout');
    form.oninput = (ev) => {
      const el = ev.target;
      data[el.name] = el.value;
      if (el.name === 'province') {
        data.method = '';
        $('#method').innerHTML = shippingSelect();
      }
      if (['province', 'method'].includes(el.name))
        $('#flow aside').innerHTML = summary();
    };
    form.onsubmit = submit;
  }
  function navigate(n) {
    if (processing) return;
    step = n;
    history.pushState({ step }, '', location.pathname + '#paso-' + (step + 1));
    draw();
  }
  async function submit(ev) {
    ev.preventDefault();
    if (processing || finished) return;
    if (cart.get() !== q) return draw();
    const form = ev.target;
    for (const [k, v] of new FormData(form)) data[k] = clean(v);
    if (step < 3) {
      const errors = issues(data, step);
      if (step === 1 && !chosen())
        errors.method = 'Selecciona una entrega disponible.';
      all('.fields .error, label .error').forEach(
        (el) => (el.textContent = ''),
      );
      for (const el of form.elements) el.removeAttribute('aria-invalid');
      for (const [k, v] of Object.entries(errors)) {
        const el = form.elements.namedItem(k);
        if (!el) continue;
        el.setAttribute('aria-invalid', 'true');
        $('#err-' + k).textContent = v;
        el.closest('details')?.setAttribute('open', '');
      }
      if (Object.keys(errors).length) {
        track('checkout_error');
        $('#errors').textContent = 'Revisa los campos indicados.';
        form.querySelector('[aria-invalid]')?.focus();
        return;
      }
      if (step === 1) track('add_shipping_info');
      if (step === 2) track('add_payment_info');
      navigate(step + 1);
      return;
    }
    processing = true;
    const submitter = form.querySelector('button[type=submit]');
    submitter.disabled = true;
    submitter.textContent = 'Simulando pago…';
    try {
      const result = await checkout.submit(token, q, data, data.scenario);
      if (result.error) {
        track('payment_failed');
        $('#errors').textContent =
          result.error +
          ' Edita el pago para elegir otro resultado o vuelve a intentarlo.';
        return;
      }
      finished = true;
      if (cart.get() === q) cart.set(0);
      // El evento se registra en la confirmación, donde puede inspeccionarse.
      location.replace('confirmacion.html#' + result.id);
    } catch {
      track('checkout_error');
      $('#errors').textContent =
        'No pudimos terminar la simulación. Revisa los datos e inténtalo otra vez.';
    } finally {
      processing = false;
      submitter.disabled = false;
      submitter.textContent = 'Confirmar pedido simulado';
    }
  }
  function showOrder() {
    const code = location.hash.slice(1).toUpperCase(),
      o = orders.get(code);
    if (o?.status === 'approved' && !o.reported) {
      track('purchase', o);
      orders.save({ ...o, reported: true });
    }
    container.classList.add('narrow');
    const lookup = `<form id="lookup"><label>Código del pedido de prueba<input name="code" maxlength="24" autocomplete="off" required></label><button class="btn">Consultar pedido</button></form>
 <p>${orders.list().length ? 'En esta pestaña' : 'Aún no tienes pedidos simulados en esta pestaña.'}</p>${orders
   .list()
   .map((r) => `<p><a href="seguimiento.html#${r.id}">${r.id}</a></p>`)
   .join('')}`;
    container.innerHTML =
      (o
        ? receipt(c, o)
        : `<h1>${code || page === 'confirmacion' ? 'Pedido no encontrado' : 'Seguimiento'}</h1><p>Usa un código de esta sesión de demostración.</p><a href="producto.html">Ver producto</a>`) +
      (page === 'seguimiento' ? '<hr>' + lookup : '');
    if ($('#lookup'))
      $('#lookup').onsubmit = (ev) => {
        ev.preventDefault();
        const requested = clean(ev.target.code.value).toUpperCase();
        location.hash = /^YUM-DEMO-[A-F0-9]{8}$/.test(requested)
          ? requested
          : 'desconocido';
      };
  }
  container.onclick = (ev) => {
    const action = ev.target.closest('[data-go]')?.dataset.go;
    if (!action || processing) return;
    if (action === 'fill') {
      data =
        step === 0
          ? {
              ...demoCustomer,
              ...data,
              first: demoCustomer.first,
              last: demoCustomer.last,
              email: demoCustomer.email,
              phone: demoCustomer.phone,
              payment: data.payment || '',
              method: data.method || '',
            }
          : {
              ...data,
              province: demoCustomer.province,
              city: demoCustomer.city,
              address: demoCustomer.address,
              number: demoCustomer.number,
              reference: demoCustomer.reference,
              method: 'standard',
            };
      draw(false);
      return;
    }
    if (/^\d$/.test(action)) return navigate(Number(action));
    try {
      const o = orders.advance(location.hash.slice(1), action);
      if (action === 'pay') {
        track('purchase', o);
        orders.save({ ...o, reported: true });
      }
    } catch {
      /* Se ha reiniciado la sesión. */
    }
    showOrder();
  };
  if (page === 'checkout') {
    history.replaceState({ step: 0 }, '', location.pathname);
    draw(false);
    if (q) track('begin_checkout');
    window.addEventListener('popstate', (ev) => {
      if (processing) return;
      step = ev.state?.step ?? 0;
      draw();
    });
    window.addEventListener('pageshow', (ev) => {
      if (ev.persisted) draw(false);
    });
    window.addEventListener('pagehide', () => {
      if (!finished && q) track('checkout_abandon');
    });
  } else {
    window.addEventListener('hashchange', showOrder);
    showOrder();
  }
}
