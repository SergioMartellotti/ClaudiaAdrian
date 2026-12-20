import { ruta } from '../datos/obras.js';
import Monton from './Monton.jsx';

export default function Color() {
  return (
    <section className="color" id="color" aria-labelledby="t-color">
      <h2 id="t-color" className="color__titulo">Color</h2>

      <Monton />

      <div className="totems">
        <img className="totem totem--izq" src={ruta('triptico-izq.webp')} width="289" height="1386" loading="lazy" alt="Pieza calada: un brote rosa, una hoja verde, una hoja marfil y un fruto rojo, uno sobre otro." />
        <img className="totem totem--centro" src={ruta('triptico-centro.webp')} width="650" height="1580" loading="lazy" alt="Pieza calada: una rama abraza a un personaje de casco azul y pico verde, con hojas y frutos." />
        <img className="totem totem--der" src={ruta('triptico-der.webp')} width="303" height="1618" loading="lazy" alt="Pieza calada: un pájaro amarillo con cresta rosa sobre una semilla roja, una rama marfil y una hoja verde." />
        <div className="totems__texto">
          <blockquote>La naturaleza, inspiración infinita.</blockquote>
          <p className="ficha">Tríptico de formas caladas, técnica mixta</p>
        </div>
      </div>

      <div className="montoncitos">
        <figure className="montoncito montoncito--vegetal">
          <img src={ruta('montoncito-vegetal.webp')} width="1800" height="1274" loading="lazy" alt="Acuarela: ramas, hojas, manos, un pájaro y un pez amontonados en ocres, naranjas y amarillos." />
          <figcaption>«Montoncito vegetal». Acuarela sobre papel, 24 × 32 cm</figcaption>
        </figure>
        <blockquote className="montoncitos__frase">Todo lo que venga a montones tiene que ser bueno.</blockquote>
        <figure className="montoncito montoncito--vida">
          <img src={ruta('late-la-vida.webp')} width="1800" height="1374" loading="lazy" alt="Acuarela: dos caras dormidas entre flores, ramas verdes, estrellas y frutos." />
          <figcaption>Inspirada en el poeta Manuel J. Castilla</figcaption>
        </figure>
      </div>
    </section>
  );
}
