# Yumana

Sitio web de lanzamiento de Yumana, proyecto ecuatoriano de bienestar íntimo.

## Producto principal

Gel de higiene íntima a base de agua con cannabis.

La página está diseñada como una experiencia comercial completa: presentación de marca, producto, características, filosofía, modo de uso, sección de compra, preguntas frecuentes y enlaces legales configurables.

## Estructura

- `index.html`: estructura semántica y contenido público.
- `css/style.css`: diseño responsive basado en el manual interno de marca.
- `js/site-config.js`: precio, moneda, enlace de compra, redes y páginas legales.
- `js/main.js`: aplicación de la configuración, navegación móvil accesible y año dinámico.
- `robots.txt`: configuración de rastreo.
- `docs/launch-checklist.md`: datos que deben confirmarse antes de publicar.

## Configuración rápida

Los datos que suelen cambiar cerca del lanzamiento están centralizados en `js/site-config.js`:

```js
window.YUMANA_SITE_CONFIG = {
    product: {
        name: "Gel de higiene íntima a base de agua con cannabis",
        price: 35,
        currency: "USD",
        purchaseUrl: ""
    },
    social: {
        instagramUrl: "",
        tiktokUrl: ""
    },
    legal: {
        privacyUrl: "",
        termsUrl: "",
        shippingUrl: ""
    }
};
```

Cuando una URL opcional está vacía, su enlace no se muestra. El botón de compra queda visualmente preparado y se activa al añadir `purchaseUrl`.

## Recursos visuales

El diseño actual utiliza una representación abstracta del producto realizada con CSS. Las fotografías finales pueden incorporarse posteriormente sin cambiar la arquitectura de contenido ni la experiencia comercial.
