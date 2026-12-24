/** Una palabra que se gesta: cada letra pesa un poco más que la anterior, del trazo de pluma (100) al macizo (900). */
export default function Creciente({ children: palabra }) {
  return (
    <>
      <span className="oculto">{palabra}</span>
      <span aria-hidden="true">
        {[...palabra].map((letra, i) => (
          <span key={i} style={{ fontWeight: Math.round(100 + (800 * i) / (palabra.length - 1)) }}>
            {letra}
          </span>
        ))}
      </span>
    </>
  );
}
