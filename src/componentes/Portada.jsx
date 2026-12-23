import { useEffect, useRef, useState } from 'react';
import { capas, ruta } from '../datos/obras.js';
import { crearAcuarela } from '../acuarela/acuarela.js';

const ALT = 'Acuarela de Claudia Adrián: una cara dormida entre hojas, ramas, semillas y animales.';
const tactil = matchMedia('(pointer: coarse)').matches;

// Primeras gotas, solas: [x, y, alcance, segundo en que caen]. Pintan cerca de la mitad
// y paran ahí, entre la tinta y el color. El resto lo riega quien mira.
const PRIMERAS = [
  [0.165, 0.565, 60, 0.7],
  [0.52, 0.42, 70, 1.5],
  [0.46, 0.75, 70, 2.5],
  [0.64, 0.27, 75, 3.4],
  [0.1, 0.36, 60, 4.2],
  [0.92, 0.66, 70, 5.0],
  [0.71, 0.45, 60, 5.8],
];

// El nombre engorda con la pintura, de 100 a 900, en 80 pasos. No va gradual porque cada peso nuevo
// obliga al navegador a rearmar la letra: 60 veces por segundo le ocupaba medio procesador a un teléfono.
const PASOS = 80;
const pasoDe = (cubierto) => Math.round(Math.min(1, cubierto / 0.9) * PASOS);

export default function Portada() {
  const lienzo = useRef(null);
  const agua = useRef(null);
  const anterior = useRef(null);
  const [paso, setPaso] = useState(0);
  const [listo, setListo] = useState(false);
  const [sinLienzo, setSinLienzo] = useState(false);

  useEffect(() => {
    let vivo = true;
    let motor;
    let gotas = [];
    crearAcuarela(lienzo.current, capas, (cubierto) => vivo && setPaso(pasoDe(cubierto)))
      .then((a) => {
        if (!vivo) return a?.destruir();
        if (!a) return setSinLienzo(true);
        motor = agua.current = a;
        setListo(true);
        const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (calma) {
          PRIMERAS.forEach(([x, y, alcance]) => a.gota(x, y, alcance));
          a.quieto();
        } else gotas = PRIMERAS.map(([x, y, alcance, t]) => setTimeout(() => a.gota(x, y, alcance), t * 1000));
      })
      .catch(() => vivo && setSinLienzo(true));
    return () => {
      vivo = false;
      gotas.forEach(clearTimeout);
      motor?.destruir();
    };
  }, []);

  function mojar(e, alcance) {
    const r = lienzo.current.getBoundingClientRect();
    agua.current?.gota((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, alcance);
  }
  function alMover(e) {
    const p = anterior.current;
    if (p && Math.hypot(e.clientX - p[0], e.clientY - p[1]) < 14) return;
    anterior.current = [e.clientX, e.clientY];
    mojar(e, 34);
  }

  return (
    <div className="portada">
      <h1 className="portada__nombre" style={{ fontWeight: sinLienzo ? 900 : 100 + paso * 10 }}>
        <span>Claudia</span> <span>Adrián</span>
      </h1>

      <div className={'portada__obra' + (sinLienzo ? ' portada__obra--foto' : '')}>
        {sinLienzo ? (
          <img src={capas.color} alt={ALT} />
        ) : (
          <canvas
            ref={lienzo}
            className={listo ? 'listo' : ''}
            role="img"
            aria-label={ALT + ' La línea de tinta se va llenando de color.'}
            onPointerMove={alMover}
            onPointerDown={(e) => mojar(e, 75)}
          />
        )}
      </div>

      <div className="portada__texto">
        <p className="portada__oficio">Artista visual. Tintas, acuarelas, óleos y formas caladas.</p>
        {!sinLienzo && (
          <p className="portada__pista">
            {paso > pasoDe(0.8) ? (
              <button type="button" onClick={() => agua.current?.secar()}>
                Volver a la tinta
              </button>
            ) : tactil ? (
              'Pasá el dedo por el dibujo para pintarlo'
            ) : (
              'Pasá por el dibujo para pintarlo'
            )}
          </p>
        )}
      </div>
    </div>
  );
}
