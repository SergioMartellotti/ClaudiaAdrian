import { cargarMuestra } from '../muestra/cargar.js';

/** Link a la muestra. Empieza a bajarla apenas se lo señala, así al entrar se espera menos. */
export default function AMuestra({ children, ...resto }) {
  const adelantar = () => cargarMuestra().catch(() => {}); // si falla, se vuelve a pedir al entrar
  return (
    <a href="#muestra" onPointerEnter={adelantar} onFocus={adelantar} {...resto}>
      {children}
    </a>
  );
}
