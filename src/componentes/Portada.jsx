import { useEffect, useRef, useState } from 'react';
import { ruta } from '../datos/obras.js';
import { crearAcuarela } from '../acuarela/acuarela.js';

const IMAGENES = {
  tinta: ruta('portada-tinta.webp'),
  color: ruta('portada-color.webp'),
  silueta: ruta('portada-silueta.webp'),
};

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

export default function Portada() {
  const lienzo = useRef(null);
  const agua = useRef(null);
  const anterior = useRef(null);
  const [cubierto, setCubierto] = useState(0);
  const [listo, setListo] = useState(false);
  const [sinLienzo, setSinLienzo] = useState(false);

  useEffect(() => {
    let vivo = true;
    let motor;
    crearAcuarela(lienzo.current, IMAGENES, (c) => vivo && setCubierto(c))
      .then((a) => {
        if (!vivo) return a?.destruir();
        if (!a) return setSinLienzo(true);
        motor = agua.current = a;
        setListo(true);
        const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
        PRIMERAS.forEach(([x, y, alcance, t]) => a.gota(x, y, alcance, calma ? 0 : t));
        if (calma) a.quieto();
      })
      .catch(() => vivo && setSinLienzo(true));
    return () => {
      vivo = false;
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

  const peso = Math.round(100 + Math.min(1, cubierto / 0.9) * 800);

  return (
    <header className="portada">
      <nav className="menu" aria-label="Secciones">
        <a href="#blanco-y-negro">Blanco y negro</a>
        <a href="#color">Color</a>
        <a href="#contacto">Contacto</a>
        <a href="#muestra">Entrar a la muestra</a>
      </nav>

      <h1 className="portada__nombre" style={{ fontWeight: sinLienzo ? 900 : peso }}>
        <span>Claudia</span> <span>Adrián</span>
      </h1>

      <div className="portada__obra">
        {sinLienzo ? (
          <img src={IMAGENES.color} alt="" />
        ) : (
          <canvas
            ref={lienzo}
            className={listo ? 'listo' : ''}
            role="img"
            aria-label="Acuarela de Claudia Adrián: una cara dormida entre hojas, ramas, semillas y animales. La línea de tinta se va llenando de color."
            onPointerMove={alMover}
            onPointerDown={(e) => mojar(e, 75)}
          />
        )}
      </div>

      {!sinLienzo && (
        <p className="portada__pista">
          {cubierto > 0.8 ? (
            <button type="button" onClick={() => agua.current?.secar()}>
              Volver a la tinta
            </button>
          ) : (
            'Pasá por el dibujo para pintarlo'
          )}
        </p>
      )}
    </header>
  );
}
