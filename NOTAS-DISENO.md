# Claudia Adrián: notas de diseño

## La muestra

Al abrir el sitio se entra a la página. La exposición en 3D está en `#muestra`, desde «Entrar a la muestra» en el
menú o desde la foto de la sala, antes del pie. «Ver como página» vuelve arriba de todo; el botón Atrás del navegador,
adonde se estaba. Si el equipo no puede mostrar 3D, se vuelve sola a la página.

- **Para verla:** `npm run dev`, o la configuración `claudia-adrian` de `webs/.claude/launch.json` (puerto 5390).
- **El plano:** un hall blanco con su nombre y una sala por serie, una detrás de la otra: Serie Negra (blanca), Color
  (celeste) y Gestaciones con los Mosaicos (blanca). Las puertas están alineadas: desde la entrada ya se ve, al fondo de
  todo, «Gestaciones I». El calado de otoño va entero y enmarcado: las piezas que se desarman quedan solo en la página.
- **Cómo se recorre:** tocar una obra para pararse enfrente, tocar el piso para caminar, arrastrar para mirar alrededor,
  rueda o teclado (flechas y WASD) para avanzar, y «Anterior» / «Siguiente» para la visita en orden.
- **Se puede tocar:** la acuarela se pinta en su marco. Usa el mismo programa de dibujo que la portada (`PINTURA`, en
  `src/acuarela/acuarela.js`), directo sobre el cuadro: copiada desde un lienzo aparte, en Edge no se pintaba nunca.
- **Cada obra se ve entera:** la distancia se calcula según la ventana, en cualquier pantalla. Con menos de 768 px de
  alto (teléfono acostado, notebooks) el cartel va en una línea, y `frenteA` guarda 150 px para el menú y el cartel. Si
  una obra lleva un cartel más largo, se le suma lugar con `pie` en `plano.js`, como en «Fugacidad».
- **Mientras carga** se ve la foto de la entrada con «Colgando las obras, 45 %». Las dos fotos (`public/muestra/`) son
  capturas de la propia muestra recién abierta y sin menús: `entrada.webp` a 2592 × 1080 y `entrada-alta.webp` a
  1106 × 1400. La misma foto invita a entrar desde la página. Si cambia el hall, hay que volver a sacarlas.
- **Serie Negra:** el mural, los tres bocetos en su tabique, las tintas de 2014 y 2017 y, sobre la puerta de entrada,
  «Fugacidad».
- **Color:** la serie de acuarelas a la izquierda (la segunda es la que se pinta), los cuatro óleos a la derecha, el
  tríptico y el calado de otoño a los lados de la puerta del fondo, y los dos montoncitos junto a la de entrada. Las fotos
  de «primavera» y la verde están recortadas en Instagram: para verlas completas hace falta una foto nueva.
- **Gestaciones y Mosaicos:** la de papel madera al fondo, las dos acuarelas redondas a la derecha y los Mosaicos a la
  izquierda. Los Mosaicos y el bloque de madera están **solo en la muestra**, porque ahí se ve que tienen cuerpo: los
  cuatro mosaicos son placas sueltas con su espesor, y el bloque es un cubo sobre una peana. Del bloque hay foto de dos
  caras y la tapa; las otras dos quedan contra el rincón, lisas.
- **Tamaños:** las obras están ampliadas para que se lean en la sala, y la ficha da la medida verdadera. Los bocetos de
  12 × 17 cm van a algo más del doble (`AMPLIADO`), en un tabique hecho a su medida. Los óleos comparten escala: 1 m real
  son 1,7 m en la sala (del de 2010 falta la medida). Lo mismo entre sí las tintas de 2014 y 2017 y las dos Gestaciones
  redondas. El detalle de la selva va como mural, y la ficha lo aclara.
- **La luz** está pintada en las paredes (focos, sombras, esquinas) y el piso refleja de verdad. Solo se dibuja un cuadro
  nuevo cuando algo cambia.
- **Peso:** los mapas de luz van a 85 píxeles por metro (300 en el tabique), las tintas a 2048 px como máximo (1500 en el
  teléfono) y, en el teléfono, las fotos salen de `public/obras/chicas/`: copias de 1024 px. Si se cambia o se agrega
  una foto a la muestra, hay que hacer también su copia chica.
- **Si el teléfono suelta el 3D** (pasa cuando la página queda en segundo plano), se arma de nuevo sola al volver, en la
  muestra y en la portada, con lo que ya estaba pintado.

Para mover, agregar o cambiar obras, todo está en `src/muestra/plano.js` (medidas en metros). `sala.js` construye las
salas y `visita.js` maneja la caminata. Una sala nueva se suma ahí: una entrada en `SALAS`, su puerta en `PUERTAS`, sus
paredes y el orden de la visita en `RECORRIDO`. Usa la librería `three`.

# La página

Un inicio y una pestaña por serie, pedido de Claudia (diciembre de 2026). React + Vite.
Para verlo: `npm run dev` dentro de la carpeta (o la configuración `claudia-adrian` de `webs/.claude/launch.json`,
puerto 5390).

