// El plano de la muestra: una sala por serie. Medidas en metros.
//
//   hall (z 0 a 8) │ 1, Serie Negra (z -0,3 a -9,3) │ 2, Color (z -9,6 a -22,6) │ 3, Gestaciones y Mosaicos (z -22,9 a -31,9)
//
// Cada pared se mira de frente: x va de izquierda a derecha desde su centro, y va desde el piso.
// Las obras están ampliadas para que se lean en la sala: en la ficha va la medida verdadera.

import { acuarelas, aguas, gestaciones, oleos, tintas, totems, triptico } from '../datos/obras.js';

export const ALTO = 4.2;
export const VANO = { medio: 1.3, alto: 3 }; // las puertas
export const PUERTAS = [-0.15, -9.45, -22.75]; // z de cada puerta, sobre el eje x = 0
/** El hall y las salas, en el orden de `datos/series.js`. `primera`: la obra por la que empieza cada una. */
export const SALAS = [
  { x: 6, desde: 8, hasta: 0, primera: 'selva' },
  { x: 5, desde: -0.3, hasta: -9.3, primera: 'selva' },
  { x: 6, desde: -9.6, hasta: -22.6, primera: 'primavera' },
  { x: 5, desde: -22.9, hasta: -31.9, primera: 'gestaciones-uno' },
];

const BLANCO = '#ffffff';
const CELESTE = '#76bde6';

/** Lo que la obra ya trae de `datos/obras.js`. */
const deObra = (t) => ({ img: t.archivo, r: t.ancho / t.alto, ficha: t.ficha, alt: t.alt });
const tinta = (t, extra) => ({ tipo: 'papel', marco: '#0b0b0b', ...deObra(t), ...extra });
const acuarela = (t, extra) => ({ tipo: 'papel', ventana: true, marco: '#0b0b0b', aire: 0.1, y: 1.75, alto: 1.35, ...deObra(t), ...extra });
const oleo = (t, extra) => ({ tipo: 'oleo', y: 1.8, alto: 1.7, ...deObra(t), ...extra });
const [dormida, azul, primavera, camino] = aguas;

/** Boceto: hoja de 12 × 17 cm, ampliada, con paspartú y marco fino. */
const AMPLIADO = 2.2;
const HOJA = [0.12 * AMPLIADO, 0.17 * AMPLIADO];
function boceto(t, id, x) {
  const r = t.ancho / t.alto;
  const alto = Math.min(HOJA[1] * 0.92, (HOJA[0] * 0.9) / r); // el dibujo, con un poco de papel alrededor
  return tinta(t, { id, x, y: 1.6, alto, hoja: HOJA, pista: { mouse: 'Acercate más con la rueda.', dedo: 'Acercate más pellizcando.' } });
}

/** Tabique bajo para las obras chicas, para que no se pierdan en una pared grande. */
export const TABIQUE = { x: 2.95, z: -8.6, ancho: 2.8, alto: 2.6, grosor: 0.16 };
/** La peana del bloque de madera. */
export const PEANA = { x: -4.1, z: -31, lado: 0.5, alto: 1 };
/** Lo que está parado en el piso y no se atraviesa. */
export const ESTORBOS = [
  { x: TABIQUE.x, z: TABIQUE.z - TABIQUE.grosor / 2, ancho: TABIQUE.ancho, fondo: TABIQUE.grosor },
  { x: PEANA.x, z: PEANA.z, ancho: PEANA.lado, fondo: PEANA.lado },
];

