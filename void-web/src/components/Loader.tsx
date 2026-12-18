import './Loader.css';

/**
 * El loader del sitio: tres puntos en triángulo. Toma el color del texto que
 * lo rodea; para blanco sobre negro basta con `className="text-white"`.
 */
export default function Loader({
  className = '',
  etiqueta = 'Cargando',
}: {
  className?: string;
  /** Lo que anuncia un lector de pantalla. */
  etiqueta?: string;
}) {
  return <div role="status" aria-label={etiqueta} className={`void-loader ${className}`.trim()} />;
}
