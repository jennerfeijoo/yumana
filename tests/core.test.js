import test from 'node:test';
import assert from 'node:assert/strict';
import { site } from '../js/site-config.js';
import {
  money,
  readCart,
  quote,
  shipping,
  validQty,
  validate,
  pending,
  canBuy,
  issues,
  verified,
  channels,
  provinces,
  scenarios,
} from '../js/domain.js';
import {
  analytics,
  cartService,
  checkoutService,
  orderService,
  demoCustomer,
  waitlistService,
  disabled,
  validOrder,
} from '../js/services.js';
import { pages } from '../src/pages.js';
import { guides, resources, topics } from '../src/guides.js';
import { existsSync } from 'node:fs';
const copy = () => structuredClone(site);
const memory = () => {
  const m = new Map();
  return {
    get: (k) => m.get(k),
    set: (k, v) => m.set(k, v),
    remove: (k) => m.delete(k),
  };
};
test('Centavos, moneda y envío pendiente o incluido explícitamente', () => {
  for (const q of [1, 2, 3]) {
    const a = quote(site, q);
    assert.equal(a.subtotal, 3500 * q);
    assert.equal(a.total, a.subtotal);
    assert.equal(a.rate, null);
    assert.equal(quote(site, q, 350).total, a.subtotal + 350);
  }
  assert.match(money(10500, site), /105[,.]00/);
  const c = copy();
  c.commerce.taxBps = 1000;
  c.commerce.discountBps = 2000;
  assert.equal(quote(c, 2, 0).total, 6160);
});
test('Límites estrictos y recuperación del carrito', () => {
  const store = memory(),
    cart = cartService(site, store);
  cart.set(3);
  assert.equal(cartService(site, store).get(), 3);
  assert.deepEqual(Object.keys(JSON.parse(store.get('cart'))), [
    'id',
    'q',
    'v',
    'at',
  ]);
  for (const n of [0, -1, 1.1, '2', NaN, Infinity, 13, null]) {
    assert.ok(!validQty(n, 12));
    assert.throws(() => quote(site, n));
    assert.equal(
      readCart(JSON.stringify({ id: site.product.id, v: 1, q: n }), site),
      0,
    );
  }
  for (const s of ['{', 'null', 'undefined', '{"q":4}', '[]'])
    assert.equal(readCart(s, site), 0);
  cart.set(0);
  assert.equal(cart.get(), 0);
});
test('Tarifas por zona, peso, cantidad, mínimo y exclusiones', () => {
  const c = copy();
  assert.equal(new Set(provinces).size, 24);
  assert.equal(shipping(c, 'Galápagos', 1).length, 1);
  assert.equal(shipping(c, 'Ficticia', 1).length, 0);
  Object.assign(c.demo.shipping[0], {
    zones: { Azuay: 100 },
    perExtra: 25,
    perKg: 80,
    freeFrom: 10000,
  });
  c.product.weightGrams = 600;
  assert.equal(shipping(c, 'Azuay', 2)[0].cents, 285);
  assert.equal(shipping(c, 'Azuay', 3)[0].cents, 0);
});
test('Validación de configuración, recursos y enlaces', () => {
  assert.deepEqual(validate(site), []);
  for (const patch of [
    { mode: 'bad' },
    { product: null },
    { productionOrigin: 'javascript:1' },
    { base: '../' },
    { contact: { ...site.contact, social: { x: 'data:text/html,test' } } },
    { indexable: true },
  ]) {
    assert.ok(validate({ ...site, ...patch }).length);
  }
  assert.ok(validate(site, () => false).length);
  for (const priceCents of [-1, 0, '35', NaN]) {
    const c = copy();
    c.product.priceCents = priceCents;
    assert.ok(validate(c).length);
  }
  assert.deepEqual(channels(site), []);
});
test('Modos, ausencia de datos y bloqueo seguro de ventas', () => {
  for (const mode of ['live', 'institutional', 'prelaunch']) {
    const c = { ...site, mode };
    assert.ok(!canBuy(c));
    assert.ok(pending(c).length);
    const out = pages(c);
    assert.ok(!out['checkout.html']);
    assert.doesNotMatch(
      out['index.html'],
      /Añadir al carrito|Precio de prueba|id="signup"|data-act="cart"/,
    );
  }
  for (const patch of [
    { priceCents: null },
    { enabled: false },
    { availability: 'unavailable' },
    { availability: null },
  ]) {
    const c = copy();
    Object.assign(c.product, patch);
    assert.throws(() => quote(c, 1));
    assert.doesNotMatch(pages(c)['producto.html'], /data-act="add"/);
  }
});
test('Presentación adaptable y metadatos estáticos', () => {
  const c = copy();
  for (const n of [2, 1, 0]) {
    c.product.images = c.product.images.slice(0, n);
    const page = pages(c)['producto.html'];
    assert.equal(page.includes('Foto anterior'), n > 1);
    assert.equal(page.includes('Ampliar imagen'), !!n);
    assert.doesNotMatch(
      page,
      /Offer|Opiniones verificadas|Fabricante|undefined|NaN|object Object/,
    );
  }
  c.mode = 'institutional';
  c.indexable = true;
  c.productionOrigin = 'https://tienda.invalid';
  const files = pages(c);
  assert.match(files['sitemap.xml'], /yumana\/producto.html/);
  assert.match(files['producto.html'], /rel="canonical"/);
});
test('Reseñas verificadas solo con consentimiento y sin puntuación implícita', () => {
  const c = copy(),
    r = {
      name: 'A',
      text: 'Prueba',
      date: '2026-01-01',
      rating: 4,
      verified: true,
      consent: true,
      productId: c.product.id,
    };
  c.reviews = [
    r,
    { ...r, consent: false },
    { ...r, verified: false },
    { ...r, rating: null },
  ];
  assert.deepEqual(verified(c), [r]);
});
test('Formularios, correo, provincia y opcionales', () => {
  for (const step of [0, 1, 2])
    assert.deepEqual(issues(demoCustomer, step), {});
  assert.ok(issues({}, 0).first);
  assert.ok(issues({ email: 'mal' }, 0).email);
  assert.ok(issues({ zip: '4' }, 1).zip);
  assert.ok(issues({}, 'list').consent);
});
test('Espera, duplicados y reinicio sin almacenar el correo', async () => {
  const mem = memory(),
    s = waitlistService(site, mem),
    data = { ...demoCustomer, consent: true };
  await assert.rejects(s.subscribe({ ...data, consent: false }));
  await assert.rejects(s.subscribe({ ...data, email: 'alguien@real.ec' }));
  assert.match(await s.subscribe(data), /simulada/);
  assert.equal(mem.get('list'), '1');
  assert.match(await s.subscribe(data), /Ya simulaste/);
  s.reset();
  assert.equal(mem.get('list'), undefined);
});
test('Pago, errores, pedido idempotente y privacidad', async () => {
  for (const state of Object.keys(scenarios)) {
    const orders = orderService(site, memory());
    let calls = 0;
    const checkout = checkoutService(site, orders, async (s) => {
      calls++;
      return s;
    });
    const send = () =>
      checkout.submit('YUM-DEMO-00000001', 1, demoCustomer, state);
    const [a, b] = await Promise.all([send(), send()]);
    assert.deepEqual(a, b);
    assert.equal(calls, 1);
    if (['approved', 'pending'].includes(state)) {
      assert.equal(a.status, state);
      assert.ok(validOrder(a, site));
      assert.deepEqual(await send(), a);
      assert.equal(orders.list().length, 1);
      assert.doesNotMatch(JSON.stringify(a), /luz|Calle|phone|email/);
      if (state === 'pending') {
        assert.throws(() => orders.advance(a.id, 'ship'));
        orders.advance(a.id, 'pay');
      }
      assert.equal(orders.advance(a.id, 'ship').stage, 1);
      assert.equal(orders.advance(a.id, 'refund').status, 'refunded');
    } else {
      assert.ok(a.error);
      assert.deepEqual(orders.list(), []);
    }
  }
});
test('Respuestas inválidas, caída del proveedor y bloqueo live', async () => {
  const orders = orderService(site, memory());
  for (const impl of [disabled, async () => ({ ok: true })])
    await assert.rejects(
      checkoutService(site, orders, impl).submit(
        'YUM-DEMO-00000002',
        1,
        demoCustomer,
        'approved',
      ),
    );
  await assert.rejects(
    checkoutService({ ...site, mode: 'live' }, orders).submit(
      'YUM-DEMO-00000002',
      1,
      demoCustomer,
      'approved',
    ),
  );
  assert.equal(orders.list().length, 0);
});
test('Analítica sintética sin PII ni compra duplicada', () => {
  const a = analytics(site),
    o = {
      id: 'a',
      status: 'approved',
      cost: quote(site, 2),
      email: demoCustomer.email,
    };
  a.track('purchase', o);
  a.track('purchase', o);
  a.track('unknown', o);
  assert.deepEqual(a.log, [
    { event: 'purchase', simulated: true, units: 2, valueCents: 7000 },
  ]);
});

