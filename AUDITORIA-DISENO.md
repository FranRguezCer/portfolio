# Auditoría de diseño del portfolio

Se revisaron la portada, sus 12 etapas, los tres proyectos y la página de error. El criterio principal fue conservar lo que hace reconocible la historia de Francisco y retirar patrones genéricos que dificultaban leerla o recorrerla. La revisión combina inspección visual, análisis de código y pruebas de interacción.

## Qué se conserva

El viaje entre La Palma, Tenerife y Barcelona sigue guiado por el desplazamiento nativo. Se mantienen el globo, la Luna, el ciclo de luz, la hora y el tiempo locales, los modelos 3D y el mapa alternativo. También se conservan ambos idiomas, los CV, las referencias de los proyectos y la preferencia de movimiento reducido.

## Hallazgos y cambios aplicados

Se agruparon diez hallazgos por su efecto en el recorrido. Tres eran de prioridad alta, cinco de prioridad media y dos de acabado. Ninguno impedía cargar el sitio completo.

| Prioridad | Evidencia y efecto | Solución aplicada | Referencia |
| --- | --- | --- | --- |
| Alta | La cabecera de los artículos y del error 404 ocupaba unos 798 px incluso a 375 y 768 px. Parte de la navegación quedaba fuera de la pantalla. | La cabecera se distribuye en varias líneas cuando hace falta. Se corrigieron los destinos y el enlace de correo. | [Navbar](src/components/Navbar.astro), [estilos comunes](src/styles/global.css) |
| Alta | Las 12 marcas de etapa medían unos 14 px de ancho en un móvil de 375 px. Era difícil acertar con el dedo o identificar la parada. | En móvil se muestra la etapa actual y un índice con filas de 44 px. En escritorio se mantienen las marcas con etiquetas al pasar el puntero o enfocar. El diálogo admite Escape y devuelve el foco. | [Portada](src/pages/index.astro), [viaje](src/scripts/orbit/journey.ts), [estilos](src/styles/orbit.css) |
| Alta | Los tres artículos no tenían una entrada clara desde la historia. Algunos enlaces de vuelta apuntaban a secciones inexistentes. | El detalle de GRANTECAN enlaza los tres proyectos. Los artículos permiten regresar a la experiencia y el 404 ofrece una ruta de vuelta a La Palma. | [Experiencia](src/components/IslandWork.astro), [proyectos](src/pages/work/[slug].astro), [404](src/pages/404.astro) |
| Media | Al detener el desplazamiento entre dos etapas, el texto podía quedar semitransparente. | Tras 240 ms de pausa, la cámara termina la transición a la parada más cercana sin cambiar la posición real de la página. Se reduce la frecuencia de dibujo en reposo. | [Movimiento](src/scripts/orbit/motion.ts), [viaje](src/scripts/orbit/journey.ts) |
| Media | En Barcelona se solapaban contenido y selector de idioma. La altura disponible también comprometía las vistas apaisadas. | Se ajustaron posiciones, altura útil, contraste y distribución de las etiquetas y controles. | [Educación](src/styles/education.css), [órbita](src/styles/orbit.css) |
| Media | La presentación y el enlace «aquí» dejaban poco claro quién hablaba y qué se abría. La indicación de desplazamiento se repetía. | «Hola, soy Francisco» da paso a la profesión y al itinerario. «Ver mi CV» identifica el documento. Se simplificó el texto en español e inglés. | [Portada](src/pages/index.astro), [contenido](src/data/site.ts) |
| Media | Cinco tarjetas luminosas competían con el portátil 3D. Las etiquetas pequeñas y la dependencia del puntero dificultaban consultar los cursos. | Una lista ordenada con detalles desplegables acompaña al portátil y se apila en móvil. Admite toque y teclado. | [Educación](src/components/Education.astro), [laboratorio](src/styles/lab.css) |
| Media | Los artículos repetían números, identificadores y grupos de etiquetas. La jerarquía visual y las preferencias iniciales cambiaban al salir del viaje. | Ahora se leen como artículos con subtítulos semánticos, tipografía fluida y fotografía del Roque de los Muchachos donde corresponde. Se unificaron los valores iniciales de idioma y tema, respetando las preferencias guardadas. | [Artículo](src/pages/work/[slug].astro), [tema](src/scripts/theme.ts), [idioma](src/scripts/lang.ts) |
| Acabado | Seis párrafos terminaban en una palabra aislada en las vistas examinadas. | Se aplicó `text-wrap: pretty` para mejorar los saltos de línea donde el navegador lo admite. | [Estilos comunes](src/styles/global.css) |
| Acabado | La tipografía de interfaz se repetía en títulos, narración e indicadores. | Hanken Grotesk variable, servida localmente, distingue la voz narrativa. Se conserva Geist Mono en lecturas como hora, zoom y contadores. | [Tipografía](src/styles/fonts.css), [licencia](public/hanken-grotesk-license.txt) |

