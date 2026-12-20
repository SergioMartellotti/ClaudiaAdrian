import { useEffect, useRef, useState } from 'react';
import { instagram } from '../datos/obras.js';
import { paredes, RECORRIDO } from './plano.js';
import { iniciarVisita } from './visita.js';
import './muestra.css';

const OBRAS = Object.fromEntries(paredes.flatMap((p) => p.obras ?? []).map((o) => [o.id, o]));
const tactil = matchMedia('(pointer: coarse)').matches;

/** La muestra: una sala para las tintas y otra para el color. `alFallar` se llama si no hay 3D. */
export default function Muestra({ alFallar }) {
  const lienzo = useRef(null);
  const visita = useRef(null);
  const [avance, setAvance] = useState(0);
  const [lista, setLista] = useState(false);
  const [lugar, setLugar] = useState({ obra: null, sala: 0 });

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
  const ver = (id) => visita.current?.ver(id);
  const vecina = (d) => {
    if (n >= 0) return RECORRIDO[(n + d + RECORRIDO.length) % RECORRIDO.length];
    return sala === 2 ? 'monton' : 'selva';
  };

  return (
    <div className="muestra">
      <canvas
        ref={lienzo}
        className={lista ? 'lista' : ''}
        role="img"
        aria-label={o ? o.alt : 'Muestra de Claudia Adrián: una sala blanca con tintas y, detrás, una sala celeste con obras en color.'}
      />

      {!lista && (
        <p className="muestra__espera" role="status">
          Colgando las obras, {Math.round(avance * 100)} %
        </p>
      )}

      <header className="muestra__menu">
        <nav aria-label="Salas">
          <button type="button" onClick={() => visita.current?.entrar(1)} aria-current={sala === 1 || undefined}>
            Blanco y negro
          </button>
          <button type="button" onClick={() => visita.current?.entrar(2)} aria-current={sala === 2 || undefined}>
            Color
          </button>
          <button type="button" onClick={() => ver('fugacidad')}>
            Contacto
          </button>
        </nav>
        <a href="#pagina" aria-label="Ver como página">
          <span>Ver como página</span>
        </a>
      </header>

      {lista && (
        <div className="muestra__pie">
          {o ? (
            <section className="cartel" aria-live="polite">
              <p>{o.ficha}</p>
              {o.pista && <p>{o.pista}</p>}
              {obra === 'fugacidad' && (
                <p>
                  Claudia Adrián, licenciada en Artes Visuales de la UNA. Buenos Aires.{' '}
                  <a href={instagram} target="_blank" rel="noreferrer">
                    Escribile por Instagram
                  </a>
                </p>
              )}
            </section>
          ) : (
            <p className="muestra__ayuda">
              {tactil
                ? 'Tocá una obra para acercarte o el piso para caminar. Deslizá para mirar alrededor.'
                : 'Tocá una obra para acercarte o el piso para caminar. Arrastrá para mirar alrededor.'}
            </p>
          )}
          <div className="muestra__paso">
            {sala === 0 && !o ? (
              <button type="button" className="boton" onClick={() => visita.current.entrar(1)}>
                Entrar
              </button>
            ) : (
              <>
                {n >= 0 && (
                  <button type="button" className="boton" onClick={() => ver(vecina(-1))}>
                    Anterior
                  </button>
                )}
                <button type="button" className="boton" onClick={() => ver(vecina(1))}>
                  {n >= 0 ? 'Siguiente' : 'Recorrer las obras'}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
