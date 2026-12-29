# Portfolio de Francisco Rodríguez

[Web pública](https://franrguezcer.github.io/portfolio/) · [Vista local de edición](http://127.0.0.1:4321/portfolio/) · [Revisión de diseño](AUDITORIA-DISENO.md)

El portfolio recorre doce etapas con desplazamiento nativo, globo y miniaturas 3D. Si falta WebGL se muestran mapas e ilustraciones. Los detalles profesionales se consultan en las fichas del mapa y en los PDF del CV.

## Cómo editar el viaje

Abre [src/data/viaje.ts](src/data/viaje.ts). Busca el bloque de la tabla y cambia el texto entre comillas. `es` corresponde al español y `en` al inglés. Guarda el archivo con el servidor de desarrollo abierto y usa los enlaces de la tabla para revisar cada parada directamente. Prueba después el selector ES/EN.

| Etapa en el servidor local | Bloque editable | Contenido |
| --- | --- | --- |
| [01 · Tierra](http://127.0.0.1:4321/portfolio/#inicio) | `inicio` | Saludo, prefijo, enlace al CV y pregunta final |
| [02 · España](http://127.0.0.1:4321/portfolio/#espana) | `peninsula` | Trayecto al suroeste |
| [03 · Canarias](http://127.0.0.1:4321/portfolio/#canarias) | `canarias` | Título y frase que sigue a la hora peninsular |
| [04 · La Palma](http://127.0.0.1:4321/portfolio/#lapalma) | `palma` | Título, subtítulo y nombre de la ciudad |
| [05 · Experiencia](http://127.0.0.1:4321/portfolio/#experiencia) | `experiencia`, `grantecan`, `cabildo` | Título del mapa y fichas de los dos lugares |
| [06 · Tenerife](http://127.0.0.1:4321/portfolio/#formacion) | `estudios[0]` | Viaje de La Palma a Tenerife |
| [07 · Física](http://127.0.0.1:4321/portfolio/#ull) | `estudios[1]`, `ull` | Grado, ficha y TFG |
| [08 · Barcelona](http://127.0.0.1:4321/portfolio/#barcelona) | `estudios[2]` | Conexión con Barcelona |
| [09 · Ciencia de Datos](http://127.0.0.1:4321/portfolio/#uoc) | `estudios[3]`, `uoc` | Máster, ficha y TFM |
| [10 · Cursos](http://127.0.0.1:4321/portfolio/#cursos) | `tituloCursos`, `introCursos`, `cursos` | Título, introducción y cinco desplegables |
| [11 · Contacto](http://127.0.0.1:4321/portfolio/#contacto) | `contacto` | Invitación, correo, LinkedIn y GitHub |
| [12 · Despedida](http://127.0.0.1:4321/portfolio/#cv) | `despedida`, `verCV`, `descargarCV` | Mensaje de cierre, Luna y descarga |

- Los nombres del índice están en `etapas` y los botones inferiores en `navegacion`. Conserva los valores de `slug`, el orden de las etapas y los identificadores `target` para que sigan coincidiendo con el recorrido y los diálogos.
- En las cuatro fichas, cada elemento de `story` representa un párrafo. `dates` contiene las fechas, `role` y `roleEn` el cargo o titulación, y `links` los enlaces externos. El campo `project` de las dos universidades contiene el TFG o TFM.
- En `estudios`, el primer elemento es `[0]`. Edita `title`, `intro` y, si existe, el texto de `action`. En `cursos`, edita `name`, `provider` y las descripciones `es` y `en`. Añade `titleEn` si el nombre cambia en inglés.
- Si una frase incluye una comilla simple recta, usa comillas dobles para delimitarla o escribe el apóstrofo tipográfico `’`.
- Para actualizar el CV, sustituye [el PDF en español](public/cv/Francisco_Rodriguez_CV_es.pdf) y [el PDF en inglés](public/cv/Francisco_Rodriguez_CV_en.pdf) sin cambiar los nombres. El enlace inicial y la Luna usan esos archivos. La vista previa muestra la primera página y la descarga incluye el documento completo.

## Otros textos y ajustes

| Archivo | Qué controla |
| --- | --- |
| [index.astro](src/pages/index.astro) | Título de pestaña, descripción, firma, selector de idioma y créditos |
| [local.ts](src/scripts/orbit/local.ts) | Frases del reloj, previsión y humedad. Las coordenadas de la estación se definen en [view.ts](src/scripts/orbit/view.ts) |
| [IslandWork.astro](src/components/IslandWork.astro) | Controles de los modelos y botón para volver al mapa |
| [Education.astro](src/components/Education.astro) y [education.ts](src/scripts/orbit/education.ts) | Nombres geográficos sobre las líneas de vuelo e indicaciones para girar el portátil |
| [Finale.astro](src/components/Finale.astro) | Herramientas, estados de carga y mensajes del visor de CV |
| [orbit.css](src/styles/orbit.css) | Distancia por etapa en `--leg`, con ajuste específico para ratón |
| [motion.ts](src/scripts/orbit/motion.ts) | Radio de atracción de la cámara en `snapNearStop` y suavizado en `followScroll` |

## Desarrollo

El proyecto usa Astro, TypeScript, Three.js y PDF.js. Para iniciarlo desde la raíz del repositorio ejecuta

```sh
npm ci
npm run dev
```

Antes de publicar, ejecuta `npm run astro -- check` y `npm run build`. Para revisar la compilación, ejecuta `npm run preview`. GitHub Pages se actualiza al subir cambios a `master`.

## Licencia

[MIT](LICENSE)
