// Textos y datos tomados del dossier de Claudia (diciembre de 2026) y de sus publicaciones en Instagram
// (@kauldi.adrian). Las frases son suyas; solo se corrigieron tildes y signos.

const carpeta = import.meta.env.BASE_URL + 'obras/';
export const ruta = (archivo) => carpeta + archivo;

/** Una foto que está en dos tamaños: la de `chicas/` alcanza para el teléfono y las pantallas comunes.
    `ocupa` es el ancho con el que se ve en el teléfono y en la compu: con eso el navegador elige. */
export const foto = ({ archivo, ancho, alto, chica = 1024, ocupa, alt }) => ({
  sizes: `(max-width: 47.99rem) ${ocupa[0]}, ${ocupa[1]}`,
  srcSet: `${ruta('chicas/' + archivo)} ${chica}w, ${ruta(archivo)} ${ancho}w`,
  src: ruta(archivo),
  width: ancho,
  height: alto,
  alt,
});

/** Las capas de la acuarela que se pinta, en la portada y en la muestra. En el teléfono alcanza con la mitad del tamaño.
    El corte es el mismo que el de la precarga de index.html: con otro, se bajarían los dos tamaños. */
const capa = (n) => ruta((matchMedia('(max-width: 47.99rem)').matches ? 'chicas/' : '') + n);
export const capas = { tinta: capa('portada-tinta.webp'), color: capa('portada-color.webp'), silueta: capa('portada-silueta.webp') };

export const instagram = 'https://www.instagram.com/kauldi.adrian/';
export const correo = 'clauadrian@hotmail.com';

// ── Serie Negra ──
export const tintas = {
  jardin: {
    archivo: 'serie-negra-2014.webp', ancho: 1571, alto: 1290, ocupa: ['90vw', 'min(50rem, 56vw)'],
    alt: 'Dibujo en tinta: un monte de hojas, plumas, ramas, un pájaro de un solo ojo, una flor abierta y tramas muy finas.',
    ficha: 'Tinta china sobre papel, 50\u00a0×\u00a070\u00a0cm, 2014',
  },
  corona: {
    archivo: 'tinta-2017.svg', ancho: 3765, alto: 2845,
    alt: 'Dibujo en tinta: una cabellera, una corona negra, una cara de perfil con pestañas y formas de tramas unidas por una misma línea.',
    ficha: 'Sin título. Tinta sobre papel, 30\u00a0×\u00a040\u00a0cm, 2017',
  },
  brazo: {
    archivo: 'tinta-brazo.svg', ancho: 2830, alto: 3573,
    alt: 'Dibujo en tinta: una forma curva llena de tramas, un brazo que se alza y una hoja.',
    ficha: 'Tinta china sobre papel, pequeño formato',
  },
  nido: {
    archivo: 'tinta-nido.svg', ancho: 2300, alto: 3031,
    alt: 'Dibujo en tinta: un nido de círculos, una rama rayada y semillas sueltas.',
    ficha: 'Tinta china sobre papel, 12\u00a0×\u00a017\u00a0cm',
  },
  perfil: {
    archivo: 'tinta-perfil.svg', ancho: 2178, alto: 2883,
    alt: 'Dibujo en tinta: un perfil humano que sale de un tronco rayado, con escamas y semillas.',
    ficha: 'Tinta china sobre papel, 12\u00a0×\u00a017\u00a0cm',
  },
  selva: {
    archivo: 'serie-negra-selva.svg', ancho: 3240, alto: 2489,
    alt: 'Dibujo en tinta muy poblado: ramas, hojas, ojos y animales entrelazados.',
    ficha: 'Detalle. Tinta sobre papel',
  },
  fugacidad: {
    archivo: 'fugacidad.svg', ancho: 2625, alto: 1936,
    alt: 'Dibujo en tinta: un pájaro, una luna, una rama y una flor unidos por una sola línea.',
    ficha: '«Fugacidad», el dibujo del que nació la Serie Negra',
  },
};

// ── Color ──
export const totems = {
  izq: {
    archivo: 'triptico-izq.webp', ancho: 289, alto: 1386, chica: 214, ocupa: ['18vw', '8rem'],
    alt: 'Pieza calada: un brote rosa, una hoja verde, una hoja marfil y un fruto rojo, uno sobre otro.',
  },
  centro: {
    archivo: 'triptico-centro.webp', ancho: 650, alto: 1580, chica: 421, ocupa: ['43vw', '20rem'],
    alt: 'Pieza calada: una rama abraza a un personaje de casco azul y pico verde, con hojas y frutos.',
  },
  der: {
    archivo: 'triptico-der.webp', ancho: 303, alto: 1618, chica: 192, ocupa: ['20vw', '8rem'],
    alt: 'Pieza calada: un pájaro amarillo con cresta rosa sobre una semilla roja, una rama marfil y una hoja verde.',
  },
};

export const triptico = 'Sin título. Tríptico en MDF calado, acrílico y lápiz, 50\u00a0×\u00a060\u00a0cm, 2016';

