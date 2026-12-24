import { useEffect, useRef, useState } from 'react';
import { correo, instagram } from '../datos/obras.js';
import { series } from '../datos/series.js';
import { enlace } from '../ruta.js';
import { exentas, paredes, RECORRIDO, SALAS } from './plano.js';
import { iniciarVisita } from './visita.js';
import Espera from './Espera.jsx';
import './muestra.css';

const OBRAS = Object.fromEntries([...paredes.flatMap((p) => p.obras ?? []), ...exentas].map((o) => [o.id, o]));
const tactil = matchMedia('(pointer: coarse)').matches;

/** La muestra: una sala por serie. `alFallar` se llama si no hay 3D. */
export default function Muestra({ alFallar }) {
  const caja = useRef(null);
  const lienzo = useRef(null);
  const visita = useRef(null);
  const [avance, setAvance] = useState(0);
  const [lista, setLista] = useState(false);
  const [lugar, setLugar] = useState({ obra: null, sala: 0 });

  useEffect(() => caja.current.focus({ preventScroll: true }), []);

  useEffect(() => {
    let vivo = true;
    iniciarVisita(lienzo.current, {
      alAvanzar: (a) => vivo && setAvance(a),
      alMirar: (obra, sala) => {
        if (!vivo) return;
        setLugar((l) => (l.obra === obra && l.sala === sala ? l : { obra, sala }));
      },
    })
      .then((v) => {
        if (!vivo) return v.destruir();
        visita.current = v;
        if (import.meta.env.DEV) window.__v = v; // para probar recorridos desde la consola
        setLista(true);
      })
      .catch((e) => {
        console.error(e);
        if (vivo) alFallar();
      });
    return () => {
      vivo = false;
      visita.current?.destruir();
      visita.current = null;
    };
  }, [alFallar]);

  const { obra, sala } = lugar;
  const o = OBRAS[obra];
  const n = RECORRIDO.indexOf(obra);
  const enHall = sala === 0 && !o;
  const ver = (id) => visita.current?.ver(id);
  const vecina = (d) => {
    if (n >= 0) return RECORRIDO[(n + d + RECORRIDO.length) % RECORRIDO.length];
    return SALAS[sala].primera;
  };

  return (
    <main className="muestra" ref={caja} tabIndex={-1}>
      <h1 className="oculto">La muestra de Claudia Adrián</h1>
      <canvas
        ref={lienzo}
        className={lista ? 'lista' : ''}
        role="img"
        aria-label={o ? o.alt : 'Muestra de Claudia Adrián: una sala blanca con la Serie Negra, una celeste con las obras en color y, al fondo, otra blanca con las Gestaciones y los Mosaicos.'}
      />

      {!lista && <Espera avance={avance} />}

      <header className="muestra__menu">
        <nav aria-label="Salas">
          {series.map(({ id, nombre }, i) => (
            <button key={id} type="button" onClick={() => visita.current?.entrar(i + 1)} aria-current={sala === i + 1 || undefined}>
              {nombre}
            </button>
          ))}
          <button type="button" className="muestra__contacto" onClick={() => ver('fugacidad')}>
            Contacto
          </button>
        </nav>
        <a href={enlace()} aria-label="Ver como página">
          <span className="largo">Ver como página</span>
          <span className="corto">Página</span>
        </a>
      </header>

      {lista && (
        <div className="muestra__pie">
          <div className="cartel" aria-live="polite">
            {o ? (
              <>
                <p>{o.ficha}</p>
                {o.pista && <p>{tactil ? o.pista.dedo : o.pista.mouse}</p>}
                {obra === 'fugacidad' && (
                  <p>
                    Claudia Adrián, licenciada en Artes Visuales de la UNA. <a href={`mailto:${correo}`}>{correo}</a>,{' '}
                    <a href={instagram} target="_blank" rel="noreferrer">
                      Instagram
                    </a>
                  </p>
                )}
              </>
            ) : (
              <p>
                {tactil
                  ? 'Tocá una obra para acercarte o el piso para caminar. Deslizá para mirar alrededor.'
                  : 'Tocá una obra para acercarte o el piso para caminar. Arrastrá para mirar alrededor, o usá las flechas.'}
              </p>
            )}
          </div>
          <div className="muestra__paso">
            {n >= 0 && (
              <button key="antes" type="button" className="boton" onClick={() => ver(vecina(-1))}>
                Anterior
              </button>
            )}
            {/* Es siempre el mismo botón, aunque cambie el texto: así el teclado no pierde el lugar */}
            <button key="sigue" type="button" className="boton" onClick={() => (enHall ? visita.current?.entrar(1) : ver(vecina(1)))}>
              {enHall ? 'Entrar' : n >= 0 ? 'Siguiente' : 'Recorrer las obras'}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
