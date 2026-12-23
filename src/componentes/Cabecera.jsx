import { useEffect, useState } from 'react';
import AMuestra from './AMuestra.jsx';

const SECCIONES = [
  ['blanco-y-negro', 'Blanco y negro'],
  ['color', 'Color'],
  ['contacto', 'Contacto'],
];

/** El menú de la página. Se corre al bajar, para no tapar las obras, y vuelve al subir o al llegar con el teclado. */
export default function Cabecera() {
  const [estado, setEstado] = useState('arriba'); // 'arriba', 'oculta' o 'suelta'
  const [actual, setActual] = useState(null);

  useEffect(() => {
    let antes = scrollY;
    if (antes > 8) setEstado('suelta'); // se recargó a mitad de página o se volvió de la muestra
    function alDesplazar() {
      const y = scrollY;
      if (y > 8 && Math.abs(y - antes) < 6) return; // ni un temblor del dedo ni el rebote del final la mueven
      setEstado(y <= 8 ? 'arriba' : y > antes ? 'oculta' : 'suelta');
      antes = y;
    }
    addEventListener('scroll', alDesplazar, { passive: true });
    return () => removeEventListener('scroll', alDesplazar);
  }, []);

  // En qué sección se está: la que cruza el medio de la ventana. Los óleos cuentan como Color.
  useEffect(() => {
    const visibles = new Set();
    const ojo = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => (e.isIntersecting ? visibles.add(e.target) : visibles.delete(e.target)));
        setActual([...visibles][0]?.dataset.seccion ?? null);
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    document.querySelectorAll('[data-seccion]').forEach((s) => ojo.observe(s));
    return () => ojo.disconnect();
  }, []);

  return (
    <header className={`cabecera cabecera--${estado}`}>
      <nav aria-label="Secciones">
        {SECCIONES.map(([id, nombre]) => (
          <a key={id} href={`#${id}`} aria-current={actual === id || undefined}>
            {nombre}
          </a>
        ))}
      </nav>
      <AMuestra className="boton" aria-label="Entrar a la muestra">
        <span className="largo">Entrar a la muestra</span>
        <span className="corto">Muestra</span>
      </AMuestra>
    </header>
  );
}
