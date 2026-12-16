import {
  canBuy,
  readCart,
  quote,
  shipping,
  steps,
  scenarios,
  validQty,
  provinces,
  cents,
  positive,
  issues,
} from './domain.js';
export const pause = (ms = 350) =>
  new Promise((resolve) => setTimeout(resolve, ms));
export const failed = {
  declined: 'El pago simulado fue rechazado.',
  cancelled: 'Cancelaste el pago simulado.',
  offline: 'Simulamos una interrupción de la conexión.',
  timeout: 'Se agotó el tiempo de espera simulado.',
};
export const demoCustomer = {
  first: 'Luz',
  last: 'Ejemplo',
  email: 'luz@example.invalid',
  phone: '0000000000',
  province: 'Pichincha',
  city: 'Quito',
  address: 'Calle de prueba',
  number: 'S/N',
  reference: 'Casa de demostración',
  method: 'standard',
  payment: '0',
};
export const prefix = 'ym-demo-v1-';
export function storage(type, onError) {
  const local = new Map();
  let memory = false;
  function access(fn, fallback) {
    if (!memory)
      try {
        return fn(globalThis[type]);
      } catch {
        memory = true;
        onError();
      }
    return fallback();
  }
  return {
    get: (key) =>
      access(
        (s) => s.getItem(prefix + key),
        () => local.get(key),
      ),
    set(key, value) {
      local.set(key, value);
      access(
        (s) => s.setItem(prefix + key, value),
        () => {},
      );
    },
    remove(key) {
      local.delete(key);
      access(
        (s) => s.removeItem(prefix + key),
        () => {},
      );
    },
  };
}
export function cartService(c, store) {
  return {
    get: () => readCart(store.get('cart'), c),
    set(q) {
      if (q === 0) {
        store.remove('cart');
        return;
      }
      if (!canBuy(c) || !validQty(q, c.demo.maxQty))
        throw Error('Cantidad no disponible');
      store.set(
        'cart',
        JSON.stringify({ id: c.product.id, q, v: 1, at: Date.now() }),
      );
    },
  };
}
export function validOrder(o, c) {
  if (
    !o ||
    typeof o.id !== 'string' ||
    !/^YUM-DEMO-[A-F0-9]{8}$/.test(o.id) ||
    !['approved', 'pending', 'refunded', 'cancelled'].includes(o.status) ||
    !Number.isInteger(o.stage) ||
    !steps[o.stage] ||
    !provinces.includes(o.province) ||
    !c.demo.paymentMethods.includes(o.payment) ||
    !c.demo.shipping.some((m) => m.id === o.method)
  )
    return false;
  const a = o.cost;
  return (
    !!a &&
    validQty(a.q, c.demo.maxQty) &&
    positive(a.unit) &&
    a.subtotal === a.unit * a.q &&
    [a.tax, a.discount, a.rate].every(cents) &&
    a.total === a.subtotal + a.tax + a.rate - a.discount
  );
}
export function orderService(c, store) {
  function list() {
    try {
      const data = JSON.parse(store.get('orders'));
      return Array.isArray(data) ? data.filter((o) => validOrder(o, c)) : [];
    } catch {
      return [];
    }
  }
  function save(o) {
    if (c.mode !== 'demo' || !validOrder(o, c)) throw Error('Pedido no válido');
    store.set(
      'orders',
      JSON.stringify([o, ...list().filter((v) => v.id !== o.id)].slice(0, 30)),
    );
    return o;
  }
  return {
    list,
    get: (id) => list().find((o) => o.id === id),
    save,
    advance(id, event) {
      const o = list().find((v) => v.id === id);
      if (!o) throw Error('Pedido no encontrado');
      if (o.status === 'pending' && event === 'cancel') o.status = 'cancelled';
      else if (o.status === 'pending' && event === 'pay') o.status = 'approved';
      else if (o.status === 'approved' && event === 'refund')
        o.status = 'refunded';
      else if (
        o.status === 'approved' &&
        event === 'ship' &&
        o.stage < steps.length - 1
      )
        o.stage++;
      else throw Error('Transición inválida');
      return save(o);
    },
  };
}
export async function simulatePayment(scenario) {
  if (!Object.hasOwn(scenarios, scenario))
    throw Error('Escenario no disponible');
  await pause(scenario === 'timeout' ? 1250 : 450);
  return scenario;
}
export async function disabled() {
  throw Error('Servicio no conectado. La compra está desactivada.');
}
export function checkoutService(c, orders, pay = simulatePayment) {
  const active = new Map();
  async function execute(id, q, data, scenario) {
    if (!canBuy(c)) return disabled();
    const method = shipping(c, data.province, q).find(
      (m) => m.id === data.method,
    );
    const payment = c.demo.paymentMethods[data.payment];
    if (
      !method ||
      typeof payment !== 'string' ||
      [0, 1, 2].some((s) => Object.keys(issues(data, s)).length)
    )
      throw Error('Revisa la entrega y los datos de prueba.');
    const cost = quote(c, q, method.cents);
    const status = await pay(scenario);
    if (Object.hasOwn(failed, status)) return { error: failed[status] };
    if (!['approved', 'pending'].includes(status))
      throw Error('Respuesta inválida');
    // Únicamente se conserva la provincia del catálogo, sin datos de los campos libres.
    return orders.save({
      id,
      cost,
      province: data.province,
      payment,
      method: method.id,
      status,
      stage: 0,
    });
  }
  return {
    submit(id, q, data, scenario) {
      if (c.mode !== 'demo') return disabled();
      const prior = orders.get(id);
      if (prior) return Promise.resolve(prior);
      if (!active.has(id))
        active.set(
          id,
          execute(id, q, data, scenario).finally(() => active.delete(id)),
        );
      return active.get(id);
    },
  };
}
export function waitlistService(c, store) {
  return {
    async subscribe(data) {
      if (c.mode !== 'demo' || !c.features.waitlist) return disabled();
      const errors = issues(data, 'list');
      if (errors.email || !/^\w+@example\.invalid$/.test(data.email))
        throw Error('Usa el correo de prueba luz@example.invalid.');
      if (errors.consent) throw Error(errors.consent);
      await pause();
      if (store.get('list'))
        return 'Ya simulaste esta inscripción. Puedes reiniciar la prueba.';
      store.set('list', '1');
      return 'Inscripción simulada. No guardamos tu correo ni enviamos mensajes.';
    },
    reset: () => store.remove('list'),
  };
}
export function analytics(c) {
  const log = [];
  const purchased = new Set();
  const events =
    'page_view view_item select_item hero_cta_click view_product_gallery view_ingredients view_usage faq_open contact_click add_to_cart remove_from_cart view_cart update_cart begin_checkout add_shipping_info add_payment_info checkout_error checkout_abandon purchase payment_failed waitlist_signup share_product'.split(
      ' ',
    );
  return {
    log,
    track(event, o) {
      if (c.mode !== 'demo' || !c.features.analytics || !events.includes(event))
        return;
      const item = { event, simulated: true };
      if (event === 'purchase') {
        if (o?.status !== 'approved' || purchased.has(o.id)) return;
        purchased.add(o.id);
        item.units = o.cost.q;
        item.valueCents = o.cost.total;
      }
      log.push(item);
      if (log.length > 300) log.shift();
    },
  };
}
