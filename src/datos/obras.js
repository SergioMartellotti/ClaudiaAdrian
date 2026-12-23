// Textos y datos tomados de las publicaciones de Claudia en Instagram (@kauldi.adrian).
// Las frases entre comillas son suyas; solo se corrigieron tildes y signos.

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

export const tintas = {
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
    ficha: 'Serie Negra, detalle. Tinta sobre papel',
  },
  fugacidad: {
    archivo: 'fugacidad.svg', ancho: 2625, alto: 1936,
    alt: 'Dibujo en tinta: un pájaro, una luna, una rama y una flor unidos por una sola línea.',
    ficha: '«Fugacidad», el dibujo del que nació la Serie Negra',
  },
};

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

export const oleos = [
  {
    archivo: 'esta-tierra-es-hermosa.webp', ancho: 1620, alto: 1353, ocupa: ['90vw', 'min(53rem, 60vw)'],
    alt: 'Óleo en naranjas y marrones: una selva de hojas, ramas, peces y caracoles.',
    ficha: 'De la serie «Esta tierra es hermosa». Óleo sobre tela, 100\u00a0×\u00a0120\u00a0cm',
  },
  {
    archivo: 'insondables-seres.webp', ancho: 1620, alto: 1620, ocupa: ['90vw', 'min(44rem, 60vw)'],
    alt: 'Óleo en azules y verdes: una maraña de hojas, pájaros y ramas alrededor de un tronco.',
    ficha: '«En ella viven insondables seres». Óleo',
  },
];