## Método y resultados

Las dos skills se instalaron en el repositorio, sin cambios globales. Se usó [Impeccable](https://github.com/pbakaus/impeccable) 4.13.22 para detectar patrones y revisar accesibilidad, adaptación y ejecución. Se usó [Taste Skill](https://github.com/leonxlnx/taste-skill) 2.6.0 en su edición compacta para comparar alternativas y revisar capturas. Sus instrucciones están en [impeccable](.agents/skills/impeccable/SKILL.md) y [design-taste-frontend](.agents/skills/design-taste-frontend/SKILL.md).

| Comprobación | Resultado |
| --- | --- |
| Impeccable sobre el código de `src/` | De 28 coincidencias iniciales, 27 eran tipográficas y una correspondía a una cuadrícula. Quedan tres avisos tipográficos, dos en los estilos activos y uno en [WorkCards](src/components/sections/WorkCards.astro), que no se monta en las rutas actuales. Las coincidencias son indicios que requieren revisión visual. |
| Impeccable en navegador | Sin avisos finales en la portada, los tres proyectos y el 404. |
| Taste en la portada | Sin incidencias detectadas a 320, 390, 768, 1024 y 1440 px. En el artículo de COMET sugirió revisar el número de secciones. Se mantuvo la extensión del artículo porque el contenido ya cubre el proyecto. |
| Compilación y tipos | `npm run build` generó las cinco páginas. `npm run astro -- check` revisó 41 archivos sin errores, avisos ni sugerencias. `git diff --check` pasó sin incidencias. |

La valoración editorial según los criterios de Impeccable pasó de **10/20 a 16/20**. Es una apreciación manual para priorizar cambios y carece de valor como certificación WCAG.

| Criterio | Antes, sobre 4 | Después, sobre 4 |
| --- | ---: | ---: |
| Accesibilidad | 2 | 3 |
| Rendimiento | 3 | 3 |
| Temas y contraste | 2 | 3 |
| Adaptación a pantalla | 1 | 3 |
| Implementación | 2 | 4 |

## Cobertura y límites

- **Portada.** Se recorrieron las 12 etapas en español e inglés en Chromium con Playwright. La matriz principal cubrió 26 tamaños entre 320 × 568 y 1920 × 1080, incluidas tabletas de 768 × 1024, 820 × 1180 y 1024 × 768. También se comprobaron alturas reducidas y cambios de orientación.
- **Lectura.** Se revisaron `/work/agentic-tender-assistant/`, `/work/deltalake/`, `/work/operational-procedures/` y `404.html` bajo la base `/portfolio/`. No se detectó desbordamiento horizontal a 320, 375, 390, 768, 1024 ni 1440 px.
- **Interacción.** Se probaron gestos táctiles emulados en ambos sentidos, arrastre 3D, pausas, rotación, teclado, índice, cierre de diálogos y retorno de foco. También se revisaron las dos universidades, los cinco cursos, GRANTECAN, Cabildo, los CV en ambos idiomas, la vista ampliada, los dos temas y el texto al 130 %.
- **Entorno.** Las pruebas usaron Chromium con WebGL por software y una variante sin WebGL con movimiento reducido. La mayoría de las ejecuciones automatizadas utilizaron datos meteorológicos simulados. Falta contrastar los gestos, el rendimiento gráfico y las barras dinámicas del navegador en dispositivos físicos con Safari en iOS y Chrome en Android.
- **Rendimiento.** Vite mantiene un aviso por el paquete de Three.js de carga dinámica, de 542,72 kB minificado y 135,35 kB comprimido con gzip. Conviene medir el tiempo hasta el primer fotograma y la fluidez en un móvil de gama media antes de decidir si compensa dividirlo.
