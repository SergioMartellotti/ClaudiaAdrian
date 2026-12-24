import { gestaciones, tintas } from '../datos/obras.js';
import { resumen } from '../datos/curriculum.js';
import { enlace } from '../ruta.js';
import Portada from '../componentes/Portada.jsx';
import Obra from '../componentes/Obra.jsx';
import Monton from '../componentes/Monton.jsx';
import Creciente from '../componentes/Creciente.jsx';
import Invitacion from '../componentes/Invitacion.jsx';

/** El inicio: la portada y una o dos obras de cada serie, con el link a la serie entera. */
export default function Inicio() {
  return (
    <>
      <Portada />

      <section className="tinta" aria-labelledby="t-tinta">
        <h2 id="t-tinta" className="tinta__titulo">
          Serie <span>Negra</span>
        </h2>
        <Obra obra={tintas.brazo} className="tinta__brazo" />
        <div className="tinta__frase">
          <blockquote>
            <p>Las formas nacen de un juego de líneas entrecruzadas que afloran de pensamientos idos y juguetones.</p>
            <p>¿Qué será que uno piensa cuando no piensa?</p>
          </blockquote>
          <a className="seguir" href={enlace('serie-negra')}>
            Ver la Serie Negra
          </a>
        </div>
      </section>

      <section className="color" aria-labelledby="t-color">
        <h2 id="t-color" className="color__titulo">
          Color
        </h2>
        <Monton>
          <a className="seguir" href={enlace('color')}>
            Ver las obras en color
          </a>
        </Monton>
      </section>

      <section className="gesta" aria-labelledby="t-gesta">
        <h2 id="t-gesta" className="gesta__titulo">
          <Creciente>Gestaciones</Creciente>
        </h2>
        <Obra obra={gestaciones.amarilla} className="gesta__redonda" />
        <Obra obra={gestaciones.verde} className="gesta__redonda" />
        <a className="seguir" href={enlace('gestaciones')}>
          Ver las Gestaciones
        </a>
      </section>

      <Invitacion />

      <section className="resumen" aria-labelledby="t-resumen">
        <h2 id="t-resumen">Currículum</h2>
        <p>{resumen}</p>
        <a className="seguir" href={enlace('curriculum')}>
          Ver el currículum completo
        </a>
      </section>
    </>
  );
}
