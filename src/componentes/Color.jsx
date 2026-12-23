import { acuarelas, foto, totems } from '../datos/obras.js';
import Monton from './Monton.jsx';

export default function Color() {
  return (
    <section className="color" id="color" aria-labelledby="t-color" data-seccion="color">
      <h2 id="t-color" className="color__titulo">Color</h2>

      <Monton />

      <div className="totems">
        <img className="totem totem--izq" {...foto(totems.izq)} loading="lazy" decoding="async" />
        <img className="totem totem--centro" {...foto(totems.centro)} loading="lazy" decoding="async" />
        <img className="totem totem--der" {...foto(totems.der)} loading="lazy" decoding="async" />
        <div className="totems__texto">
          <blockquote>La naturaleza, inspiración infinita.</blockquote>
          <p className="ficha">Tríptico de formas caladas, técnica mixta</p>
        </div>
      </div>

      <div className="montoncitos">
        <figure className="montoncito montoncito--vegetal">
          <img {...foto(acuarelas.vegetal)} loading="lazy" decoding="async" />
          <figcaption>{acuarelas.vegetal.ficha}</figcaption>
        </figure>
        <blockquote className="montoncitos__frase">Todo lo que venga a montones tiene que ser bueno.</blockquote>
        <figure className="montoncito montoncito--vida">
          <img {...foto(acuarelas.vida)} loading="lazy" decoding="async" />
          <figcaption>{acuarelas.vida.ficha}</figcaption>
        </figure>
      </div>
    </section>
  );
}