test('Guías con fuentes, imágenes y relaciones válidas. Sin ficha comercial en los metadatos', () => {
  const out = pages(site);
  assert.equal(guides.length, 8);
  assert.equal(new Set(guides.map((g) => g.slug)).size, 8);
  for (const g of guides) {
    const page = out[g.slug + '.html'];
    assert.match(page, /"@type":"Article"/);
    assert.doesNotMatch(
      page,
      /"@type":"Product"|data-act="add"|social.jpg|data-act="cart"/,
    );
    assert.ok(g.sources.length);
    for (const s of g.sources) {
      assert.ok(resources[s][1].startsWith('https://'));
      assert.ok(page.includes(resources[s][1]));
    }
    assert.ok(g.related !== g.slug && out[g.related + '.html']);
    for (const k of [g.topic, topics[g.topic][1]])
      assert.ok(existsSync('assets/' + k + '.webp'));
  }
  assert.ok(existsSync('assets/trazo.webp'));
  assert.ok(!out['index.html'].includes('data-act="add"'));
  assert.ok(
    out['index.html'].indexOf('id="universo"') <
      out['index.html'].indexOf('id="producto"'),
  );
});
test('Las anclas internas existen incluso al cambiar de modo o desactivar las lecturas', () => {
  for (const mode of ['demo', 'institutional', 'prelaunch', 'live']) {
    for (const articles of [true, false]) {
      const out = pages({
        ...site,
        mode,
        features: { ...site.features, articles },
      });
      for (const [file, body] of Object.entries(out)) {
        for (const [, url, hash] of body.matchAll(
          /href="([a-z0-9.-]*)#([a-z0-9-]+)"/g,
        )) {
          assert.ok(
            out[url || file]?.includes('id="' + hash + '"'),
            file + ' -> ' + url + '#' + hash,
          );
        }
      }
    }
  }
});

test('La edición de Pages excluye la tienda, sus textos y caracteres corruptos', () => {
  const out = pages({
    ...site,
    mode: 'institutional',
    productionOrigin: site.pagesOrigin,
  });
  for (const [name, body] of Object.entries(out)) {
    assert.doesNotMatch(
      name,
      /^(checkout|seguimiento|confirmacion|envios|devoluciones|panel)\.html$/,
    );
    assert.doesNotMatch(
      body,
      /<form\b|data-act="(?:add|cart|direct)"|Precio de prueba|simulador|pedido ficticio|\uFFFD/i,
    );
    if (name.endsWith('.html')) assert.match(body, /noindex,nofollow/);
  }
  assert.match(out['pruebas-its.html'], /salud.gob.ec/);
});