export const paredes = [
  // Hall
  {
    id: 'frente', x: 0, z: 0, giro: 0, ancho: 12, color: BLANCO, vano: true,
    textos: [
      { solo: 'ancha', texto: ['Claudia', 'Adrián'], peso: 400, x: -4.55, y: 3.15, ancho: 2.85, alto: 0.84 },
      { solo: 'alta', texto: ['Claudia Adrián'], peso: 400, x: -1.62, y: 3.94, ancho: 3.24, alto: 1 },
      { solo: 'ancha', texto: ['Tintas, acuarelas,', 'óleos y formas caladas'], peso: 400, x: 1.75, y: 0.95, cuerpo: 0.2, alto: 1.2 },
    ],
  },
  { id: 'hall-izq', x: -6, z: 4, giro: 90, ancho: 8, color: BLANCO },
  { id: 'hall-der', x: 6, z: 4, giro: -90, ancho: 8, color: BLANCO },
  { id: 'hall-fondo', x: 0, z: 8, giro: 180, ancho: 12, color: BLANCO },

  // Sala 1: Serie Negra
  {
    id: 's1-izq', x: -5, z: -4.8, giro: 90, ancho: 9, color: BLANCO,
    obras: [
      { ...deObra(tintas.selva), id: 'selva', tipo: 'mural', ficha: 'Detalle ampliado sobre el muro. Tinta sobre papel', x: 0, y: 2.1, alto: 3.5 },
    ],
  },
  {
    // Las dos a la misma escala: 1 m = 3,4 m
    id: 's1-der', x: 5, z: -4.8, giro: -90, ancho: 9, color: BLANCO,
    obras: [
      tinta(tintas.jardin, { id: 'jardin', x: -1.35, y: 1.8, alto: 1.39, aire: 0.24 }),
      tinta(tintas.corona, { id: 'corona', x: 1.85, y: 1.7, alto: 0.8, aire: 0.14 }),
    ],
  },
  {
    id: 'tabique', x: TABIQUE.x, z: TABIQUE.z, giro: 0, ancho: TABIQUE.ancho, alto: TABIQUE.alto, grosor: TABIQUE.grosor, color: BLANCO,
    obras: [
      boceto(tintas.brazo, 'brazo', -0.91),
      boceto(tintas.nido, 'nido', -0.08),
      boceto(tintas.perfil, 'perfil', 0.75),
    ],
  },
  {
    id: 's1-fondo', x: 0, z: -9.3, giro: 0, ancho: 10, color: BLANCO, vano: true,
    textos: [
      { texto: ['Serie', 'Negra'], peso: 100, x: -4.6, y: 3.72, ancho: 2.05, alto: 0.86 },
      {
        texto: ['Las formas nacen de un juego de líneas', 'entrecruzadas que afloran de pensamientos', 'idos y juguetones.'],
        peso: 400, x: -4.52, y: 1.28, cuerpo: 0.165, alto: 1.25,
      },
    ],
    bultos: [{ x: TABIQUE.x, w: TABIQUE.ancho, h: TABIQUE.alto }], // la sombra que le hace el tabique
  },
  {
    id: 's1-frente', x: 0, z: -0.3, giro: 180, ancho: 10, color: BLANCO, vano: true,
    textos: [{ texto: ['¿Qué será que uno piensa', 'cuando no piensa?'], peso: 100, x: -1.25, y: 3.93, ancho: 2.5, alto: 1.05 }], // sobre la puerta
    obras: [tinta(tintas.fugacidad, { id: 'fugacidad', pie: 90, x: 3.05, y: 1.65, alto: 0.78, aire: 0.08 })],
  },

  // Sala 2: Color
  {
    // Los dos calados, a los lados de la puerta
    id: 's2-fondo', x: 0, z: -22.6, giro: 0, ancho: 12, color: CELESTE, vano: true,
    textos: [{ texto: ['Color'], peso: 900, x: -0.79, y: 4.05, cuerpo: 0.96, alto: 1 }], // sobre la puerta
    obras: [
      {
        id: 'triptico', tipo: 'calados', x: -3.65, y: 1.95, alto: 2.4, r: 1.02, ficha: triptico,
        alt: 'Tres figuras altas caladas en madera: hojas, ramas, frutos, un pájaro y un personaje de casco azul.',
        partes: [
          { img: totems.izq.archivo, r: totems.izq.ancho / totems.izq.alto, x: -0.99, y: -0.26, alto: 1.84 },
          { img: totems.centro.archivo, r: totems.centro.ancho / totems.centro.alto, x: 0, y: 0, alto: 2.4 },
          { img: totems.der.archivo, r: totems.der.ancho / totems.der.alto, x: 0.99, y: -0.09, alto: 2.06 },
        ],
      },
      {
        id: 'monton', tipo: 'papel', relieve: true, img: 'calado-otono.webp', r: 1728 / 1365, x: 3.5, y: 1.9, alto: 2, marco: '#ffffff', aire: 0.2,
        ficha: 'Estudio de formas caladas en MDF',
        alt: 'Formas caladas en madera y pintadas: hojas, ramas, una semilla, un caracol y un pájaro que encajan en un montón.',
      },
    ],
  },
  {
    // La serie de acuarelas con línea de tinta: todas a la misma altura
    id: 's2-izq', x: -6, z: -16.1, giro: 90, ancho: 13, color: CELESTE,
    obras: [
      acuarela(primavera, { id: 'primavera', x: -4.1 }),
      {
        ...acuarela(dormida, { id: 'acuarela', x: -1.22 }), ventana: false, img: null, agua: true, r: 2160 / 1470,
        pista: { mouse: 'Pasá por encima para pintarla.', dedo: 'Pasá el dedo para pintarla.' },
        alt: 'Acuarela: una cara dormida entre hojas, ramas, semillas y animales. La línea se llena de color.',
      },
      acuarela(camino, { id: 'verde', x: 1.65 }),
      acuarela(azul, { id: 'azul', x: 4.16, alto: 1.6 }),
    ],
  },
  {
    // Los óleos, a la misma escala (1 m = 1,7 m). Del de 2010 falta la medida
    id: 's2-der', x: 6, z: -16.1, giro: -90, ancho: 13, color: CELESTE,
    obras: [
      oleo(oleos[0], { id: 'insondables', x: -4.8, canto: '#3d6f86' }),
      oleo(oleos[1], { id: 'oleo-2010', x: -1.6, alto: 1.5, canto: '#8a6420' }),
      oleo(oleos[2], { id: 'amarillo', x: 1.6, canto: '#b98a1c' }),
      oleo(oleos[3], { id: 'tierra', x: 4.62, canto: '#a4571a' }),
    ],
  },
  {
    id: 's2-frente', x: 0, z: -9.6, giro: 180, ancho: 12, color: CELESTE, vano: true,
    textos: [{ texto: ['La naturaleza,', 'inspiración infinita.'], peso: 800, x: -1.2, y: 3.93, ancho: 2.4, alto: 1.05 }], // sobre la puerta
    obras: [
      { ...deObra(acuarelas.vegetal), id: 'vegetal', tipo: 'papel', x: -3.6, y: 1.8, alto: 1.8, marco: '#ffffff', aire: 0.12 },
      { ...deObra(acuarelas.vida), id: 'vida', tipo: 'papel', x: 3.6, y: 1.8, alto: 1.8, marco: '#ffffff', aire: 0.12 },
    ],
  },

  // Sala 3: Gestaciones y Mosaicos
  {
    // Al final del eje de las puertas: se ve desde la entrada
    id: 's3-fondo', x: 0, z: -31.9, giro: 0, ancho: 10, color: BLANCO,
    textos: [
      { texto: ['Gestaciones'], crece: true, x: -1.15, y: 4, ancho: 2.3, alto: 1 }, // sobre la obra
      {
        texto: ['La naturaleza es el núcleo', 'estético; modificado,', 'inventado, mezclado con', 'un simbolismo lúdico', 'y traducido en un', 'lenguaje propio.'],
        peso: 400, x: 2.35, y: 2.62, cuerpo: 0.2, alto: 1.25,
      },
    ],
    obras: [{ ...deObra(gestaciones.uno), id: 'gestaciones-uno', tipo: 'papel', x: 0, y: 1.85, alto: 2.1, marco: '#ffffff', aire: 0.1 }],
    bultos: [{ x: PEANA.x, w: PEANA.lado + 0.1, h: PEANA.alto + 0.3 }],
  },
  {
    // Las dos a la misma escala: 1 m = 4,2 m
    id: 's3-der', x: 5, z: -27.4, giro: -90, ancho: 9, color: BLANCO,
    obras: [
      { ...deObra(gestaciones.verde), id: 'gestaciones-verde', tipo: 'papel', x: -1.45, y: 1.75, alto: 1.47, marco: '#0b0b0b', aire: 0.08 },
      { ...deObra(gestaciones.amarilla), id: 'gestaciones-amarilla', tipo: 'papel', x: 1.45, y: 1.75, alto: 0.92, marco: '#0b0b0b', aire: 0.08 },
    ],
  },
  {
    id: 's3-izq', x: -5, z: -27.4, giro: 90, ancho: 9, color: BLANCO,
    textos: [{ texto: ['Mosaicos'], peso: 400, x: -0.8, y: 3.5, ancho: 1.7, alto: 1 }], // sobre la obra
    obras: [
      {
        id: 'mosaicos', tipo: 'mosaico', img: 'mosaicos.webp', r: 1, x: 0.05, y: 1.8, alto: 1.9, canto: '#a87c50',
        ficha: 'De la serie Mosaicos. Acrílico y lápiz sobre MDF, 2020',
        alt: 'Cuatro placas de madera con un mismo dibujo en negro, blanco y marrón: una flor, una luna, una cadena, hojas y un moño.',
      },
    ],
    bultos: [{ x: -27.4 - PEANA.z, w: PEANA.lado + 0.1, h: PEANA.alto + 0.3 }],
  },
  { id: 's3-frente', x: 0, z: -22.9, giro: 180, ancho: 10, color: BLANCO, vano: true },
];

/** Obras que no van en la pared. El bloque está en el rincón, con las dos caras que se conocen hacia la sala:
    de las otras no hay foto, y ahí no se llegan a ver. */
export const exentas = [
  {
    id: 'bloque', tipo: 'bloque', img: 'bloque.webp', x: PEANA.x, z: PEANA.z, lado: 0.42, giro: 45, picado: 0.44,
    ficha: 'Sin título. Acrílico y lápiz sobre bloque de madera, 2022',
    alt: 'Un cubo de madera pintado de blanco, con dibujos en negro y marrón que pasan de una cara a la otra.',
  },
];

/** El orden de la visita (Anterior / Siguiente): se recorre cada sala en ronda. */
export const RECORRIDO = [
  'selva', 'brazo', 'nido', 'perfil', 'jardin', 'corona',
  'primavera', 'acuarela', 'verde', 'azul', 'triptico', 'monton', 'insondables', 'oleo-2010', 'amarillo', 'tierra', 'vegetal', 'vida',
  'gestaciones-uno', 'gestaciones-verde', 'gestaciones-amarilla', 'mosaicos', 'bloque',
  'fugacidad',
];
