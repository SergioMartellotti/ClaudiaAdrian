import { useEffect, useState } from 'react';

// Rutas con «#», para que anden en GitHub Pages sin configurar nada:
//   #/   #/serie-negra   #/color   #/gestaciones   #/curriculum   #muestra
const leer = () => location.hash.replace(/^#\/?/, '');

export const enlace = (pagina = '') => `#/${pagina}`;

/** Lleva a una parte de la misma página sin cambiar la dirección. Va en el onClick del link. */
export const irA = (id) => (e) => {
  e.preventDefault();
  const destino = document.getElementById(id);
  destino.scrollIntoView();
  destino.focus({ preventScroll: true });
};

// Cada entrada del historial lleva un número, y acá se anota por dónde iba: el botón Atrás vuelve
// a la misma altura y un link nuevo empieza arriba. Al recargar, lo anotado queda en sessionStorage.
history.scrollRestoration = 'manual';
const alturas = new Map(JSON.parse(sessionStorage.getItem('alturas') ?? '[]'));
let cambio = false; // si ya se pasó de una página a otra
let visita = history.state?.visita ?? numerar();
function numerar() {
  const nueva = Date.now();
  history.replaceState({ visita: nueva }, '');
  return nueva;
}
const ahora = () => ({ pagina: leer(), visita, altura: alturas.get(visita) ?? 0 });

export function useRuta() {
  const [ruta, setRuta] = useState(ahora);
  useEffect(() => {
    function cambiar() {
      cambio = true;
      alturas.set(visita, scrollY);
      visita = history.state?.visita ?? numerar();
      setRuta(ahora());
    }
    function guardar() {
      alturas.set(visita, scrollY);
      sessionStorage.setItem('alturas', JSON.stringify([...alturas]));
    }
    addEventListener('hashchange', cambiar);
    addEventListener('pagehide', guardar);
    return () => {
      removeEventListener('hashchange', cambiar);
      removeEventListener('pagehide', guardar);
    };
  }, []);
  return ruta;
}

/** Sale de una página que no se puede mostrar: a la anterior o, si se entró directo, al inicio. */
export function volver() {
  if (cambio) return history.back();
  location.replace(enlace());
}
