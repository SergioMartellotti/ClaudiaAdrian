import { instagram, tintas } from '../datos/obras.js';
import Obra from './Obra.jsx';

export default function Contacto() {
  return (
    <footer className="contacto" id="contacto" data-seccion="contacto">
      <Obra obra={tintas.fugacidad} className="contacto__obra" />
      <div className="contacto__datos">
        <h2 className="oculto">Contacto</h2>
        <p className="contacto__nombre">Claudia Adrián</p>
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
