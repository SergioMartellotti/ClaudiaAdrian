import { correo, instagram, tintas } from '../datos/obras.js';
import Obra from './Obra.jsx';

export default function Contacto() {
  return (
    <footer className="contacto" id="contacto" tabIndex={-1}>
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
          <a href={`mailto:${correo}`}>{correo}</a>
          <br />
          <a href={instagram} target="_blank" rel="noreferrer">
            Instagram, @kauldi.adrian
          </a>
        </p>
      </div>
    </footer>
  );
}
