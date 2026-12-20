import { ruta } from '../datos/obras.js';

/** Los dos óleos, uno debajo del otro y a la misma altura. Cada uno entra entero en la ventana. */
export default function Oleos() {
  return (
    <div className="oleos">
      <figure style={{ '--r': 1620 / 1353 }}>
        <img src={ruta('esta-tierra-es-hermosa.webp')} width="1620" height="1353" loading="lazy" alt="Óleo en naranjas y marrones: una selva de hojas, ramas, peces y caracoles." />
        <figcaption>De la serie «Esta tierra es hermosa». Óleo sobre tela, 100 × 120 cm</figcaption>
      </figure>
      <figure style={{ '--r': 1 }}>
        <img src={ruta('insondables-seres.webp')} width="1620" height="1620" loading="lazy" alt="Óleo en azules y verdes: una maraña de hojas, pájaros y ramas alrededor de un tronco." />
        <figcaption>«En ella viven insondables seres». Óleo</figcaption>
      </figure>
    </div>
  );
}
