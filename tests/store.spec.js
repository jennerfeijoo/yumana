import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const outside = new WeakMap();
test.beforeEach(async ({ page }) => {
  const failures = [];
  outside.set(page, failures);
  page.on('pageerror', (err) => failures.push(err.message));
  page.on('request', (req) => {
    if (
      !req.url().startsWith('http://127.0.0.1:4189/') ||
      req.method() !== 'GET'
    )
      failures.push(req.url());
  });
});
test.afterEach(async ({ page }) => expect(outside.get(page)).toEqual([]));
async function shot(p, n, sel) {
  if (!process.env.CAPTURES) return;
  const dir = resolve(process.env.CAPTURES);
  mkdirSync(dir, { recursive: true });
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images]
        .filter(
          (el) =>
            el.getClientRects().length &&
            el.getBoundingClientRect().top < innerHeight,
        )
        .map((el) => el.decode().catch(() => {})),
    );
  });
  await (sel ? p.locator(sel) : p).screenshot({
    path: dir + '/' + n + '.png',
    animations: 'disabled',
  });
}
const action = (p, a) =>
  p
    .locator('[data-act="' + a + '"]:visible')
    .first()
    .click();
const submit = (p) => p.locator('#checkout button[type=submit]').click();
const fill = (p) => p.locator('[data-go=fill]').click();
const pay = async (p, val) => {
  await p.selectOption('[name=payment]', '0');
  await p.selectOption('[name=scenario]', val);
  await submit(p);
};
async function start(p) {
  await p.goto('producto.html');
  await action(p, 'direct');
  await p.locator('#checkout').waitFor();
}
async function review(p, s) {
  await start(p);
  await fill(p);
  await submit(p);
  await p.selectOption('[name=method]', 'standard');
  await submit(p);
  await pay(p, s);
}
async function axe(p) {
  if (!(await p.evaluate(() => !!window.axe))) {
    const { readFileSync } = await import('node:fs');
    await p.evaluate(readFileSync('node_modules/axe-core/axe.min.js', 'utf8'));
  }
  const violations = await p.evaluate(async () =>
    (
      await window.axe.run({
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
        },
      })
    ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  );
  expect.soft(violations).toEqual([]);
}
test('Portada, navegación, artículos, legales, fragmentos y error 404', async ({
  page: p,
}) => {
  await p.goto('./');
  await shot(p, '01-inicio');
  await shot(p, '02-hero', '.hero');
  await p.locator('.hero a').click();
  await expect(p).toHaveURL(/#universo/);
  await expect(p.locator('.guideCard')).toHaveCount(8);
  await shot(p, '03-presentacion', '#producto');
  await p.locator('#faq-1 summary').click();
  await expect(p.locator('#faq-1 p')).toBeVisible();
  await shot(p, '04-preguntas', '#preguntas');
  await shot(p, '05-pie', 'footer');
  const seen = new Set(),
    queue = ['index.html'];
  while (queue.length) {
    const path = queue.shift();
    if (seen.has(path)) continue;
    seen.add(path);
    const res = await p.goto(path);
    expect(res.status()).toBe(200);
    await expect(p.locator('meta[name=robots]')).toHaveAttribute(
      'content',
      /noindex/,
    );
    await expect(p.locator('body')).not.toContainText(
      /undefined|null|NaN|\[object Object\]/,
    );
    if (path === 'terminos.html') await shot(p, '06-terminos');
    for (const href of await p
      .locator('a')
      .evaluateAll((as) => as.map((a) => a.getAttribute('href')))) {
      expect(href).toBeTruthy();
      expect(href).not.toBe('#');
      if (href.startsWith('https://') || href.startsWith('tel:')) continue;
      const [file, fragment] = href.split('#');
      if (file && !seen.has(file) && file.endsWith('.html')) queue.push(file);
      if (fragment && (!file || file === path))
        expect(await p.locator('#' + fragment).count()).toBe(1);
    }
  }
  for (const v of [
    'index',
    'producto',
    'privacidad',
    'terminos',
    'envios',
    'devoluciones',
    'seguimiento',
    'etiqueta',
    'pausa',
    'paisaje',
    'higiene-intima',
    'consentimiento',
    'pruebas-its',
    'dormir-mejor',
    'dolor-menstrual',
    'hablar-de-placer',
    'preservativo',
    'estres',
  ])
    expect(seen.has(v + '.html')).toBeTruthy();
  expect((await p.goto('perdido/ruta')).status()).toBe(404);
  await shot(p, '07-error');
  await p.locator('main a').click();
  await expect(p).toHaveURL(/yumana\/index.html/);
});
test('Menú, teclado, Escape y foco', async ({ page: p }) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto('./');
  await shot(p, '08-movil');
  await p.keyboard.press('Tab');
  await expect(p.locator('.skip')).toBeFocused();
  await action(p, 'menu');
  await shot(p, '09-menu');
  await p.keyboard.press('Escape');
  await expect(p.locator('[data-act=menu]')).toBeFocused();
  await action(p, 'menu');
  await p.locator('#menu a[href$="#historia"]').click();
  await expect(p.locator('#menu')).not.toBeVisible();
  await expect(p).toHaveURL(/#historia/);
  await p.goBack();
  await p.goForward();
  await expect(p).toHaveURL(/#historia/);
});
test('Galería, zoom, miniaturas y teclas', async ({ page: p }) => {
  await p.goto('producto.html');
  await shot(p, '10-producto');
  await action(p, 'next');
  await expect(p.locator('.pos')).toContainText('2 / 2');
  await action(p, 'zoom');
  await shot(p, '11-galeria');
  await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('Escape');
  await expect(p.locator('.pos')).toContainText('1 / 2');
  await expect(p.locator('[data-act=zoom]')).toBeFocused();
  await p.locator('[data-index="1"]').click();
  await expect(p.locator('.stage img')).toHaveAttribute('src', /rio/);
});
test('Carrito persistente en páginas, actualización y vaciado', async ({
  page: p,
}) => {
  await p.goto('./');
  await p.locator('#producto a').click();
  await expect(p).toHaveURL(/producto.html/);
  await action(p, 'add');
  await action(p, 'plus');
  await action(p, 'plus');
  await expect(p.locator('#basket')).toContainText('105,00');
  await shot(p, '12-carrito');
  await p.reload();
  await expect(p.locator('[data-count]')).toHaveText('3');
  await p.goto('terminos.html');
  await action(p, 'cart');
  await action(p, 'minus');
  await expect(p.locator('#basket')).toContainText('70,00');
  p.once('dialog', (d) => d.accept());
  await action(p, 'empty');
  await expect(p.locator('.empty')).toBeVisible();
  await shot(p, '13-vacio');
  await p.keyboard.press('Escape');
  await expect(p.locator('[data-act=cart]')).toBeFocused();
});
test('Validación, atrás, revisión, doble clic, aprobación y seguimiento', async ({
  page: p,
}) => {
  await start(p);
  await shot(p, '14-checkout');
  await submit(p);
  await expect(p.locator('[aria-invalid=true]')).toHaveCount(4);
  await shot(p, '15-validacion');
  await fill(p);
  await submit(p);
  await expect(p.locator('[name=province] option')).toHaveCount(25);
  await p.selectOption('[name=method]', 'express');
  await shot(p, '16-entrega');
  await submit(p);
  await p.goBack();
  await expect(p.locator('[name=method]')).toHaveValue('express');
  await p.goForward();
  await pay(p, 'approved');
  await shot(p, '17-revision');
  await expect(p.locator('aside')).toContainText('41,50');
  await p.locator('button[type=submit]').dblclick();
  await expect(p.locator('h1')).toContainText('Pago confirmado');
  await expect(p.locator('#flow')).toContainText('41,50');
  await expect(p.locator('[data-count]')).toHaveText('0');
  expect(
    await p.evaluate(() =>
      window.yumanaEvents.filter((e) => e.event === 'purchase'),
    ),
  ).toHaveLength(1);
  await p.reload();
  expect(
    await p.evaluate(() =>
      window.yumanaEvents.filter((e) => e.event === 'purchase'),
    ),
  ).toHaveLength(0);
  const buffer = await p.evaluate(() =>
    JSON.stringify([localStorage, sessionStorage]),
  );
  expect(buffer).not.toMatch(/luz|Calle|email|phone/i);
  expect(JSON.parse(JSON.parse(buffer)[1]['ym-demo-v1-orders'])).toHaveLength(
    1,
  );
  await shot(p, '18-confirmacion');
  await p.locator('main a.btn').click();
  const code = p.url().split('#')[1];
  await p.locator('[data-go=ship]').click();
  await shot(p, '19-seguimiento');
  await expect(p.locator('.timeline [aria-current]')).toContainText(
    'Preparando',
  );
  await p.fill('[name=code]', 'XXX');
  await p.locator('#lookup button').click();
  await expect(p.locator('h1')).toHaveText('Pedido no encontrado');
  await p.fill('[name=code]', code);
  await p.locator('#lookup button').click();
  await expect(p.locator('h1')).toContainText('Pago confirmado');
  await p.locator('[data-go=refund]').click();
  await expect(p.locator('h1')).toContainText('Reembolsado');
});
test('Recuperar rechazo, cancelación, conexión y espera, resolver pendiente', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 375, height: 812 });
  await review(p, 'declined');
  for (const [s, msg] of Object.entries({
    declined: 'rechazado',
    cancelled: 'Cancelaste',
    offline: 'interrupción',
    timeout: 'agotó',
  })) {
    if (s !== 'declined') await pay(p, s);
    await submit(p);
    await expect(p.locator('#errors')).toContainText(msg);
    await p.getByRole('button', { name: 'Editar pago' }).click();
  }
  await pay(p, 'pending');
  await submit(p);
  await expect(p.locator('h1')).toHaveText('Pago pendiente');
  await p.locator('main a.btn').click();
  await p.locator('[data-go=pay]').click();
  await expect(p.locator('h1')).toHaveText('Pago confirmado');
});
test('Cancelar y volver al carrito, almacenamiento roto, imagen no disponible', async ({
  page: p,
}) => {
  await start(p);
  await p.locator('.cancel').click();
  await expect(p.locator('#cart')).toBeVisible();
  await p.evaluate(() => localStorage.setItem('ym-demo-v1-cart', 'bad'));
  await p.route('**/assets/agua*.webp', (r) => r.abort());
  await p.goto('producto.html');
  await expect(p.locator('[data-count]')).toHaveText('0');
  await expect(p.locator('.stage .missing')).toBeVisible();
  await action(p, 'next');
  await expect(p.locator('.stage img')).toBeVisible();
});
test('Espera ficticia y consentimiento, sin transmisión', async ({
  page: p,
}) => {
  await p.goto('producto.html#novedades');
  const btn = p.locator('#signup button').first();
  await btn.click();
  await expect(p.locator('#list-result')).toContainText('Confirma');
  await p.check('[name=consent]');
  await btn.click();
  await expect(p.locator('#list-result')).toContainText('Inscripción simulada');
  await btn.click();
  await expect(p.locator('#list-result')).toContainText('Ya simulaste');
  await action(p, 'unlist');
  await expect(p.locator('[name=consent]')).not.toBeChecked();
  expect(
    await p.evaluate(() =>
      window.yumanaEvents.some((v) => v.event === 'waitlist_signup'),
    ),
  ).toBe(true);
});
test('Modos aislados y panel local', async ({ page: p }) => {
  for (const mode of ['institutional', 'prelaunch', 'live']) {
    await p.goto(mode + '/?mode=demo');
    await expect(
      p.locator('[data-act=cart],.price,#signup,[data-act=add]'),
    ).toHaveCount(0);
    expect((await p.request.get(mode + '/checkout.html')).status()).toBe(404);
  }
  await p.goto('panel.html');
  await p.fill('[name=price]', '22.5');
  await p.locator('#panel form button').click();
  await expect(p.locator('.price')).toContainText('22,50');
  await p.goto('panel.html');
  await p.locator('#create').click();
  await expect(p.locator('h1')).toHaveText('Pago confirmado');
  await p.goto('panel.html');
  await p.uncheck('[name=available]');
  await p.locator('#panel form button').click();
  await expect(p.locator('.availability')).toContainText('Sin inventario');
});
test('Reflujo y controles en 14 anchos y horizontal', async ({ page: p }) => {
  for (const path of [
    './',
    'producto.html',
    'checkout.html',
    'pruebas-its.html',
    'consentimiento.html',
  ]) {
    await p.goto(path);
    for (const width of [
      320, 360, 375, 390, 412, 430, 768, 820, 1024, 1280, 1366, 1440, 1536,
      1920, 844,
    ]) {
      await p.setViewportSize({ width, height: width === 844 ? 390 : 850 });
      await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images]
            .filter(
              (el) =>
                el.getClientRects().length &&
                el.getBoundingClientRect().top < innerHeight,
            )
            .map((el) => el.decode().catch(() => {})),
        );
      });
      expect(
        await p.evaluate(() => document.documentElement.scrollWidth),
        path + ' ' + width,
      ).toBeLessThanOrEqual(width);
      if (path === 'producto.html' && width === 320) {
        await action(p, 'add');
        expect(
          await p
            .locator('#cart')
            .evaluate((d) => d.scrollWidth <= d.clientWidth),
        ).toBe(true);
        await p.keyboard.press('Escape');
      }
    }
  }
});
test('axe WCAG en portada, producto, carrito y checkout', async ({
  page: p,
}) => {
  await p.goto('./');
  await axe(p);
  await p.goto('producto.html');
  await axe(p);
  await action(p, 'add');
  await axe(p);
  await p.locator('#basket a.btn').click();
  await axe(p);
  await submit(p);
  await axe(p);
});

