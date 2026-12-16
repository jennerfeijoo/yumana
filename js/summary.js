import { escape as e, money } from './domain.js';
export function totals(c, a) {
  const row = (name, n) =>
    `<div class="between"><span>${name}</span><span>${n === null ? 'Por calcular' : money(n, c)}</span></div>`;
  return `<div class="totals">${row('Subtotal', a.subtotal)}${row('Envío simulado', a.rate)}${a.discount ? row('Descuento', -a.discount) : ''}${c.commerce.taxBps !== null ? row('Impuestos', a.tax) : ''}${row(a.rate === null ? 'Total sin envío' : 'Total · ' + c.currency, a.total)}</div>`;
}
export function item(c, a) {
  const p = c.product;
  return `<div class="item">${p.thumbnail ? `<img width="85" height="92" src="assets/${p.thumbnail}" alt="${p.conceptual ? 'Envase conceptual' : e(p.name)}">` : ''}<div><b>${e(p.name)}</b><br>${a.q} × ${money(a.unit, c)} ${p.conceptual ? '<small>· Envase conceptual</small>' : ''}</div></div>`;
}
export const id = () =>
  'YUM-DEMO-' +
  crypto
    .getRandomValues(new Uint32Array(1))[0]
    .toString(16)
    .padStart(8, '0')
    .toUpperCase();
