import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import Portada from './componentes/Portada.jsx';
import BlancoYNegro from './componentes/BlancoYNegro.jsx';
import Color from './componentes/Color.jsx';
import Oleos from './componentes/Oleos.jsx';
import Contacto from './componentes/Contacto.jsx';

const Muestra = lazy(() => import('./muestra/Muestra.jsx'));

/** Sin nada después del # se entra a la muestra; con #pagina (o una sección) se ve la página. */
const enPagina = () => location.hash.length > 1;

export default function App() {
  const [pagina, setPagina] = useState(enPagina);

  useEffect(() => {
    const cambiar = () => setPagina(enPagina());
    addEventListener('hashchange', cambiar);
    return () => removeEventListener('hashchange', cambiar);
  }, []);

  const sin3D = useCallback(() => location.replace('#pagina'), []);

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