| Dirección | Qué tiene |
| --- | --- |
| `#/` | portada, una o dos obras de cada serie, la invitación a la muestra y un resumen del currículum |
| `#/serie-negra` | la tinta de 2014, los tres bocetos, la de 2017 y el detalle de la selva |
| `#/color` | tríptico, el montón que se arma, montoncitos, acuarelas y óleos |
| `#/gestaciones` | las tres Gestaciones |
| `#/curriculum` | presentación, formación y exposiciones |
| `#muestra` | la exposición en 3D |

- **Para sumar una serie:** agregarla en `src/datos/series.js` (sale sola en los dos menús), hacer su página en
  `src/paginas/`, anotarla en `PAGINAS` (`App.jsx`) y armarle su sala en `plano.js`, en el mismo orden.
- Las fichas y las obras están en `src/datos/obras.js`; el currículum, en `src/datos/curriculum.js`.
- El botón Atrás vuelve a la misma altura (`src/ruta.js`). Un link del menú siempre empieza arriba.
- El menú se corre al bajar para no tapar las obras y vuelve al subir. En el teléfono va en dos renglones: así se ven
  todas las pestañas sin un botón que las esconda.

## La idea

Claudia dibuja lo mismo con dos manos: la tinta en blanco y negro y el color naturalista. La página no las separa en dos
galerías: muestra que **la misma obra vive en tinta y en color, y que el agua la pasa de una a la otra**.

- **Portada:** su acuarela de la cara dormida, separada en línea y color. Siete gotas pintan más o menos la mitad y
  paran; el resto lo pinta quien pasa el mouse (o toca, en el teléfono). El agua respeta la línea: llena cada forma hasta
  el contorno, como en el papel.
- **El nombre engorda con el color:** pasa de trazo de pluma a letra maciza según cuánto dibujo está pintado, en 80
  pasos.
- **Gestaciones** toma los dos extremos de la letra: la palabra empieza en trazo de pluma y termina maciza
  (`Creciente.jsx`). En el inicio, las dos acuarelas redondas van del mismo tamaño.
- **De la tinta al color:** en el inicio, después de la Serie Negra, lo único celeste es la aguada que hay detrás de la palabra
  «Color». Empieza con borde de acuarela y se aclara hasta volver al papel. La obra de al lado y todo lo que sigue van
  sobre blanco.
- **Los montones:** su calado de otoño está separado en piezas que se amontonan al bajar. Con el mouse se pueden
  mover. Se agarra siempre la pieza que se ve arriba. Se termina de armar justo cuando se lo ve entero. En
  computadora, «Color» y el texto van en una columna y el montón en otra, sin pisarse con ningún zoom; la letra del
  título se calcula para llenar su columna.

## Letra y color

Una sola familia, **Truculenta** (Omnibus-Type, argentina), en sus dos extremos: 100 para la tinta, 900 para el color.

| Color | Uso |
| --- | --- |
| Blanco `#fff` y negro `#000` | el papel y la tinta, sin cremas ni grises |
| Celeste `#76bde6` | la aguada detrás de «Color» y la sala Color de la muestra; sale de su óleo azul |
| Naranja `#d9480f` | solo el foco de teclado |
| Amarillo `#f2b705` | lo que se señala con el mouse y el texto elegido |

Las obras van sin marco ni tarjeta, recortadas por su silueta y siempre sobre blanco. Los colores fuertes los ponen ellas.

**La aguada** es una sola imagen, `public/obras/aguada-celeste.webp`, dibujada por programa (no es obra de Claudia). Se mide
con la letra del título (`--letra`, en `.color`), así la acompaña en cualquier pantalla: en compu es una mancha alrededor de
la palabra y en el teléfono va de borde a borde. La sección le guarda lugar arriba (0,52 de la letra; 0,58 en su página) y abajo (0,2), para
que no toque ni la obra ni el texto.

## Tamaño de las obras

En la portada, el dibujo entra entero y no toca el nombre: `--pie` (en `.portada`) es el lugar que se guarda para las
letras, 0,85 de su cuerpo. Con el teléfono acostado o una ventana muy baja, el nombre pasa a dos renglones a la izquierda
y el dibujo queda a la derecha. Los márgenes esquivan la cámara del teléfono.

Cada obra se mide por el alto de la ventana (`--tope`, 78 %), así entra entera con su ficha en cualquier monitor. En
ventanas anchas y bajas (más de 37:20) el texto pasa al costado de la obra. Para verlas más grandes o más chicas,
alcanza con cambiar `--tope` en `styles.css`.

En el inicio, Serie Negra y Gestaciones entran enteras en una pantalla: título, obra, ficha y link ocupan un 85 % del alto
de la ventana. Todo sale de `--letra` y `--tope` en `.tinta`, y de `--letra` y el ancho de `.gesta__redonda`. En el
teléfono parado van a lo ancho, una cosa debajo de la otra.

