import { ruta } from '../datos/obras.js';

/** Una obra con su ficha. Sin marco: la obra apoya directo sobre la página. */
export default function Obra({ obra, className = '', children }) {
  return (
    <figure className={`obra ${className}`}>
      <img src={ruta(obra.archivo)} width={obra.ancho} height={obra.alto} alt={obra.alt} loading="lazy" decoding="async" />
      {children}
      <figcaption>{obra.ficha}</figcaption>
    </figure>
  );
}
