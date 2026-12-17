# Analítica del piloto

En desarrollo se puede consultar `window.yumanaEvents` desde la consola de cada página. El registro mantiene hasta 300 eventos en memoria y desaparece al navegar. No se envía al exterior. Las compras se marcan `simulated: true` con valor en centavos y unidades, sin dirección, nombre, ID de cliente, texto de preguntas o campos libres. Un pedido aprobado se cuenta al mostrar el resultado por primera vez y un pendiente al simular su aprobación. Se conserva un indicador para evitar repetir el evento al recargar.

Eventos de descubrimiento y lectura — `page_view`, `view_item`, `select_item`, `hero_cta_click`, `view_product_gallery`, `view_ingredients`, `view_usage`, `faq_open`, `contact_click` y `share_product`. Este último mide intención de compartir, sin asegurar entrega.

Eventos del recorrido — `add_to_cart`, `remove_from_cart`, `view_cart`, `update_cart`, `begin_checkout`, `add_shipping_info`, `add_payment_info`, `checkout_error`, `checkout_abandon`, `purchase`, `payment_failed` y `waitlist_signup`. La salida de página sin concluir es una señal de posible abandono. Una recarga o una consulta externa también pueden producirla.

## Recorrido de las guías

La entrada en portada y la lectura de artículos no inicializan el almacenamiento de la tienda. El filtro y la búsqueda no registran eventos ni términos. La vista del producto se cuenta al ver su ficha. El registro de prueba se encuentra en esa ficha.

Evaluar la utilidad de la navegación con casos ficticios en pruebas moderadas. Contar tareas resueltas sin ayuda sobre tareas intentadas y el tiempo para encontrar la fuente o el siguiente paso. No registrar motivos personales, términos, URL de lecturas, síntomas ni perfiles de navegación. La apertura de una fuente de salud no implica interés comercial.

## Medición futura

Acordar período y ventana de atribución, excluir personal y pruebas, separar pedidos reembolsados, contar sesiones de forma coherente y documentar el efecto del consentimiento. Usar los pedidos conciliados del servidor como fuente de ventas.

| Indicador | Definición propuesta |
|---|---|
| Visitas | Sesiones con al menos una vista de página |
| Vistas de producto | Sesiones únicas con view_item |
| Adición | Sesiones que añaden producto / sesiones que lo ven |
| Inicio de compra | Sesiones que inician checkout / sesiones con adición |
| Finalización | Inicios con pedido confirmado / inicios únicos |
| Abandono del carrito | Carritos con adición y sin pago dentro de la ventana / carritos con adición |
| Conversión | Sesiones con compra / visitas |
| Ingresos netos de producto | Valor de líneas cobradas menos descuentos y reembolsos, sin envío ni impuesto |
| Valor promedio | Ingresos netos de producto / pedidos cobrados |
| Unidades por pedido | Unidades cobradas / pedidos cobrados |
| Canales | Proporción de sesiones y pedidos por canal autorizado, sin URLs completas |
| Retención | Clientes de una cohorte con recompra en el período / clientes de esa cohorte, solo si procede la vinculación |

Mostrar “sin datos” cuando no exista denominador. La demo no estima ventas, conversión ni comportamiento de clientes reales.
