import { acuarelas, aguas, foto, oleos, totems, triptico } from '../datos/obras.js';
import Monton from '../componentes/Monton.jsx';
import Obra from '../componentes/Obra.jsx';

/** De la madera calada al agua y al óleo. */
export default function Color() {
  return (
    <>
      <section className="color color--serie">
        <h1 className="color__titulo">Color</h1>
        <figure className="totems">
          <div className="totems__piezas">
            <img className="totem totem--izq" {...foto(totems.izq)} decoding="async" />
            <img className="totem totem--centro" {...foto(totems.centro)} decoding="async" />
            <img className="totem totem--der" {...foto(totems.der)} decoding="async" />
          </div>
          <figcaption>{triptico}</figcaption>
        </figure>
        <blockquote>La naturaleza, inspiración infinita.</blockquote>
      </section>

      <Monton />

      <section aria-labelledby="t-acuarelas">
        <h2 id="t-acuarelas" className="oculto">
          Acuarelas
        </h2>
        <div className="montoncitos">
          <Obra obra={acuarelas.vegetal} className="montoncito--vegetal" />
          <blockquote className="montoncitos__frase">Todo lo que venga a montones tiene que ser bueno.</blockquote>
          <Obra obra={acuarelas.vida} className="montoncito--vida" />
        </div>
        {[aguas.slice(0, 2), aguas.slice(2)].map((fila) => (
          <div key={fila[0].archivo} className="aguas" style={{ '--suma': fila.reduce((t, o) => t + o.ancho / o.alto, 0) }}>
            {fila.map((o) => (
              <Obra key={o.archivo} obra={o} />
            ))}
          </div>
        ))}
      </section>

      {/* Los óleos, uno debajo del otro y apoyados en la misma línea. Cada uno entra entero en la ventana. */}
      <section className="oleos" aria-labelledby="t-oleos">
        <h2 id="t-oleos" className="oleos__titulo">
          Óleos
        </h2>
        <div className="oleos__cuadros">
          {oleos.map((o) => (
            <Obra key={o.archivo} obra={o} />
          ))}
        </div>
      </section>
    </>
  );
}