test('Gestos táctiles, modo sin JS y movimiento reducido', async ({
  browser,
  page: p,
}) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto('producto.html');
  await shot(p, '20-ficha-movil');
  await p.locator('.stage').evaluate((el) => {
    for (const [name, x] of [
      ['touchstart', 240],
      ['touchend', 60],
    ]) {
      const point = new Touch({
        identifier: 1,
        target: el,
        clientX: x,
        clientY: 120,
      });
      el.dispatchEvent(
        new TouchEvent(name, {
          touches: [point],
          changedTouches: [point],
          bubbles: true,
        }),
      );
    }
  });
  await expect(p.locator('.pos')).toHaveText('2 / 2');
  await action(p, 'add');
  await shot(p, '21-carrito-movil');
  await expect(p.locator('#cart')).toHaveCSS('animation-name', 'none');
  await p.locator('#basket a.btn').click();
  await shot(p, '22-contacto-movil');
  await fill(p);
  await submit(p);
  await shot(p, '23-envio-movil');
  await p.selectOption('[name=method]', 'standard');
  await submit(p);
  await shot(p, '24-pago-movil');
  await pay(p, 'approved');
  await shot(p, '25-revision-movil');
  const off = await browser.newPage({ javaScriptEnabled: false });
  await off.goto('http://127.0.0.1:4189/yumana/');
  await expect(off.locator('h1')).toContainText('Tu cuerpo');
  await expect(off.locator('#faq-1 summary')).toBeVisible();
  await expect(off.locator('.guideCard')).toHaveCount(8);
  await expect(off.locator('#busqueda')).toBeHidden();
  await off.locator('a[href="preservativo.html"]').first().click();
  await expect(off.locator('.references a').first()).toBeVisible();
  await off.close();
});
test('Panel, control de cantidad máxima, espera con error y recuperación tras reinicio', async ({
  page: p,
}) => {
  await p.goto('panel.html');
  await shot(p, '26-panel');
  await p.goto('producto.html');
  await action(p, 'more');
  await action(p, 'add');
  await expect(p.locator('#basket output')).toHaveText('2');
  for (let n = 0; n < 10; n++) await action(p, 'plus');
  await expect(p.locator('[data-act=plus]')).toBeDisabled();
  await action(p, 'delete');
  await p.keyboard.press('Escape');
  await p.goto('producto.html#novedades');
  await p.fill('#signup [name=email]', 'prueba');
  await p.locator('#signup button').first().click();
  await expect(p.locator('#signup input[type=email]')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  p.once('dialog', (d) => d.accept());
  await action(p, 'reset');
  await expect(p.locator('#toast')).toContainText('reiniciada');
});
test('Almacenamiento denegado, ajustes no sensibles y navegación institucional', async ({
  page: p,
}) => {
  await p.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('denied');
      },
    }),
  );
  await p.goto('producto.html');
  await expect(p.locator('#toast')).toContainText('Almacenamiento');
  await action(p, 'add');
  await expect(p.locator('#basket output')).toHaveText('1');
  await p.goto('institutional/producto.html');
  await action(p, 'zoom');
  await p.keyboard.press('Escape');
  await expect(p.locator('.price')).toHaveCount(0);
});

