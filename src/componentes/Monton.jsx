import { useRef, useState } from 'react';
import piezas from '../datos/piezas.json';
import { ruta } from '../datos/obras.js';

const PROPORCION = 1080 / 853;

// De dónde viene cada pieza: se aleja del centro del montón, con un giro propio y siempre igual.
const salidas = piezas.map((p, i) => {
  const cx = p.x + p.w / 2 - 50;
  const cy = p.y + (p.w * (p.al / p.an) * PROPORCION) / 2 - 50;
  const azar = (n) => ((Math.sin((i + 1) * n) * 43758.5453) % 1 + 1) % 1;
  return {
    '--dx': `${(cx * (0.55 + azar(12.9) * 0.5)).toFixed(1)}cqw`,
    '--dy': `${((cy * 0.75 + 12) * (0.5 + azar(78.2) * 0.7)).toFixed(1)}cqw`,
    '--giro': `${((azar(37.7) - 0.5) * 130).toFixed(0)}deg`,
    '--fin': `${(70 + azar(5.3) * 30).toFixed(0)}%`, // cada pieza llega a su lugar en otro momento
  };
});

/** El calado que se arma al bajar. `children` va debajo del texto. */
export default function Monton({ children }) {
  const caja = useRef(null);
  const alfas = useRef([]);
  const arrastre = useRef(null);
  const orden = useRef(piezas.length);
  const [corridas, setCorridas] = useState({}); // id → [x, y] en píxeles

  // Mapa de transparencia de una pieza, para agarrar la madera y no el aire de alrededor.
  // Se calcula recién cuando el mouse le pasa por encima: en el teléfono no hace falta nunca.
  function alfaDe(img) {
    const i = img.dataset.i;
    if (alfas.current[i] || !img.naturalWidth) return alfas.current[i];
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = Math.max(1, Math.round((64 * img.naturalHeight) / img.naturalWidth));
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, c.width, c.height);
    return (alfas.current[i] = { w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data });
  }

  function piezaEn(x, y) {
    // De arriba hacia abajo: a igual altura, la última de la lista es la que se ve encima
    const imgs = [...caja.current.querySelectorAll('img')].reverse().sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0));
    for (const img of imgs) {
      const r = img.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
      const a = alfaDe(img);
      if (!a) continue; // todavía no bajó
      const px = Math.min(a.w - 1, Math.floor(((x - r.left) / r.width) * a.w));
      const py = Math.min(a.h - 1, Math.floor(((y - r.top) / r.height) * a.h));
      if (a.d[(py * a.w + px) * 4 + 3] > 90) return img;
    }
    return null;
  }

  function tomar(e) {
    if (e.pointerType === 'touch') return; // en el teléfono, el dedo desplaza la página
    const img = piezaEn(e.clientX, e.clientY);
    if (!img) return;
    e.preventDefault();
    caja.current.setPointerCapture(e.pointerId);
    const [x, y] = corridas[img.dataset.id] ?? [0, 0];
    img.style.zIndex = ++orden.current;
    img.classList.add('en-mano');
    arrastre.current = { img, x: e.clientX - x, y: e.clientY - y };
    caja.current.style.cursor = 'grabbing';
  }
  function mover(e) {
    const a = arrastre.current;
    if (!a) {
      if (e.pointerType !== 'touch') caja.current.style.cursor = piezaEn(e.clientX, e.clientY) ? 'grab' : '';
      return;
    }
    a.img.style.transform = `translate(${e.clientX - a.x}px, ${e.clientY - a.y}px)`;
    a.fin = [e.clientX - a.x, e.clientY - a.y];
  }
  function soltar() {
    const a = arrastre.current;
    arrastre.current = null;
    if (!a) return;
    a.img.classList.remove('en-mano');
    caja.current.style.cursor = 'grab';
    if (a.fin) setCorridas((c) => ({ ...c, [a.img.dataset.id]: a.fin }));
  }

  function rearmar() {
    caja.current.querySelectorAll('img').forEach((img) => (img.style.zIndex = ''));
    setCorridas({});
  }

  const movido = Object.keys(corridas).length > 0;

  return (
    <div className="monton">
      <div
        ref={caja}
        className="monton__caja"
        role="img"
        aria-label="Formas caladas en madera y pintadas: hojas, ramas, una semilla, un caracol y un pájaro que encajan en un montón."
        onPointerDown={tomar}
        onPointerMove={mover}
        onPointerUp={soltar}
        onPointerCancel={soltar}
      >
        {piezas.map((p, i) => {
          const c = corridas[p.id];
          return (
            <img
              key={p.id}
              data-i={i}
              data-id={p.id}
              sizes={`(max-width: 47.99rem) ${(p.w * 1.08).toFixed(1)}vw, ${(p.w * 0.504).toFixed(1)}rem`}
              srcSet={`${ruta(`piezas/chicas/${p.id}.webp`)} ${Math.round(p.an / 2)}w, ${ruta(`piezas/${p.id}.webp`)} ${p.an}w`}
              src={ruta(`piezas/${p.id}.webp`)}
              width={p.an}
              height={p.al}
              alt=""
              draggable="false"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.w}%`,
                transform: c ? `translate(${c[0]}px, ${c[1]}px)` : undefined,
                ...salidas[i],
              }}
            />
          );
        })}
      </div>
      <div className="monton__texto">
        <blockquote>
          En una extensa lista de proyectos siempre por hacer, aparecen estos pequeños montones de natura que&nbsp;amo.
        </blockquote>
        <p className="ficha">Estudio de formas caladas en MDF</p>
        <p className="monton__pista">
          {movido ? (
            <button type="button" onClick={rearmar}>
              Volver a armarlo
            </button>
          ) : (
            'Las piezas se pueden mover'
          )}
        </p>
        {children}
      </div>
    </div>
  );
}
