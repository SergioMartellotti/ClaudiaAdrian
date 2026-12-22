# Claudia Adrián: notas de diseño

## La muestra

Al abrir el sitio se entra a la página. La exposición en 3D está en `#muestra`, desde «Entrar a la muestra» en el
menú; «Ver como página» vuelve. Si el equipo no puede mostrar 3D, se vuelve sola a la página.

- **Para verla:** `npm run dev`, o la configuración `claudia-adrian` de `webs/.claude/launch.json` (puerto 5390).
- **El plano:** un hall blanco con su nombre, la sala de las tintas y, detrás, la sala celeste del color. Las puertas están
  alineadas: desde la entrada ya se ve al fondo el calado de otoño, entero y enmarcado. Las piezas que se desarman quedan solo en la
  página.
- **Cómo se recorre:** tocar una obra para pararse enfrente, tocar el piso para caminar, arrastrar para mirar alrededor,
  rueda o teclado (flechas y WASD) para avanzar, y «Anterior» / «Siguiente» para la visita en orden.
- **Se puede tocar:** la acuarela se pinta en su marco.
- **Cada obra se ve entera:** la distancia se calcula según la ventana, en cualquier pantalla.
- **La sala Blanco y negro** va de la tinta al color: el mural de la Serie Negra, los tres bocetos y la serie de
  acuarelas (la del medio es la que se pinta), que sigue con la azul a la vuelta de la esquina. Las fotos de «primavera» y la verde están recortadas en Instagram: para verlas
  completas hace falta una foto nueva.
- **Tamaños:** las obras están ampliadas para que se lean en la sala, y la ficha da la medida verdadera. Los bocetos de
  12 × 17 cm van a algo más del doble (`AMPLIADO`), en un tabique hecho a su medida. Los tres óleos comparten escala: 1 m
  real son 1,7 m en la sala; de «insondables seres» falta la medida. La Serie Negra va como mural, y la ficha lo aclara.
- **La luz** está pintada en las paredes (focos, sombras, esquinas) y el piso refleja de verdad. Solo se dibuja un cuadro
  nuevo cuando algo cambia.
- **Peso:** los mapas de luz van a 85 píxeles por metro (300 en el tabique), las tintas a 2048 px como máximo (1500 en el
  teléfono) y, en el teléfono, las fotos salen de `public/obras/chicas/`: copias de 1024 px. Si se cambia o se agrega
  una foto a la muestra, hay que hacer también su copia chica.

Para mover, agregar o cambiar obras, todo está en `src/muestra/plano.js` (medidas en metros). `sala.js` construye las
salas y `visita.js` maneja la caminata. Usa la librería `three`.

# La página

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
  Se termina de armar justo cuando se lo ve entero. En computadora, «Color» y el texto van en una columna y el montón
  en otra, sin pisarse con ningún zoom; la letra del título se calcula para llenar su columna.

## Letra y color

Una sola familia, **Truculenta** (Omnibus-Type, argentina), en sus dos extremos: 100 para la tinta, 900 para el color.

| Color | Uso |
| --- | --- |
| Blanco `#fff` y negro `#000` | el papel y la tinta, sin cremas ni grises |
| Celeste `#76bde6` | fondo de Color; sale de su óleo azul |
| Naranja `#d9480f` | solo el foco de teclado |

Las obras van sin marco ni tarjeta, recortadas por su silueta. Los colores fuertes los ponen ellas.

## Tamaño de las obras

Cada obra se mide por el alto de la ventana (`--tope`, 78 %), así entra entera con su ficha en cualquier monitor. En
ventanas anchas y bajas (más de 37:20) el texto pasa al costado de la obra. Para verlas más grandes o más chicas,
alcanza con cambiar `--tope` en `styles.css`.

En pantallas de más de 1440 px la página entera se arma en un marco de 1440 px centrado, portada incluida: `--vw`
es el 1 % de ese marco y reemplaza a `vw` en todas las medidas, así letras, márgenes y obras crecen juntos. Lo que va
de borde a borde (la Serie Negra, la acuarela de Castilla) llega al borde del marco; solo el fondo celeste sigue
hasta el borde de la ventana. El ancho del marco es `0.9rem` en `--vw` y `90rem` en `--fuera`.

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
