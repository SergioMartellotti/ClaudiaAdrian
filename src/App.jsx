import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import Cabecera from './componentes/Cabecera.jsx';
import Contacto from './componentes/Contacto.jsx';
import Inicio from './paginas/Inicio.jsx';
import SerieNegra from './paginas/SerieNegra.jsx';
import Color from './paginas/Color.jsx';
import Gestaciones from './paginas/Gestaciones.jsx';
import Curriculum from './paginas/Curriculum.jsx';
import Espera from './muestra/Espera.jsx';
import { cargarMuestra } from './muestra/cargar.js';
import { irA, useRuta, volver } from './ruta.js';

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

const PAGINAS = {
  '': [Inicio, document.title], // el título de index.html
  'serie-negra': [SerieNegra, 'Serie Negra, de Claudia Adrián'],
  color: [Color, 'Color, de Claudia Adrián'],
  gestaciones: [Gestaciones, 'Gestaciones, de Claudia Adrián'],
  curriculum: [Curriculum, 'Currículum de Claudia Adrián'],
  muestra: [null, 'La muestra de Claudia Adrián'],
};

export default function App() {
  const ruta = useRuta();
  const pagina = Object.hasOwn(PAGINAS, ruta.pagina) ? ruta.pagina : '';
  const [Pagina, titulo] = PAGINAS[pagina];
  const contenido = useRef(null);
  const recienAbierto = useRef(true);

  useLayoutEffect(() => {
    document.title = titulo;
    scrollTo({ top: ruta.altura, behavior: 'instant' });
    if (!recienAbierto.current) contenido.current?.focus({ preventScroll: true });
    recienAbierto.current = false;
  }, [ruta, titulo]);

  if (pagina === 'muestra')
    return (
      <Suspense
        fallback={
          <div className="muestra">
            <Espera />
          </div>
        }
      >
        <Muestra alFallar={volver} />
      </Suspense>
    );
  return (
    <>
      <a className="salto boton" href="#contenido" onClick={irA('contenido')}>
        Ir al contenido
      </a>
      <Cabecera key={'menu' + ruta.visita} pagina={pagina} />
      <main id="contenido" key={ruta.visita} ref={contenido} tabIndex={-1}>
        <Pagina />
      </main>
      <Contacto />
    </>
  );
}
