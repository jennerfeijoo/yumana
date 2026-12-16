# Contratos del futuro servidor

El piloto funciona sin red comercial. Los métodos siguientes describen la frontera propuesta entre interfaz y servidor. Ninguna ruta HTTP de esta tabla está desplegada. En el repositorio, `js/domain.js` contiene las reglas puras, `js/services.js` los adaptadores de simulación y `js/flow.js` las transiciones de la interfaz. `disabled()` rechaza operaciones desconectadas. Las compilaciones públicas omiten la tienda. El servidor local sirve solo archivos mediante GET y HEAD.

## API propuesta · /api/v1

| Función actual | Solicitud futura | Respuesta esperada |
|---|---|---|
| Producto estático, `validate` | GET /products/{id} | 200 con ID, versión, variante, nombre, moneda, precio en centavos y campos aprobados. 404 si se retira. |
| Inventario, `canBuy` | GET /variants/{id}/availability | 200 con disponibilidad y máximo por pedido. Revalidar bajo bloqueo al reservar. |
| `cartService` | PUT /cart/items/{variantId} con cantidad entera | 200 con versión del carrito, líneas, totales y moneda. DELETE para quitar. No aceptar precios del cliente. |
| `shipping` | POST /shipping/quotes con versión del carrito y destino mínimo | 200 con métodos, identificador de cotización, caducidad, tarifa, moneda y plazo. Lista vacía si no hay cobertura. |
| `quote` y `checkoutService.submit` | POST /orders con versión, cotización, contacto, dirección, método, aceptación de condiciones aplicable e Idempotency-Key | 201 con ID opaco, resumen calculado y estado inicial. 409 si cambió el inventario o el total. |
| `simulatePayment` | POST /orders/{id}/payment-sessions con método autorizado | 201 con referencia de sesión alojada y expiración. GET /orders/{id}/payment para consultar y POST /orders/{id}/cancel para pedir cancelación. |
| `orderService.get` y `advance` | GET /orders/{id} con autorización. Eventos privados de logística | 200 con resumen, estado de preparación, pago y envíos. No exponer direcciones al seguimiento. |
| `channels` | GET /contact-channels y POST /contact-requests con tema y canal de respuesta | Canales verificados o 202. Sin texto clínico ni mensajería automática. |
| `waitlistService` | POST /subscriptions con correo, nombre opcional, consentimiento, versión y propósito. POST /subscriptions/unsubscribe con prueba de control | 202 uniforme incluso en duplicados. Registrar baja y dejar de enviar. No exponer si un correo existe. |
| `verified` | GET /products/{id}/reviews con cursor | 200 con opiniones moderadas, verificadas y con permiso vigente. El retiro del consentimiento retira la publicación. |
| `analytics` | POST /events solo si está autorizado | 202 para eventos permitidos y deduplicados. No reutilizar la memoria del piloto. |

El contrato comercial opera con IDs opacos, cantidades enteras, importes enteros y moneda USD. Validar entradas y esquema de salida. Usar estados de carga visibles y mensajes públicos breves. En el servidor registrar únicamente un identificador de correlación, tipo y resultado. Responder con `{code, requestId, fields}` sin valores personales. Reservar 400 o 422 para entradas, 401/403 para acceso, 409 para conflictos, 429 para límites y 503 para indisponibilidad. Proponer 8 s por consulta, un reintento con espera variable para lecturas transitorias, respetar Retry-After. En escrituras recuperar primero el estado con la misma clave y la misma sesión.

## Secuencia de pago