En pantallas de más de 1440 px la página entera se arma en un marco de 1440 px centrado, portada incluida: `--vw`
es el 1 % de ese marco y reemplaza a `vw` en todas las medidas, así letras, márgenes y obras crecen juntos. La Serie
Negra va de borde a borde del marco. El ancho del marco es `0.9rem` en `--vw` y `90rem` en `--fuera`.

## Fotos en dos tamaños

`foto()`, en `src/datos/obras.js`, le da al navegador la foto grande y la de `public/obras/chicas/`, y él elige. Las
piezas del montón hacen lo mismo con `public/obras/piezas/chicas/` (la mitad del tamaño). Al cambiar una foto hay que
cambiar las dos. Las capas de la portada están también en la precarga de `index.html`, con el mismo corte de 48rem.

## Para compartir

- `public/favicon.svg` y `public/icono.png` son una pieza de su calado de otoño, el pez rojo, sobre el celeste.
- `public/compartir.jpg` (1200 × 630) es la portada a medio pintar: es lo que aparece al pasar el link por WhatsApp.
- La dirección del sitio está escrita en cuatro lugares de `index.html`. Con dominio propio hay que cambiarla ahí y en
  la `base` de `vite.config.js`.

## Qué se probó y se descartó

- **Abrir el sitio en la muestra:** se entra a la página, y la muestra es un paso más.
- **Toda la sección Color sobre fondo celeste**, con una aguada que la abría y otra que la cerraba: el celeste quedó solo
  detrás del título.
- **Los óleos en la misma fila** y los textos arriba de las obras: van uno debajo del otro, y las fichas siempre abajo.
- **«Blanco y negro» como nombre:** todas esas tintas son de la Serie Negra, así que la sección se llama así.
- **Las dos Gestaciones del inicio en su proporción real** (22 y 35 cm): una quedaba mucho más chica.
- **Títulos gigantes en el inicio** para Serie Negra y Gestaciones: no dejaban ver la obra entera.
- **Una pestaña para los Mosaicos:** por ahora hay una sola foto, y en la muestra 3D lucen más.
- **El montón que se desarma dentro de la muestra:** ahí va entero y enmarcado, como un cuadro.
- **Que el nombre engorde de forma continua:** cada peso nuevo obliga al navegador a rearmar la letra, y le ocupaba medio
  procesador a un teléfono.

## Qué hice sobre las obras

- En `originales/` hay 27 imágenes de su Instagram (@kauldi.adrian), con el código de la publicación como nombre, y dos
  que pasó Sergio: `acuarela-azul.webp` y `oleo-amarillo-100x100.jpg`.
- **Del dossier en PDF que pasó Claudia** (diciembre de 2026) salen las Gestaciones, los Mosaicos, el bloque, el óleo de
  2010, las tintas de 2014 y 2017, el currículum, el correo y varias fichas. El PDF no está en la carpeta del sitio.
- A las dos Gestaciones redondas les saqué el tono y la sombra del papel, para que queden sobre blanco. Los cuatro
  mosaicos están enderezados y juntados en `mosaicos.webp`, y las caras del bloque, en `bloque.webp` (izquierda, derecha y
  tapa).
- La versión **en tinta de la acuarela de la portada no es una obra suya**: la saqué de la acuarela terminada.
- Las tintas están vectorizadas a partir de la foto (nítidas a cualquier tamaño, pero es una interpretación del trazo).
- El calado está recortado pieza por pieza desde una sola foto. A los calados, al tríptico y a las piezas les saqué el
  filo blanco que quedaba del fondo de la foto.
- **PROVISORIO:** la foto de la acuarela de Castilla (`late-la-vida.webp`) está cortada en Instagram. Tres puntas que
  terminaban en línea recta las cerré con un borde irregular. Con la foto entera hay que deshacerlo.
- Las frases son de sus publicaciones, con tildes y signos corregidos; alguna está recortada.

## Falta de Claudia

- Su visto bueno para pintar, separar y recortar obras de esta manera.
- Fotos originales en alta: las de Instagram tienen 1080 px de ancho. Las que más falta hacen son las dos que salieron
  cortadas: la de Castilla y la de la portada, que termina de golpe a la derecha.
- **Medidas:** «Gestaciones I», Mosaicos, el bloque, el óleo de 2010 y la acuarela de Castilla. **Años:** las acuarelas,
  el óleo amarillo, «Esta tierra es hermosa» y los bocetos.
- **Dudas del currículum**, que quedaron como ella las escribió: «Taller de la Rivera» (¿Ribera?), «El Chaja» (¿Chajá?),
  «Taller de Arte Inclan» (¿Inclán?) y «San Fernando, Tigre». Se corrigió «Palais de Glass» por «Palais de Glace».
- **Teléfono:** está en el dossier, pero no se publica hasta que ella diga que sí. El correo sí está.
- Más fotos de los Mosaicos, si quiere que tengan su pestaña, y un retrato para el currículum.
- Quedó afuera su serie de ciudades en grafito. También las publicaciones más viejas: sin cuenta, Instagram muestra solo
  las últimas 24.
