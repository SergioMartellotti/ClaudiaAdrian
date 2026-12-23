import { foto, oleos } from '../datos/obras.js';

/** Los óleos, uno debajo del otro y apoyados en la misma línea. Cada uno entra entero en la ventana. */
export default function Oleos() {
  return (
    <section className="oleos" aria-labelledby="t-oleos" data-seccion="color">
      <h2 id="t-oleos" className="oleos__titulo">
        Óleos
      </h2>
      <div className="oleos__cuadros">
        {oleos.map((o) => (
          <figure key={o.archivo} style={{ '--r': o.ancho / o.alto }}>
            <img {...foto(o)} loading="lazy" decoding="async" />
            <figcaption>{o.ficha}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
