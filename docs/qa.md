# Verificación del piloto

## Revisión editorial del 17 de diciembre de 2026

La revisión actual superó ESLint, 15 pruebas de Node, la compilación, 18 escenarios de Playwright en Chromium y la generación de Pages. La instantánea de Pages contiene 16 páginas HTML, incluida la de error, en modo institucional y sin formularios de compra. El simulador queda disponible en desarrollo. El control de lanzamiento comercial sigue devolviendo 15 pendientes.

Se añadieron controles de enlaces, fuentes, navegación, búsqueda por palabras con o sin tildes, lectura sin JavaScript y ausencia de formularios de compra en las guías. Se comprobó el reflujo de portada, producto, checkout y dos guías entre 320 y 1920 px y en horizontal. Las ocho guías se probaron con axe en vista móvil. También se verificaron los 17 enlaces HTTPS externos por separado. Estas pruebas no sustituyen la revisión clínica o de accesibilidad con personas.

En una muestra de 16 consultas ficticias sobre temas ya cubiertos, el buscador pasó de encontrar la guía esperada en 11 casos a encontrarla en los 16. Se corrigieron caracteres dañados y se incorporaron términos cotidianos. Una segunda muestra de ocho preguntas en lenguaje cotidiano pasó de 3 a 8 aciertos tras incluir los subtítulos y más vocabulario. Se exigen coincidencias completas en palabras de hasta cuatro letras para evitar que «PrEP» devuelva la guía de sueño por la palabra «prepara». La muestra sirve para detectar regresiones. No mide la satisfacción ni la comprensión de lectores reales.

Los resultados de rendimiento y las capturas del piloto comercial que siguen corresponden a la versión anterior al cambio de portada.

## Historial del piloto de tienda

Revisión local del 16 y 17 de diciembre de 2026. Node 24.16, Chromium de Playwright en Windows. El servidor de desarrollo utiliza /yumana/. Las pruebas de navegador recompilan una copia independiente en el puerto 4189 y verifican solicitudes locales GET y errores de página. Ningún cargo, envío de correo, conexión a una base privada ni publicación.

## Resultados

- `npm run check` completó ESLint, 12 pruebas de Node, compilación y 14 recorridos en Chromium. Los recorridos agrupan varias comprobaciones cada uno. Véanse [pruebas unitarias](../tests/core.test.js) y [escenarios](../tests/store.spec.js).
- `npm run check:launch` devolvió 1 con 15 requisitos pendientes. El bloqueo es el resultado esperado. Los servicios comerciales están desconectados.
- Comprobaciones de navegador con axe-core en portada, producto, carrito y checkout antes y después de validar. Sin infracciones detectadas en las reglas WCAG A y AA ejecutadas. No constituye una certificación.
- El esquema SQL se ejecutó en memoria con PGlite. Se crearon 21 tablas, se actualizó un registro sintético y se comprobó el rechazo de un producto activo sin aprobación. No se conectó un servidor de datos.
- Provincias cotejadas con el [marco de muestreo del INEC, página 8](https://www.ecuadorencifras.gob.ec/documentos/web-inec/Multiproposito/201812_Marco_Maestro_de_Muestreo_Multiproposito.pdf#page=8). Cantón y parroquia son de entrada libre. Las reglas de tarifa y la exclusión de entrega prioritaria son ficticias.

## Cobertura

| Grupo del encargo | Comprobaciones |
|---|---|
| 01–08 | Portada, enlaces, menú y Escape, galería ampliada con teclado y gesto simulado, cantidades, recarga, persistencia, eliminación y vaciado. |
| 09–17 | Datos incompletos, cliente sintético, entrega, edición, aprobación, rechazo, cancelación, desconexión, espera agotada, pago pendiente, recuperación, doble clic, total, consulta y reembolso. |
| 18–26 | Teclado, foco, movimiento reducido, botones principales, textos, enlaces legales, aislamiento de red, variantes de modo y subdirectorio. |
| 27–30 | Historial, recuperación de imagen rota, privacidad, consentimiento, duplicados, ausencia de secciones incompletas y galería de cero, una o múltiples imágenes. |
| Adicional | Panel, stock y precio ficticios, carrito corrupto, tope, almacenamiento denegado, contenido sin JavaScript y deduplicación del evento de compra. |

Comprobación de anchura de portada, producto y checkout a 320, 360, 375, 390, 412, 430, 768, 820, 1024, 1280, 1366, 1440, 1536 y 1920 px, más 844 × 390 horizontal. Revisión visual en dos ciclos. Se corrigieron los saltos del titular, el encuadre del envase en teléfono, la lectura en tableta, la barra inferior de compra, la presentación del pago y la línea de seguimiento. Se revisaron capturas de escritorio y móvil. La colección de entrega contiene 26 PNG.

## Rendimiento de laboratorio

Lighthouse 13.8 móvil en la portada del servidor local, con simulación de red y CPU. La primera pasada dio 81 en rendimiento, LCP de 2,9 s y CLS de 0,275. Se estabilizó el texto de la barra superior, se redujo la imagen móvil y se habilitó compresión para texto.

| Medida | Última pasada | Referencia |
|---|---:|---:|
| Rendimiento | 99 | ≥90 |
| Accesibilidad | 100 | ≥95 |
| Buenas prácticas | 100 | ≥95 |
| SEO | 58 | ≥95 en páginas públicas indexables |
| LCP | 2,1 s | ≤2,5 s |
| CLS | <0,001 | ≤0,1 |
| Bloqueo total | 40 ms | ≤200 ms |
| Transferencia de portada móvil | 441 KiB | ≤600 KiB |

El piloto usa noindex y bloquea rastreo deliberadamente. Lighthouse penalizó la indexabilidad y robots. Repetir SEO en páginas autorizadas con dominio definitivo. Presupuesto de recursos comunes por página de 35 KiB JS y 25 KiB CSS minimizados antes de gzip. El paquete demo quedó en unos 25 KiB y 19 KiB, respectivamente. Son observaciones de laboratorio. No se midieron INP real ni comportamiento de clientes.

## Límites y revisión manual previa a producción

- Pendiente reproducir con VoiceOver y NVDA, zoom real al 200 %, teclado virtual, zonas seguras, Safari/iOS, Firefox y Android físicos. Revisar a mano contraste en todos los recortes y estados, cierre al tocar fuera y retorno de foco. Playwright verificó teclado, Escape y reflujo en Chromium.
- Repetir una compra de prueba con dirección de ejemplo, comparar el comprobante con el desglose y verificar que el pago aprobado queda en pedido recibido hasta avanzar el seguimiento. El simulador no produce facturas.
- Revisar la interfaz de compartir del sistema operativo y los canales externos únicamente después de su activación autorizada. El navegador puede impedir compartir o escribir en el portapapeles.
- Se necesita almacenamiento del navegador para continuar entre páginas. Si se deniega, se anuncia el problema y el carrito de memoria dura solo en esa página. Los datos no son recuperables en otro navegador.