1. Confirmar por escrito elegibilidad en Ecuador, USD, categoría del producto y condiciones del proveedor para derivados de cannabis. No hay proveedor seleccionado.
2. En una transacción, validar sesión, autorización de venta, stock, dirección, política de entrega, descuentos, impuestos y versión. Bloquear inventario, reservar con caducidad y guardar precio histórico. Verificar suma de líneas y total. Ante cambios, devolver cotización para que la persona vuelva a revisarla.
3. Crear una sesión de pago en el servidor con clave idempotente por operación. Entregar únicamente una URL de proveedor autorizada o un componente oficial. Mantener claves en el gestor de secretos. No aceptar tarjeta ni CVV en Yumana.
4. Recibir avisos de proveedor en servidor, verificar firma sobre el cuerpo original, ventana temporal y unicidad de evento. Conciliar directamente con el proveedor la referencia, comercio, estado, moneda e importe antes de confirmar. La URL de retorno solo abre la consulta de estado.
5. Separar pago pendiente, autorizado y capturado. Liberar reserva por expiración o cancelación. Conciliar retrasos y pagos huérfanos. Bloquear el pago al comprobar que la suma de reembolsos no supera lo capturado. Guardar transición y actor en la misma transacción. Preparar y despachar solo desde el sistema autorizado.

## Datos

[Esquema de referencia](esquema.sql) para una base vacía, sin migración en el sitio. UUID, claves foráneas, restricciones, índices, fechas y trazas. Los datos de entrega se conservan como instantáneas cifradas separadas de la libreta de direcciones. El precio de línea corresponde al momento del pedido. En la tabla de líneas la moneda se hereda de la cabecera.

```mermaid
erDiagram
 PRODUCTS ||--o{ PRODUCT_VARIANTS : variantes
 PRODUCTS ||--o{ PRODUCT_IMAGES : fotos
 PRODUCT_VARIANTS ||--|| INVENTORY : existencias
 CUSTOMERS o|--o{ CARTS : usa
 CUSTOMERS ||--o{ CUSTOMER_ADDRESSES : guarda
 CARTS ||--o{ CART_ITEMS : contiene
 PRODUCT_VARIANTS ||--o{ CART_ITEMS : seleccion
 CARTS ||--o| ORDERS : convierte
 CUSTOMERS o|--o{ ORDERS : compra
 SHIPPING_METHODS ||--o{ ORDERS : metodo
 PROMOTIONS o|--o{ ORDERS : descuento
 ORDERS ||--|{ ORDER_ITEMS : fija
 PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : origen
 ORDERS ||--o{ SHIPMENTS : despacha
 ORDERS ||--o{ PAYMENTS : intentos
 PAYMENTS ||--o{ PAYMENT_EVENTS : verifica
 PAYMENTS ||--o{ REFUNDS : devuelve
 CONSENTS ||--o{ NEWSLETTER_SUBSCRIPTIONS : acredita
 CONSENTS ||--o{ REVIEWS : autoriza
 PRODUCTS ||--o{ REVIEWS : recibe
```

`contact_requests` es independiente. `audit_events` indexa tipo e ID de entidad y debe admitir solo inserciones del rol de auditoría. Separar roles y llaves de cifrado, usar índices de búsqueda con clave del servidor para correos, revisar retención y borrado por propósito. Definir los permisos de aplicación y probar restauración antes de cualquier migración. No hay datos bancarios, clínicos o de vida íntima en el modelo.

## Alojamiento y privacidad

La política del HTML local restringe recursos al origen y bloquea conexiones de aplicación, formularios remotos y objetos. El servidor local también envía nosniff, DENY y no-referrer. Para un host con cabeceras, entregar la CSP por HTTP y añadir `frame-ancestors 'none'`. Mantener HTTPS, activar HSTS después de validar los dominios, limitar permisos de cámara, micrófono y geolocalización, y usar cookies de sesión Secure, HttpOnly y SameSite, con protección CSRF, límites por operación y autorización por recurso. Revisar la [directiva form-action en MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/form-action) antes de integrar un destino. Permitir solo los orígenes indispensables del proveedor verificado.

La demo evita cookies de seguimiento. El futuro adaptador de preferencias debe arrancar con medición y publicidad deshabilitadas, ofrecer aceptar, rechazar y retirar por finalidad, y consultar la versión vigente del consentimiento antes de cargar scripts o enviar eventos. Revisión profesional de la [normativa de la SPDP](https://www.spdp.gob.ec/docs/proteccion-de-datos-personales/general/normativa/) pendiente. Los textos del sitio son borradores operativos.
