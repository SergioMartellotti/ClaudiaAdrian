import { tintas } from '../datos/obras.js';
import Obra from './Obra.jsx';

export default function BlancoYNegro() {
  return (
    <section className="tinta" id="blanco-y-negro" aria-labelledby="t-tinta" data-seccion="blanco-y-negro">
      <h2 id="t-tinta" className="tinta__titulo">
        Blanco <span>y negro</span>
      </h2>
      <Obra obra={tintas.brazo} className="tinta__brazo" />
      <blockquote className="tinta__frase">
        <p>Las formas nacen de un juego de líneas entrecruzadas que afloran de pensamientos idos y juguetones.</p>
        <p>¿Qué será que uno piensa cuando no piensa?</p>
      </blockquote>
      <Obra obra={tintas.nido} className="tinta__nido" />
      <Obra obra={tintas.perfil} className="tinta__perfil" />
      <Obra obra={tintas.selva} className="tinta__selva" />
    </section>
  );
}
