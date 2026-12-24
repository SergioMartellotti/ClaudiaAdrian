import { gestaciones } from '../datos/obras.js';
import Creciente from '../componentes/Creciente.jsx';
import Obra from '../componentes/Obra.jsx';

export default function Gestaciones() {
  return (
    <section className="gesta gesta--serie">
      <h1 className="gesta__titulo">
        <Creciente>Gestaciones</Creciente>
      </h1>
      <Obra obra={gestaciones.uno} className="gesta__uno" primera />
      <blockquote>
        La naturaleza es el núcleo estético; modificado, inventado, mezclado con un simbolismo lúdico y traducido en un lenguaje propio.
      </blockquote>
      <Obra obra={gestaciones.amarilla} className="gesta__amarilla" />
      <Obra obra={gestaciones.verde} className="gesta__verde" />
    </section>
  );
}
