import { exposiciones, formacion, presentacion, titulos } from '../datos/curriculum.js';

export default function Curriculum() {
  return (
    <div className="cv">
      <h1 className="cv__titulo">Currículum</h1>
      <div className="cv__presentacion">
        {presentacion.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <section aria-labelledby="t-formacion">
        <h2 id="t-formacion">Formación</h2>
        <div className="cv__formacion">
          <ul>
            {titulos.map(([titulo, donde]) => (
              <li key={titulo}>
                <strong>{titulo}</strong>
                <br />
                {donde}
              </li>
            ))}
          </ul>
          {formacion.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      <section aria-labelledby="t-exposiciones">
        <h2 id="t-exposiciones">Exposiciones</h2>
        <ol className="cv__exposiciones">
          {exposiciones.map(([ano, que, donde]) => (
            <li key={ano + que}>
              <span className="cv__ano">{ano}</span>
              <div>
                <strong>{que}</strong>
                <br />
                {donde}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
