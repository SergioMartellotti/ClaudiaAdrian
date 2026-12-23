import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Cabecera from './componentes/Cabecera.jsx';
import Portada from './componentes/Portada.jsx';
import BlancoYNegro from './componentes/BlancoYNegro.jsx';
import Color from './componentes/Color.jsx';
import Oleos from './componentes/Oleos.jsx';
import Invitacion from './componentes/Invitacion.jsx';
import Contacto from './componentes/Contacto.jsx';
import Espera from './muestra/Espera.jsx';
import { cargarMuestra } from './muestra/cargar.js';

// Si el sitio se actualizó con la página ya abierta, el archivo de la muestra cambió de nombre y no se
// encuentra: se recarga una vez para traer el nuevo. Si tampoco así, se vuelve a la página.
const Muestra = lazy(() =>
  cargarMuestra().then(
    (m) => {
      sessionStorage.removeItem('recargada');
      return m;
    },
    () => {
      if (sessionStorage.getItem('recargada')) return { default: SinMuestra };
      sessionStorage.setItem('recargada', 'sí');
      location.reload();
      return new Promise(() => {});
    },
  ),
);
function SinMuestra({ alFallar }) {
  useEffect(alFallar, [alFallar]);
  return null;
}

const TITULO = document.title; // el de index.html

/** Se entra a la página; con #muestra se recorre la muestra. */
const enPagina = () => location.hash !== '#muestra';

export default function App() {
  const [pagina, setPagina] = useState(enPagina);
  const contenido = useRef(null);
  const altura = useRef(null); // por dónde iba la página al entrar a la muestra

  useEffect(() => {
    function cambiar() {
      if (enPagina() === pagina) return;
      if (pagina) altura.current = scrollY;
      setPagina(!pagina);
    }
    addEventListener('hashchange', cambiar);
    return () => removeEventListener('hashchange', cambiar);
  }, [pagina]);

  // Al volver de la muestra: con «Ver como página» (deja un # al final) se va arriba de todo;
  // con el botón Atrás del navegador, adonde se estaba.
  useLayoutEffect(() => {
    document.title = pagina ? TITULO : 'La muestra de Claudia Adrián';
    if (!pagina || altura.current === null) return;
    scrollTo({ top: location.href.endsWith('#') ? 0 : altura.current, behavior: 'instant' });
    contenido.current.focus({ preventScroll: true });
  }, [pagina]);

  // Sin 3D, la muestra no se puede ver: se vuelve a la página sin dejar #muestra en el historial.
  const sin3D = useCallback(() => {
    history.replaceState(null, '', location.pathname + location.search);
    setPagina(true);
  }, []);

  if (!pagina)
    return (
      <Suspense
        fallback={
          <div className="muestra">
            <Espera />
          </div>
        }
      >
        <Muestra alFallar={sin3D} />
      </Suspense>
    );
  return (
    <>
      <a className="salto boton" href="#contenido">
        Ir al contenido
      </a>
      <Cabecera />
      <main id="contenido" ref={contenido} tabIndex={-1}>
        <Portada />
        <BlancoYNegro />
        <Color />
        <Oleos />
        <Invitacion />
      </main>
      <Contacto />
    </>
  );
}
