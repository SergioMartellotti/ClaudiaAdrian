import { foto, ruta } from '../datos/obras.js';

/** Una obra con su ficha, siempre abajo. Sin marco: la obra apoya directo sobre la página.
    `primera`: es la que abre la página, se pide sin esperar. */
export default function Obra({ obra, className = '', primera = false }) {
  const imagen = obra.ocupa ? foto(obra) : { src: ruta(obra.archivo), width: obra.ancho, height: obra.alto, alt: obra.alt };
  return (
    <figure className={`obra ${className}`} style={{ '--r': obra.ancho / obra.alto }}>
      <img {...imagen} loading={primera ? 'eager' : 'lazy'} fetchPriority={primera ? 'high' : undefined} decoding="async" />
      <figcaption>{obra.ficha}</figcaption>
    </figure>
  );
}
