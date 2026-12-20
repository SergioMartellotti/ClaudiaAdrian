// Textos y datos tomados de las publicaciones de Claudia en Instagram (@kauldi.adrian).
// Las frases entre comillas son suyas; solo se corrigieron tildes y signos.

const carpeta = import.meta.env.BASE_URL + 'obras/';
export const ruta = (archivo) => carpeta + archivo;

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
    ficha: 'Tinta china sobre papel, 12 × 17 cm',
  },
  perfil: {
    archivo: 'tinta-perfil.svg', ancho: 2178, alto: 2883,
    alt: 'Dibujo en tinta: un perfil humano que sale de un tronco rayado, con escamas y semillas.',
    ficha: 'Tinta china sobre papel, 12 × 17 cm',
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
