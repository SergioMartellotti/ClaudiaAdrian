import { tintas } from '../datos/obras.js';
import Obra from '../componentes/Obra.jsx';

export default function SerieNegra() {
  return (
    <>
      <section className="apertura apertura--negra" style={{ '--r': tintas.jardin.ancho / tintas.jardin.alto }}>
        <h1 className="apertura__titulo">Serie Negra</h1>
        <Obra obra={tintas.jardin} className="apertura__obra" primera />
        <blockquote>Algunas de las formas de la obra nacen de un automatismo espontáneo, casi inconsciente.</blockquote>
      </section>
      <div className="negra">
        <div className="negra__bocetos">
          <Obra obra={tintas.brazo} />
          <Obra obra={tintas.nido} />
          <Obra obra={tintas.perfil} />
        </div>
        <Obra obra={tintas.corona} className="negra__corona" />
        <Obra obra={tintas.selva} className="negra__selva" />
      </div>
    </>
  );
}
