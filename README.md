# Yumana · piloto para Ecuador

La portada ofrece ocho guías de salud y bienestar sexual, una ruta de atención en Ecuador y tres lecturas de marca. El gel tiene una ficha informativa. La simulación en USD se conserva para desarrollo local. Las imágenes del envase son conceptuales. No acepta pedidos reales, captura tarjetas, conecta bases de datos ni envía correos o mensajes.

Las guías son borradores educativos con referencias. Antes de difundirlas, validar contenido con profesionales de salud, responsables y canales locales. La autoría clínica no está acreditada. El simulador y la lista de espera funcionan únicamente con datos de prueba.

## Probar en Windows

Abre **Iniciar.cmd** en la carpeta del proyecto. Requiere Node.js 22.13+ o 24 LTS y npm. Si faltan dependencias las instala desde el archivo de bloqueo. Abre [la web local](http://127.0.0.1:4173/yumana/). Mantén el servidor abierto mientras pruebas. Si ya está en ejecución, el iniciador reutiliza la instancia local.

Abre **Explorar las guías**, busca «sueño» o filtra por tema. Prueba «ITS», abre la guía, revisa las fuentes y navega a una lectura relacionada. **Dónde consultar** lleva a los canales de atención de Ecuador. Las guías y la portada no inicializan la tienda. Las búsquedas se filtran en el navegador sin añadir términos a la URL ni al almacenamiento.

1. Abre **Gel íntimo**, cambia de foto y amplíala. Añade el gel y aumenta la cantidad a tres. El subtotal esperado es 105 USD.
2. Pulsa **Continuar con la compra**, luego **Usar datos de ejemplo**. Elige entrega estándar en Pichincha. En el escenario inicial se suman 3,50 USD ficticios.
3. Selecciona un método simulado y prueba un rechazo. Edita el pago, elige aprobación y confirma. El total de ejemplo será 108,50 USD. Usa **Seguir pedido** para avanzar por las etapas.
4. Abre el [panel local](http://127.0.0.1:4173/yumana/panel.html) para variar precio, tarifa, disponibilidad y resultado del pago. **Aplicar y ver tienda** guarda los ajustes en la pestaña. **Simular pedido** usa los ajustes guardados y el resultado seleccionado. **Reiniciar demostración** elimina los datos de la prueba.

No introduzcas datos reales. El carrito se comparte entre pestañas del mismo origen. Los pedidos de demostración se guardan en la sesión de la pestaña. Los campos libres del checkout viven en memoria y se pierden al recargar la página. El botón Atrás dentro del proceso conserva los datos. No abras los HTML mediante file:// para probar el almacenamiento entre páginas.

## Desarrollo

```sh
npm ci
npm run dev
```

El servidor recompila al iniciar. Reinícialo tras cambiar configuración, contenido o código. Por defecto utiliza la ruta `/yumana/`. Ajusta `PORT` para otro puerto. Si Windows impide escribir archivos a través del intérprete de comandos, ejecuta `node scripts/server.js --dev` o define `$env:npm_config_script_shell='pwsh.exe'` en esa sesión de PowerShell 7. El archivo .npmrc local de Windows no forma parte del repositorio.

| Comando | Resultado |
|---|---|
| `npm run dev` | Compila .local y levanta el servidor en 127.0.0.1, puerto 4173. Incluye panel y vistas institucional, prelanzamiento y comercial bloqueada en subdirectorios cuando el modo base es demo. |
| `npm run build` | Valida recursos y genera dist con HTML, CSS, JS y archivos locales. Excluye el panel de fundadores. |
| `npm run preview` | Sirve dist en el puerto 4174 tras compilar. |
| `npm test` | Ejecuta los casos unitarios y de plantillas con Node. |
| `npm run test:e2e` | Ejecuta Chromium, axe y controles de red en el puerto 4189 con la configuración de demostración de referencia. |
| `npm run lint` | Ejecuta ESLint. |
| `npm run check` | Ejecuta lint, pruebas, compilación y navegador. |
| `npm run check:launch` | Lista bloqueos reales. Termina con código 1 mientras falten requisitos. Es independiente del control técnico. |

Para preparar el navegador, usa `npx playwright install chromium --only-shell`. Para regenerar las capturas, define `$env:CAPTURES='../capturas'` antes de ejecutar las pruebas de navegador. Evita usar .local, .qa y dist para otros archivos. Se regeneran en cada compilación correspondiente.

## Qué editar

- [Configuración pública](js/site-config.js) para modos, producto, contactos, imágenes, disponibilidad, identidad, analítica, tarifas y controles de revisión. Valores nulos, listas vacías y estados unconfirmed identifican información pendiente. No incluir material privado. Las redes necesitan HTTPS, WhatsApp usa dígitos internacionales, sin signo +.
- [Guías](src/guides.js) para preguntas, categorías, etiquetas de búsqueda, respuestas, lecturas relacionadas y fuentes. La fecha es la de consulta de los materiales. Revisar todas las fuentes antes de cambiarla. Conservar direcciones existentes al editar títulos y verificar que cada guía apunte a otra. Las tres lecturas de marca se muestran aparte.
- [Contenido](src/content.js) para artículos, preguntas y textos legales. [Portada](src/home.js), [componentes](src/components.js) y [páginas](src/pages.js) generan contenido legible sin JS. Las interacciones se activan con JS. Reemplazar los WebP y sus variantes en assets o cambiar las rutas y los textos alternativos. Cambiar conceptual solo con recursos finales aprobados.
- [Dominio](js/domain.js), [adaptadores](js/services.js), [checkout](js/flow.js) y [carrito](js/shop.js). Los precios se expresan en centavos, los porcentajes en puntos básicos. El descuento se calcula sobre el subtotal y el impuesto sobre el importe rebajado. Ambos desactivados de origen. El simulador soporta tarifas por zona, peso, cantidad, mínimo de gratuidad, exclusiones y retiro opcional.
- [Estilos](css/style.css) con tokens, tipografía local, reflujo y reducción de movimiento. Sin framework de interfaz. esbuild empaqueta módulos y minimiza JS y CSS.

## Modos y publicación

| Modo | Alcance |
|---|---|
| institutional | Marca y producto informativo, sin compra, precio ni pedidos. |
| prelaunch | Aviso de disponibilidad futura y contacto si existe. El formulario público se oculta sin integración autorizada. |
| demo | Simulador completo con precios y entrega ficticios. Fuera de indexación. |
| live | Espacio reservado. La compilación queda informativa y sin ventas hasta implementar la validación privada. Ningún ajuste público habilita cobros. |

**GitHub Pages publica automáticamente la raíz de main en [jennerfeijoo.github.io/yumana/](https://jennerfeijoo.github.io/yumana/).** Para actualizar la versión informativa, edita las fuentes, ejecuta `npm run check` y luego `npm run build:pages`. Revisa y versiona también los HTML, app.js, style.css y robots.txt generados en la raíz. El sitio reutiliza assets/ y excluye las fuentes y el panel mediante _config.yml. No edites a mano la instantánea. El comando de Pages genera el modo institucional, sin precios, formularios ni carrito y con noindex. Se detiene si quedan páginas HTML antiguas sin revisar en la raíz. Usa la URL de Pages en los metadatos de esta copia. Para otros alojamientos, `npm run build` genera dist y omite los enlaces absolutos si no se ha confirmado un dominio. Solo una futura compilación institucional o de prelanzamiento con origen HTTPS aprobado e indexable activado producirá sitemap y enlaces absolutos para indexación. Las políticas en borrador permanecen fuera del mapa. La demo y live bloqueado nunca son indexables.

## Revisión

- [Auditoría del repositorio original](docs/auditoria.md)
- [Pruebas, rendimiento y límites](docs/qa.md)
- [Lista de lanzamiento](docs/launch-checklist.md)
- [Contratos, seguridad, diagrama y modelo de datos](docs/integraciones.md)
- [Indicadores y eventos](docs/metricas.md)
- [Materiales de marca e instrucciones de generación](docs/arte.md)
