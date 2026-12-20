# Claudia Adrián: notas de diseño

Front chico, de una sola página, para encontrar la estética. React + Vite.
Para verlo: `npm run dev` dentro de la carpeta (o la configuración `claudia-adrian` de `webs/.claude/launch.json`,
puerto 5390).

## La idea

Claudia dibuja lo mismo con dos manos: la tinta en blanco y negro y el color naturalista. La página no las separa en dos
galerías: muestra que **la misma obra vive en tinta y en color, y que el agua la pasa de una a la otra**.

- **Portada:** su acuarela de la cara dormida, separada en línea y color. Siete gotas pintan más o menos la mitad y
  paran; el resto lo pinta quien pasa el mouse (o toca, en el teléfono). El agua respeta la línea: llena cada forma hasta
  el contorno, como en el papel.
- **El nombre engorda con el color:** pasa de trazo de pluma a letra maciza según cuánto dibujo está pintado.
- **De la tinta al color:** la Serie Negra cruza del blanco a una aguada celeste.
- **Los montones:** su calado de otoño está separado en piezas que se amontonan al bajar. Con el mouse se pueden mover.

## Letra y color

Una sola familia, **Truculenta** (Omnibus-Type, argentina), en sus dos extremos: 100 para la tinta, 900 para el color.

| Color | Uso |
| --- | --- |
| Blanco `#fff` y negro `#000` | el papel y la tinta, sin cremas ni grises |
| Celeste `#76bde6` | fondo de Color; sale de su óleo azul |
| Naranja `#d9480f` | solo el foco de teclado |

Las obras van sin marco ni tarjeta, recortadas por su silueta. Los colores fuertes los ponen ellas.

## Qué hice sobre las obras

- Las 27 imágenes de `originales/` son de su Instagram (@kauldi.adrian); el nombre de cada archivo es el código de la
  publicación.
- La versión **en tinta de la acuarela de la portada no es una obra suya**: la saqué de la acuarela terminada.
- Las tintas están vectorizadas a partir de la foto (nítidas a cualquier tamaño, pero es una interpretación del trazo).
- El calado está recortado pieza por pieza desde una sola foto.
- Las frases son de sus publicaciones, con tildes y signos corregidos; alguna está recortada.

## Falta de Claudia

- Su visto bueno para pintar, separar y recortar obras de esta manera.
- Fotos originales en alta: las de Instagram tienen 1080 px de ancho.
- Confirmar fichas. «Inspirada en el poeta Manuel J. Castilla» sale de una etiqueta, «En ella viven insondables seres» es
  una frase suya que hoy figura como título, y al óleo azul le faltan las medidas. No hay años: Instagram muestra la
  fecha de publicación, no la de la obra.
- Correo u otro contacto (hoy solo está Instagram).
- Quedó afuera su serie de ciudades en grafito. También las publicaciones más viejas: sin cuenta, Instagram muestra solo
  las últimas 24.