test('Búsqueda local, filtros combinados y recuperación sin enviar la consulta', async ({
  page: p,
}) => {
  await p.goto('./');
  const search = p.getByRole('searchbox');
  const results = p.locator('.guideCard:visible');
  await p.locator('[data-topic=sexual]').click();
  await expect(results).toHaveCount(2);
  await search.fill('Pruebas de ITS');
  await expect(results).toHaveCount(1);
  await expect(results).toContainText('pruebas de ITS');
  await search.fill('consulta privada sin resultados');
  await expect(p.locator('.noResults')).toBeVisible();
  await p.locator('[data-clear]').click();
  await expect(search).toBeFocused();
  await expect(results).toHaveCount(8);
  await search.fill('como cuido mi vulva');
  await expect(results).toHaveCount(1);
  await search.fill('SUENO');
  await expect(results).toContainText('dormir mejor');
  expect(
    await p.evaluate(() => [
      location.search,
      location.hash,
      localStorage.length,
      sessionStorage.length,
      JSON.stringify(window.yumanaEvents),
    ]),
  ).toEqual(['', '', 0, 0, '[{"event":"page_view","simulated":true}]']);
  await results.click();
  await expect(p.locator('h1')).toContainText('dormir mejor');
  await p.locator('.related').click();
  await expect(p).toHaveURL(/estres.html/);
  await p.locator('.helpLink a').click();
  await expect(p).toHaveURL(/#ayuda/);
  await expect(p.locator('#ayuda')).toBeInViewport();
});
test('Las ocho guías son accesibles desde móvil y mantienen la compra separada', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 360, height: 800 });
  await p.goto('./');
  const urls = await p
    .locator('.guideCard')
    .evaluateAll((nodes) => nodes.map((a) => a.href));
  for (const url of urls) {
    await p.goto(url);
    await expect(p.locator('.guide h1')).toHaveCount(1);
    await expect(p.locator('.references a').first()).toBeVisible();
    await expect(
      p.locator('main a[href="producto.html"],[data-act=cart],form,.price'),
    ).toHaveCount(0);
    await expect(p.locator('main')).not.toContainText(
      /gel íntimo|añadir al carrito|cannabis/i,
    );
    await axe(p);
  }
  await p.locator('.back').first().click();
  await expect(p).toHaveURL(/#universo/);
});

