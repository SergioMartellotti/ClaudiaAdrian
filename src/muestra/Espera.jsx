import './muestra.css';

/** Mientras se cuelgan las obras. Detrás se ve la foto de la entrada (muestra.css), en el mismo encuadre
    con que después abre la sala. */
export default function Espera({ avance = 0 }) {
  return (
    <p className="muestra__espera" role="status">
      Colgando las obras
      {/* El número cambia todo el tiempo: que el lector de pantalla no lo repita */}
      {avance > 0 && <span aria-hidden="true">, {Math.round(avance * 100)}&nbsp;%</span>}
    </p>
  );
}
