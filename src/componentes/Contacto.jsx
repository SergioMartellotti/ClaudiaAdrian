import { instagram, tintas } from '../datos/obras.js';
import Obra from './Obra.jsx';

export default function Contacto() {
  return (
    <footer className="contacto" id="contacto">
      <Obra obra={tintas.fugacidad} className="contacto__obra" />
      <div className="contacto__datos">
        <h2>Claudia Adrián</h2>
        <p>
          Artista. Licenciada en Artes Visuales de la UNA.
          <br />
          Buenos Aires, Argentina.
        </p>
        <p>
          <a href={instagram} target="_blank" rel="noreferrer">
            Escribile por Instagram
          </a>
        </p>
      </div>
    </footer>
  );
}
