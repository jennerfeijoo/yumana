export const modes = ['demo', 'institutional', 'prelaunch', 'live'];
export const scenarios = {
  approved: 'Aprobado',
  declined: 'Rechazado',
  pending: 'Pendiente',
  cancelled: 'Cancelado',
  offline: 'Error de conexión',
  timeout: 'Tiempo de espera agotado',
};
export const steps = [
  'Pedido recibido',
  'Preparando pedido',
  'Enviado',
  'En reparto',
  'Entregado',
];
export const provinces = [
  'Azuay',
  'Bolívar',
  'Cañar',
  'Carchi',
  'Chimborazo',
  'Cotopaxi',
  'El Oro',
  'Esmeraldas',
  'Galápagos',
  'Guayas',
  'Imbabura',
  'Loja',
  'Los Ríos',
  'Manabí',
  'Morona Santiago',
  'Napo',
  'Orellana',
  'Pastaza',
  'Pichincha',
  'Santa Elena',
  'Santo Domingo de los Tsáchilas',
  'Sucumbíos',
  'Tungurahua',
  'Zamora Chinchipe',
];
export const labelDemo =
  'Modo demostración · No se realizan cobros ni pedidos reales.';
export const escape = (s) =>
  String(s ?? '').replace(
    /[<>"'&]/g,
    (k) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        k
      ],
  );
export const validQty = (n, max) => Number.isInteger(n) && n >= 1 && n <= max;
export const cents = (n) => Number.isSafeInteger(n) && n >= 0 && n <= 100000000;
export const positive = (n) => cents(n) && n > 0;
export const money = (n, c) =>
  new Intl.NumberFormat(c.locale, {
    style: 'currency',
    currency: c.currency,
  }).format(n / 100);
export const canBuy = (c) =>
  c.mode === 'demo' &&
  c.demo.available === true &&
  c.product.enabled === true &&
  positive(c.product.priceCents) &&
  ['available', 'unconfirmed'].includes(c.product.availability);
export const clean = (v) =>
  typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '';
