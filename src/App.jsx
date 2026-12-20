import Portada from './componentes/Portada.jsx';
import BlancoYNegro from './componentes/BlancoYNegro.jsx';
import Color from './componentes/Color.jsx';
import Oleos from './componentes/Oleos.jsx';
import Contacto from './componentes/Contacto.jsx';

export default function App() {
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
