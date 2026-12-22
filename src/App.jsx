import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import Portada from './componentes/Portada.jsx';
import BlancoYNegro from './componentes/BlancoYNegro.jsx';
import Color from './componentes/Color.jsx';
import Oleos from './componentes/Oleos.jsx';
import Contacto from './componentes/Contacto.jsx';

const Muestra = lazy(() => import('./muestra/Muestra.jsx'));

/** Se entra a la página; con #muestra se recorre la muestra. */
const enPagina = () => location.hash !== '#muestra';

export default function App() {
  const [pagina, setPagina] = useState(enPagina);

  useEffect(() => {
    const cambiar = () => setPagina(enPagina());
    addEventListener('hashchange', cambiar);
    return () => removeEventListener('hashchange', cambiar);
  }, []);

  // Sin 3D, la muestra no se puede ver: se vuelve a la página sin dejar #muestra en el historial.
  const sin3D = useCallback(() => {
    history.replaceState(null, '', location.pathname + location.search);
    setPagina(true);
  }, []);

  if (!pagina)
    return (
      <Suspense fallback={null}>
        <Muestra alFallar={sin3D} />
      </Suspense>
    );
  return (
    <>
      <Portada />
      <main>
        <BlancoYNegro />
        <Color />
        <Oleos />
      </main>
      <Contacto />
    </>
  );
}
