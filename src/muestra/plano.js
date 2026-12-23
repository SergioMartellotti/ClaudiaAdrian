// El plano de la muestra. Medidas en metros.
//
//   hall (z 0 a 8) │ sala 1, Blanco y negro (z -0,3 a -9,3) │ sala 2, Color (z -9,6 a -19,6)
//
// Cada pared se mira de frente: x va de izquierda a derecha desde su centro, y va desde el piso.
// Las obras están ampliadas para que se lean en la sala: en la ficha va la medida verdadera.

import { tintas } from '../datos/obras.js';

export const ALTO = 4.2;
export const VANO = { medio: 1.3, alto: 3 }; // las dos puertas
export const PUERTAS = [-0.15, -9.45]; // z de cada puerta, sobre el eje x = 0
export const SALAS = [
  { x: 6, desde: 8, hasta: 0 },
  { x: 5, desde: -0.3, hasta: -9.3 },
  { x: 6, desde: -9.6, hasta: -19.6 },
];

const BLANCO = '#ffffff';
const CELESTE = '#76bde6';

const tinta = (t, extra) => ({ tipo: 'papel', img: t.archivo, r: t.ancho / t.alto, ficha: t.ficha, alt: t.alt, marco: '#0b0b0b', ...extra });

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

  // Sala 1: Blanco y negro
  {
    id: 's1-izq', x: -5, z: -4.8, giro: 90, ancho: 9, color: BLANCO,
    obras: [
      {
        id: 'selva', tipo: 'mural', img: tintas.selva.archivo, r: tintas.selva.ancho / tintas.selva.alto, alt: tintas.selva.alt,
        ficha: 'Serie Negra, detalle ampliado sobre el muro. Tinta sobre papel', x: 0, y: 2.1, alto: 3.5,
      },
    ],
  },
  {
    // La serie de acuarelas: las tres a la misma altura
    id: 's1-der', x: 5, z: -4.8, giro: -90, ancho: 9, color: BLANCO,
    obras: [
      {
        id: 'primavera', tipo: 'papel', ventana: true, img: 'montoncito-primavera.webp', r: 1, x: -2.5, y: 1.75, alto: 1.35, marco: '#0b0b0b', aire: 0.1,
        ficha: '«Pequeño montoncito con aroma a primavera». Acuarela y tinta',
        alt: 'Acuarela: una cara de ojo entrecerrado entre una rama magenta, hojas amarillas, una sandía y semillas.',
      },
      {
        id: 'acuarela', tipo: 'papel', agua: true, r: 2160 / 1470, x: 0.2, y: 1.75, alto: 1.35, marco: '#0b0b0b', aire: 0.1,
        ficha: 'Acuarela y tinta', pista: { mouse: 'Pasá por encima para pintarla.', dedo: 'Pasá el dedo para pintarla.' },
        alt: 'Acuarela: una cara dormida entre hojas, ramas, semillas y animales. La línea se llena de color.',
      },
      {
        id: 'verde', tipo: 'papel', ventana: true, img: 'camino-verde.webp', r: 1, x: 2.84, y: 1.75, alto: 1.35, marco: '#0b0b0b', aire: 0.1,
        ficha: 'Acuarela y tinta, detalle',
        alt: 'Acuarela en verdes y amarillos: hojas, ramas, semillas, un pájaro y un pez entrelazados.',
      },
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
      { texto: ['Blanco', 'y negro'], peso: 100, x: -4.6, y: 3.72, ancho: 2.7, alto: 0.86 },
      {
        texto: ['Las formas nacen de un juego de líneas', 'entrecruzadas que afloran de pensamientos', 'idos y juguetones.'],
        peso: 400, x: -4.52, y: 1.28, cuerpo: 0.165, alto: 1.25,
      },
    ],
    bulto: { x: TABIQUE.x, w: TABIQUE.ancho, h: TABIQUE.alto }, // la sombra que le hace el tabique
  },
  {
    id: 's1-frente', x: 0, z: -0.3, giro: 180, ancho: 10, color: BLANCO, vano: true,
    textos: [{ texto: ['¿Qué será que uno piensa', 'cuando no piensa?'], peso: 100, x: -1.25, y: 3.93, ancho: 2.5, alto: 1.05 }], // sobre la puerta
    obras: [
      {
        // Sigue la serie de acuarelas, a la vuelta de la esquina
        id: 'azul', tipo: 'papel', ventana: true, img: 'acuarela-azul.webp', r: 840 / 1079, x: -3.15, y: 1.75, alto: 1.6, marco: '#0b0b0b', aire: 0.1,
        ficha: 'Acuarela y tinta',
        alt: 'Acuarela en azules, verdes y violetas: una cara dormida entre ramas, hojas, flores y una mano rosada.',
      },
      tinta(tintas.fugacidad, { id: 'fugacidad', pie: 70, x: 3.05, y: 1.65, alto: 0.78, aire: 0.08 }),
    ],
  },

  // Sala 2: Color
  {
    id: 's2-fondo', x: 0, z: -19.6, giro: 0, ancho: 12, color: CELESTE,
    textos: [
      { texto: ['Color'], peso: 900, x: -5.6, y: 3.5, ancho: 3.1, alto: 0.8 },
      {
        texto: ['En una extensa lista', 'de proyectos siempre', 'por hacer, aparecen', 'estos pequeños montones', 'de natura que amo.'],
        peso: 800, x: 2.75, y: 2.1, cuerpo: 0.255, alto: 1.12,
      },
    ],
    obras: [
      {
        id: 'monton', tipo: 'papel', relieve: true, img: 'calado-otono.webp', r: 1728 / 1365, x: 0, y: 1.9, alto: 2, marco: '#ffffff', aire: 0.2,
        ficha: 'Estudio de formas caladas en MDF',
        alt: 'Formas caladas en madera y pintadas: hojas, ramas, una semilla, un caracol y un pájaro que encajan en un montón.',
      },
    ],
  },
  {
    id: 's2-izq', x: -6, z: -14.6, giro: 90, ancho: 10, color: CELESTE,
    textos: [{ texto: ['La naturaleza,', 'inspiración', 'infinita.'], peso: 900, x: -4.3, y: 2.35, cuerpo: 0.47, alto: 1 }],
    obras: [
      {
        id: 'triptico', tipo: 'calados', x: 1.35, y: 1.95, alto: 2.4, r: 1.02, ficha: 'Tríptico de formas caladas, técnica mixta',
        alt: 'Tres figuras altas caladas en madera: hojas, ramas, frutos, un pájaro y un personaje de casco azul.',
        partes: [
          { img: 'triptico-izq.webp', r: 289 / 1386, x: -0.99, y: -0.26, alto: 1.84 },
          { img: 'triptico-centro.webp', r: 650 / 1580, x: 0, y: 0, alto: 2.4 },
          { img: 'triptico-der.webp', r: 303 / 1618, x: 0.99, y: -0.09, alto: 2.06 },
        ],
      },
    ],
  },
  {
    // Los óleos, los tres a la misma escala (1 m = 1,7 m). De «insondables» falta la medida: va como el amarillo
    id: 's2-der', x: 6, z: -14.6, giro: -90, ancho: 10, color: CELESTE,
    obras: [
      {
        id: 'insondables', tipo: 'oleo', img: 'insondables-seres.webp', r: 1, x: -3, y: 1.8, alto: 1.7, canto: '#3d6f86',
        ficha: '«En ella viven insondables seres». Óleo',
        alt: 'Óleo en azules y verdes: una maraña de hojas, pájaros y ramas alrededor de un tronco.',
      },
      {
        id: 'amarillo', tipo: 'oleo', img: 'oleo-amarillo.webp', r: 1, x: -0.35, y: 1.8, alto: 1.7, canto: '#b98a1c',
        ficha: 'Óleo, 100\u00a0×\u00a0100\u00a0cm',
        alt: 'Óleo sobre fondo amarillo: ramas, hojas verdes, frutos, una mano y pájaros enredados en una planta que cuelga.',
      },
      {
        id: 'tierra', tipo: 'oleo', img: 'esta-tierra-es-hermosa.webp', r: 1620 / 1353, x: 2.47, y: 1.8, alto: 1.7, canto: '#a4571a',
        ficha: 'De la serie «Esta tierra es hermosa». Óleo sobre tela, 100\u00a0×\u00a0120\u00a0cm',
        alt: 'Óleo en naranjas y marrones: una selva de hojas, ramas, peces y caracoles.',
      },
    ],
  },
  {
    id: 's2-frente', x: 0, z: -9.6, giro: 180, ancho: 12, color: CELESTE, vano: true,
    obras: [
      {
        id: 'vegetal', tipo: 'papel', img: 'montoncito-vegetal.webp', r: 1800 / 1274, x: -3.6, y: 1.8, alto: 1.8, marco: '#ffffff', aire: 0.12,
        ficha: '«Montoncito vegetal». Acuarela sobre papel, 24\u00a0×\u00a032\u00a0cm',
        alt: 'Acuarela: ramas, hojas, manos, un pájaro y un pez amontonados en ocres, naranjas y amarillos.',
      },
      {
        id: 'vida', tipo: 'papel', img: 'late-la-vida.webp', r: 1800 / 1374, x: 3.6, y: 1.8, alto: 1.8, marco: '#ffffff', aire: 0.12,
        ficha: 'Inspirada en el poeta Manuel J. Castilla',
        alt: 'Acuarela: dos caras dormidas entre flores, ramas verdes, estrellas y frutos.',
      },
    ],
  },
];

/** El orden de la visita (Anterior / Siguiente): se recorre cada sala en ronda. */
export const RECORRIDO = ['selva', 'brazo', 'nido', 'perfil', 'primavera', 'acuarela', 'verde', 'azul', 'monton', 'insondables', 'amarillo', 'tierra', 'vegetal', 'vida', 'triptico', 'fugacidad'];
