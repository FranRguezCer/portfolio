# Revisión de diseño del viaje

El portfolio se presenta como un viaje continuo entre la Tierra, La Palma, Tenerife y Barcelona, con regreso a la órbita. Las doce etapas comparten el mismo lenguaje visual. Las miniaturas abren fichas dentro del mapa y el currículum se puede leer tanto desde la presentación como desde la Luna.

La [auditoría inicial con Impeccable y Taste](https://github.com/FranRguezCer/portfolio/blob/750d62a/AUDITORIA-DISENO.md) documenta la versión anterior. Esta revisión recoge los cambios de la rama del viaje. La [guía de edición](README.md#cómo-editar-el-viaje) explica dónde cambiar los textos.

## Decisiones de diseño

| Hallazgo | Cambio y comprobación |
| --- | --- |
| Las páginas individuales interrumpían el relato y mantenían el diseño previo. | GRANTECAN y Cabildo usan la misma ficha. La compilación solo genera la portada y el error 404. El mapa del sitio incluye exclusivamente la portada. Las direcciones retiradas ofrecen volver a la experiencia o al comienzo mediante el 404. |
| La presentación, los textos de las etapas y los botones compartidos tenían copias en varias plantillas. | [viaje.ts](src/data/viaje.ts) reúne la narración en ambos idiomas, los datos de las fichas y la navegación. Cada parada admite un enlace directo. |
| En la etapa 10, girar la caja del signo «+» 45 grados añadía entre 4 y 10 px de ancho al abrir el curso. | [lab.css](src/styles/lab.css) intercambia los signos dentro de una caja fija. Las descripciones se ajustan al ancho disponible. En pantallas bajas se conserva el desplazamiento vertical de la lista. |
| La cámara volvía a una parada tras 240 ms incluso al soltar la rueda a mitad de camino. | [motion.ts](src/scripts/orbit/motion.ts) usa la posición real de la página. El centrado solo abarca hasta el 7 % del tramo a cada lado de la parada, con un máximo de 32 px. La influencia disminuye hasta desaparecer al doble de esa distancia. |
| En monitores altos hacía falta recorrer una pantalla completa para cambiar de etapa. | [orbit.css](src/styles/orbit.css) fija el recorrido con puntero fino en el 72 % de la altura, entre 280 y 640 px. En pantallas táctiles con puntero grueso se usa el 90 % de la altura pequeña de la ventana. |
| Los cursores personalizados fallaban en el servidor de desarrollo por la ruta base. | Astro empaqueta ambos SVG desde [src/assets](src/assets) junto con los demás recursos del viaje. |

## Validación de la rama

- **Diseño adaptable.** Se recorrieron las doce etapas en español e inglés en 26 tamaños de ventana de Chromium, entre 320 × 568 y 1920 × 1080. Se comprobaron los límites y solapamientos de los principales controles en vertical y horizontal.
- **Cursos.** Se abrió cada uno de los cinco cursos en ambos idiomas y once tamaños de ventana. En las 110 combinaciones el ancho desplazable de la lista coincidió con su ancho visible.
- **Navegación.** Se probaron las doce direcciones directas, el índice, el retorno del foco, el cambio de idioma, las fichas del mapa, la rotación de pantalla y el CV en español e inglés. Se comprobó que las tres rutas retiradas devuelven un 404 y que se puede regresar desde allí al mapa.
- **Movimiento.** Con una ventana de 1440 × 900, el tramo mide 640 px. La cámara se centró a 24 px del inicio y a 10 px de la parada siguiente. Se mantuvo estable en el punto medio y recuperó el mismo encuadre tras avanzar y retroceder. Se probaron también gestos táctiles emulados en 390 × 844. La preferencia de movimiento reducido conserva los cambios directos de etapa.
- **Compilación.** Astro comprobó 21 archivos sin errores, avisos ni sugerencias. Vite mantiene un aviso de tamaño para el módulo de Three.js de carga dinámica, de 542,72 kB minificado y 135,35 kB comprimido con gzip.

Las pruebas usaron Chromium con WebGL por software y con los mapas alternativos. El servicio meteorológico se simuló o se desactivó durante las pruebas. Queda por contrastar el tacto de la rueda, los gestos y la fluidez en dispositivos físicos.