export const acuarelas = {
  vegetal: {
    archivo: 'montoncito-vegetal.webp', ancho: 1800, alto: 1274, ocupa: ['90vw', 'min(62rem, 70vw)'],
    alt: 'Acuarela: ramas, hojas, manos, un pájaro y un pez amontonados en ocres, naranjas y amarillos.',
    ficha: '«Montoncito vegetal». Acuarela sobre papel, 24\u00a0×\u00a032\u00a0cm',
  },
  vida: {
    archivo: 'late-la-vida.webp', ancho: 1800, alto: 1374, ocupa: ['90vw', 'min(58rem, 66vw)'],
    alt: 'Acuarela: dos caras dormidas entre flores, ramas verdes, estrellas y frutos.',
    ficha: 'Inspirada en el poeta Manuel J. Castilla',
  },
};

/** Las acuarelas con línea de tinta, de a dos por fila. */
export const aguas = [
  {
    archivo: 'portada-color.webp', ancho: 2160, alto: 1470, chica: 1080, ocupa: ['90vw', 'min(54rem, 62vw)'],
    alt: 'Acuarela: una cara dormida entre hojas, ramas, semillas y animales.',
    ficha: 'Acuarela y tinta',
  },
  {
    archivo: 'acuarela-azul.webp', ancho: 840, alto: 1079, chica: 797, ocupa: ['90vw', 'min(29rem, 33vw)'],
    alt: 'Acuarela en azules, verdes y violetas: una cara dormida entre ramas, hojas, flores y una mano rosada.',
    ficha: 'Acuarela y tinta',
  },
  {
    archivo: 'montoncito-primavera.webp', ancho: 1080, alto: 1080, ocupa: ['90vw', 'min(41rem, 47vw)'],
    alt: 'Acuarela: una cara de ojo entrecerrado entre una rama magenta, hojas amarillas, una sandía y semillas.',
    ficha: '«Pequeño montoncito con aroma a primavera». Acuarela y tinta',
  },
  {
    archivo: 'camino-verde.webp', ancho: 1080, alto: 1080, ocupa: ['90vw', 'min(41rem, 47vw)'],
    alt: 'Acuarela en verdes y amarillos: hojas, ramas, semillas, un pájaro y un pez entrelazados.',
    ficha: 'Acuarela y tinta, detalle',
  },
];

export const oleos = [
  {
    archivo: 'insondables-seres.webp', ancho: 1620, alto: 1620, ocupa: ['90vw', 'min(44rem, 60vw)'],
    alt: 'Óleo en azules y verdes: una maraña de hojas, pájaros y ramas alrededor de un tronco.',
    ficha: 'Sin título. Óleo sobre tela, 100\u00a0×\u00a0100\u00a0cm, 2009',
  },
  {
    archivo: 'oleo-2010.webp', ancho: 1592, alto: 994, ocupa: ['90vw', 'min(56rem, 62vw)'],
    alt: 'Óleo en ocres y marrones: hojas de otoño, ramas, caracoles, una mano y una cara de perfil enredados a lo ancho.',
    ficha: 'Sin título. Óleo sobre tela, 2010',
  },
  {
    archivo: 'oleo-amarillo.webp', ancho: 1216, alto: 1216, ocupa: ['90vw', 'min(44rem, 60vw)'],
    alt: 'Óleo sobre fondo amarillo: ramas, hojas verdes, frutos, una mano y pájaros enredados en una planta que cuelga.',
    ficha: 'Óleo, 100\u00a0×\u00a0100\u00a0cm',
  },
  {
    archivo: 'esta-tierra-es-hermosa.webp', ancho: 1620, alto: 1353, ocupa: ['90vw', 'min(53rem, 60vw)'],
    alt: 'Óleo en naranjas y marrones: una selva de hojas, ramas, peces y caracoles.',
    ficha: 'De la serie «Esta tierra es hermosa». Óleo sobre tela, 100\u00a0×\u00a0120\u00a0cm',
  },
];

// ── Gestaciones ──
export const gestaciones = {
  uno: {
    archivo: 'gestaciones-uno.webp', ancho: 1800, alto: 1784, ocupa: ['90vw', 'min(46rem, 56vw)'],
    alt: 'Un círculo apretado de hojas, ojos, pájaros, semillas y manos, en blanco y negro sobre papel madera.',
    ficha: '«Gestaciones I». Acrílico sobre papel madera, 2024',
  },
  amarilla: {
    archivo: 'gestaciones-amarilla.webp', ancho: 1539, alto: 1539, ocupa: ['90vw', 'min(46rem, 56vw)'],
    alt: 'Acuarela redonda en amarillos, azules y rojos: una nube, un pan sobre una mano, una cara de un solo ojo y plumas.',
    ficha: '«Gestaciones II». Acuarela y lápiz sobre papel, 22\u00a0×\u00a022\u00a0cm, 2025',
  },
  verde: {
    archivo: 'gestaciones-verde.webp', ancho: 1291, alto: 1291, ocupa: ['90vw', 'min(46rem, 56vw)'],
    alt: 'Acuarela redonda en verdes, turquesas y ocres: pájaros, hojas, una mano que señala, frutos y piedras.',
    ficha: '«Gestaciones II». Acuarela sobre papel, 35\u00a0×\u00a035\u00a0cm, 2026',
  },
};
