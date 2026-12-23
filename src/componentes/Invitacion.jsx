import AMuestra from './AMuestra.jsx';

const carpeta = import.meta.env.BASE_URL + 'muestra/';

/** Invita a la muestra con la misma vista que aparece al entrar: tocar la foto es pasar la puerta. */
export default function Invitacion() {
  return (
    <section className="invitacion" aria-labelledby="t-muestra">
      <AMuestra className="invitacion__foto" tabIndex={-1} aria-hidden="true">
        <picture>
          <source media="(max-width: 47.99rem)" srcSet={carpeta + 'entrada-alta.webp'} width="1106" height="1400" />
          <img src={carpeta + 'entrada.webp'} width="2592" height="1080" loading="lazy" decoding="async" alt="" />
        </picture>
      </AMuestra>
      <h2 id="t-muestra">La muestra</h2>
      <p>Las obras colgadas en dos salas, una blanca y una celeste, para recorrerlas caminando desde la pantalla.</p>
      <AMuestra className="boton">Entrar a la muestra</AMuestra>
    </section>
  );
}