test('Búsquedas frecuentes en la edición informativa y salida hacia atención local', async ({
  page: p,
}) => {
  await p.goto('institutional/');
  const box = p.getByRole('searchbox');
  for (const [term, slug] of [
    ['jabón', 'higiene-intima'],
    ['picazón', 'higiene-intima'],
    ['flujo vaginal', 'higiene-intima'],
    ['poner límites', 'consentimiento'],
    ['se me rompió el condón', 'preservativo'],
  ]) {
    await box.fill(term);
    await expect(
      p.locator('.guideCard[href="' + slug + '.html"]'),
    ).toBeVisible();
  }
  await box.fill('tema sin guía');
  await p.locator('.noResults a').click();
  await expect(p.locator('#ayuda')).toBeInViewport();
  await expect(p.locator('form,[data-act=cart]')).toHaveCount(0);
});

test('Preguntas en lenguaje cotidiano y temas que aún no cubre la biblioteca', async ({
  page: p,
}) => {
  await p.goto('institutional/');
  const search = p.getByRole('searchbox');
  for (const [term, slug] of [
    ['me pica la vulva', 'higiene-intima'],
    ['cómo decir que no', 'consentimiento'],
    ['¿Dónde me hago la prueba de VIH?', 'pruebas-its'],
    ['me cuesta conciliar el sueño', 'dormir-mejor'],
    ['me duele mucho la regla', 'dolor-menstrual'],
    ['cómo hablar de sexo', 'hablar-de-placer'],
    ['condón roto', 'preservativo'],
    ['cómo manejar el estrés', 'estres'],
  ]) {
    await search.fill(term);
    await expect(
      p.locator('.guideCard[href="' + slug + '.html"]'),
    ).toBeVisible();
  }
  for (const term of [
    'dolor al tener relaciones',
    'vacuna VPH',
    'menopausia',
    'PrEP',
    'anticonceptivos',
  ]) {
    await search.fill(term);
    await expect(p.locator('.noResults')).toBeVisible();
  }
  await expect(p.locator('.noResults a')).toHaveAttribute('href', '#ayuda');
});