export const email = (s) =>
  /^[^\s@?&#/]+@[a-z\d.-]+\.[a-z]{2,}$/i.test(clean(s));
export function https(s) {
  try {
    const u = new URL(s);
    return (
      u.protocol === 'https:' &&
      !u.username &&
      !u.password &&
      u.hostname.includes('.') &&
      /^https:\/\//.test(s)
    );
  } catch {
    return false;
  }
}
export function channels(c) {
  const { email: mail, whatsapp, social } = c.contact;
  return [
    ...(email(mail) ? [['Correo', 'mailto:' + mail]] : []),
    ...(/^\d{8,15}$/.test(whatsapp)
      ? [['WhatsApp', 'https://wa.me/' + whatsapp]]
      : []),
    ...Object.entries(social).filter(([, v]) => https(v)),
  ];
}
export function verified(c) {
  return c.features.reviews
    ? c.reviews.filter(
        (r) =>
          r?.verified === true &&
          r.consent === true &&
          r.productId === c.product.id &&
          clean(r.name) &&
          clean(r.text) &&
          validQty(r.rating, 5) &&
          Number.isFinite(Date.parse(r.date)),
      )
    : [];
}
export function pending(c) {
  const p = c.product;
  const requirements = {
    'Autorización comercial documentada':
      p.regulatory.authorized && p.regulatory.verified,
    'Etiqueta, ingredientes, contenido y uso':
      p.volume &&
      p.ingredients.length &&
      p.usage.indication &&
      p.manufacturer &&
      p.precautions.length &&
      p.storage,
    'Fotografías aprobadas': !p.conceptual && p.images.length,
    'Precio confirmado': positive(p.priceCents) && p.priceConfirmed,
    'Inventario real':
      p.enabled && p.availability === 'available' && positive(p.stock),
    'Dominio HTTPS': https(c.productionOrigin),
    'Contacto institucional':
      email(c.contact.email) || /^\d{8,15}$/.test(c.contact.whatsapp),
    'Identificación del vendedor':
      c.seller.name && c.seller.taxId && c.seller.address,
    'Políticas y privacidad revisadas':
      c.legal.approved && c.legal.privacyReviewed && c.seller.privacyContact,
    'Tarifas y cobertura': c.commerce.shipping?.length,
    'Métodos de pago confirmados': c.commerce.payments.length,
    // Estas comprobaciones requieren evidencia privada, nunca un indicador del navegador.
    'Servidor privado de pedidos y sesiones': false,
    'Validación de precios e inventario en servidor': false,
    'Proveedor y verificación de pagos': false,
    'Servicio de suscripciones y bajas': false,
  };
  return Object.keys(requirements).filter((k) => !requirements[k]);
}
export function validate(c, exists = () => true) {
  const errors = [];
  const check = (ok, message) => {
    if (!ok) errors.push(message);
  };
  if (
    !c?.product?.regulatory ||
    !c.contact?.social ||
    !c.demo ||
    !c.commerce ||
    !c.features ||
    !c.legal ||
    !c.seller ||
    !c.product.usage
  )
    return ['Faltan bloques de configuración'];
  const p = c.product;
  check(modes.includes(c.mode), 'Modo desconocido');
  check(
    typeof c.base === 'string' && /^\/([a-z0-9_-]+\/)*$/i.test(c.base),
    'Ruta base inválida',
  );
  check(
    c.locale === 'es-EC' && c.market === 'EC' && /^[A-Z]{3}$/.test(c.currency),
    'Revisar mercado, idioma y moneda',
  );
  check(
    !c.productionOrigin ||
      (https(c.productionOrigin) &&
        new URL(c.productionOrigin).origin === c.productionOrigin),
    'Dominio inválido',
  );
  check(
    !c.indexable ||
      (c.productionOrigin && ['institutional', 'prelaunch'].includes(c.mode)),
    'Indexación incompatible con el modo o dominio',
  );
  check(
    clean(c.brand) &&
      clean(p.name) &&
      clean(p.id) &&
      clean(p.description) &&
      typeof p.enabled === 'boolean',
    'Falta identificación del producto o marca',
  );
  check(
    (p.priceCents === null && !p.priceConfirmed) || positive(p.priceCents),
    'Precio en centavos inválido',
  );
  check(
    !p.regulatory.authorized || p.regulatory.verified,
    'Autorización sin verificar',
  );
  check(p.weightGrams === null || positive(p.weightGrams), 'Peso inválido');
  check(
    ['unconfirmed', 'available', 'unavailable', null].includes(p.availability),
    'Disponibilidad inválida',
  );
  check(!c.contact.email || email(c.contact.email), 'Correo inválido');
  check(
    !c.contact.whatsapp || /^\d{8,15}$/.test(c.contact.whatsapp),
    'WhatsApp inválido',
  );
  check(
    Object.values(c.contact.social).every((v) => !v || https(v)),
    'Red no segura',
  );
  check(
    [
      p.images,
      p.features,
      p.ingredients,
      p.warnings,
      p.precautions,
      c.reviews,
      c.demo.shipping,
      c.demo.paymentMethods,
      c.commerce.payments,
    ].every(Array.isArray),
    'Se esperaban listas de datos',
  );
  check(
    validQty(c.demo.maxQty, 99) &&
      typeof c.demo.available === 'boolean' &&
      Object.hasOwn(scenarios, c.demo.scenario),
    'Parámetros de demostración inválidos',
  );
  check(
    [c.commerce.taxBps, c.commerce.discountBps].every(
      (v) => v === null || (cents(v) && v <= 10000),
    ),
    'Porcentaje inválido',
  );
  check(
    c.colors &&
      Object.keys(c.colors).length === 3 &&
      ['paper', 'green', 'lime'].every((k) =>
        /^#[a-f0-9]{6}$/i.test(c.colors[k]),
      ),
    'Color inválido',
  );
  if (errors.length) return errors;
  check(
    [
      p.priceConfirmed,
      p.conceptual,
      p.regulatory.authorized,
      p.regulatory.verified,
      c.legal.approved,
      c.legal.privacyReviewed,
      c.indexable,
      ...Object.values(c.features),
    ].every((v) => typeof v === 'boolean'),
    'Se esperaban indicadores booleanos',
  );
  check(
    p.features.every(
      (v) =>
        v == null ||
        (Array.isArray(v) &&
          typeof v[0] === 'string' &&
          typeof v[1] === 'string'),
    ),
    'Características inválidas',
  );
  check(
    c.demo.shipping.every(
      (m) =>
        m &&
        (!m.excluded || Array.isArray(m.excluded)) &&
        clean(m.id) &&
        clean(m.name) &&
        cents(m.cents) &&
        Object.values(m.zones ?? {}).every(cents) &&
        [m.perKg, m.perExtra, m.freeFrom].every((x) => x == null || cents(x)),
    ),
    'Tarifa inválida',
  );
  check(
    c.demo.paymentMethods.length && c.demo.paymentMethods.every(clean),
    'Faltan métodos de prueba',
  );
  const asset = (s) =>
    check(
      /^[\w-]+\.(webp|png|jpe?g|avif)$/i.test(s) && exists(s),
      'Recurso local inválido o ausente: ' + s,
    );
  for (const s of [c.logo, c.inverseLogo, c.favicon, c.socialImage]) asset(s);
  if (p.thumbnail) asset(p.thumbnail);
  for (const i of [c.hero, c.story, ...p.images].filter(Boolean)) {
    asset(i.src);
    if (i.small) asset(i.small);
    if (i.mobile) asset(i.mobile);
    check(clean(i.alt), 'Falta texto alternativo');
  }
  return errors;
}
export function shipping(c, province, q) {
  if (
    !canBuy(c) ||
    !validQty(q, c.demo.maxQty) ||
    !provinces.includes(province)
  )
    return [];
  return c.demo.shipping
    .filter((m) => m.enabled !== false && !m.excluded?.includes(province))
    .map((m) => {
      const rate =
        (m.zones?.[province] ?? m.cents) +
        (m.perExtra ?? 0) * (q - 1) +
        (m.perKg ?? 0) * Math.ceil(((c.product.weightGrams ?? 0) * q) / 1000);
      return {
        ...m,
        cents:
          m.freeFrom != null && c.product.priceCents * q >= m.freeFrom
            ? 0
            : rate,
      };
    })
    .filter((m) => cents(m.cents));
}
export function quote(c, q, rate = null) {
  if (
    !canBuy(c) ||
    !validQty(q, c.demo.maxQty) ||
    (rate !== null && !cents(rate))
  )
    throw Error('Importe o cantidad no disponible');
  const unit = c.product.priceCents,
    subtotal = unit * q;
  const discount = Math.round(
    (subtotal * (c.commerce.discountBps ?? 0)) / 10000,
  );
  const tax = Math.round(
    ((subtotal - discount) * (c.commerce.taxBps ?? 0)) / 10000,
  );
  return {
    q,
    unit,
    subtotal,
    discount,
    tax,
    rate,
    total: subtotal - discount + tax + (rate ?? 0),
  };
}
export function readCart(s, c) {
  try {
    const a = JSON.parse(s);
    return a?.v === 1 &&
      a.id === c.product.id &&
      validQty(a.q, c.demo.maxQty) &&
      canBuy(c)
      ? a.q
      : 0;
  } catch {
    return 0;
  }
}
export function issues(data, step) {
  const out = {};
  const required = (key) => {
    if (!clean(data[key])) out[key] = 'Completa este campo.';
  };
  if (step === 0 || step === 'list') {
    if (!email(data.email)) out.email = 'Escribe un correo válido de prueba.';
    if (step === 'list') {
      if (!data.consent)
        out.consent = 'Confirma tu elección para simular la suscripción.';
    } else {
      required('first');
      required('last');
      if (
        !/^(?:\+?593)?0?\d{8,9}$/.test(clean(data.phone).replace(/[ ()-]/g, ''))
      )
        out.phone = 'Revisa el teléfono de prueba.';
    }
  }
  if (step === 1) {
    required('city');
    required('address');
    required('method');
    if (!provinces.includes(data.province))
      out.province = 'Elige una provincia.';
    if (data.zip && !/^\d{6}$/.test(data.zip))
      out.zip = 'Usa seis dígitos o deja el campo vacío.';
  }
  if (step === 2) required('payment');
  return out;
}
