import { useEffect, useState } from 'react';
import { series } from '../datos/series.js';
import { enlace, irA } from '../ruta.js';
import AMuestra from './AMuestra.jsx';

const PESTANAS = [...series, { id: 'curriculum', nombre: 'Currículum' }];

/** El menú: una pestaña por serie. Se corre al bajar, para no tapar las obras, y vuelve al subir o al llegar
    con el teclado. En el inicio no lleva el nombre: ya está, enorme, en la portada. */
export default function Cabecera({ pagina }) {
  const [estado, setEstado] = useState('arriba'); // 'arriba', 'oculta' o 'suelta'

  useEffect(() => {
    let antes = scrollY;
    if (antes > 8) setEstado('suelta'); // se recargó a mitad de página o se volvió con Atrás
    function alDesplazar() {
      const y = scrollY;
      if (y > 8 && Math.abs(y - antes) < 6) return; // ni un temblor del dedo ni el rebote del final la mueven
      setEstado(y <= 8 ? 'arriba' : y > antes ? 'oculta' : 'suelta');
      antes = y;
    }
    addEventListener('scroll', alDesplazar, { passive: true });
    return () => removeEventListener('scroll', alDesplazar);
  }, []);

  return (
    <header className={`cabecera cabecera--${estado}`}>
      <nav aria-label="Principal">
        {pagina && (
          <a className="cabecera__nombre" href={enlace()}>
            Claudia Adrián
          </a>
        )}
        <span className="cabecera__pestanas">
          {PESTANAS.map(({ id, nombre }) => (
            <a key={id} href={enlace(id)} aria-current={pagina === id ? 'page' : undefined} onClick={() => pagina === id && scrollTo({ top: 0 })}>
              {nombre}
            </a>
          ))}
        </span>
        <a className="cabecera__contacto" href="#contacto" onClick={irA('contacto')}>
          Contacto
        </a>
      </nav>
      <AMuestra className="boton" aria-label="Entrar a la muestra">
        <span className="largo">Entrar a la muestra</span>
        <span className="corto">Muestra</span>
      </AMuestra>
    </header>
  );
}
