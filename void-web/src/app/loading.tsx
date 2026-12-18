import Loader from '@/components/Loader';

/**
 * Lo que se ve mientras una página tarda en llegar del servidor: el loader de
 * tres puntos, blanco sobre negro, centrado. Next lo muestra solo cuando hace
 * falta; las páginas que ya están pre-renderizadas aparecen sin pasar por aquí.
 */
export default function Cargando() {
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black text-white">
      <Loader />
    </div>
  );
}
