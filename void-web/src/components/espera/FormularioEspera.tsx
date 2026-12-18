'use client';

import { useActionState, useId } from 'react';
import { suscribirse, type EstadoEspera } from '@/app/pronto/acciones';

export default function FormularioEspera() {
  const [estado, accion, pendiente] = useActionState<EstadoEspera, FormData>(suscribirse, {});
  const id = useId();

  if (estado.ok) {
    return (
      <p role="status" className="text-base leading-relaxed text-white">
        Listo. Te escribiremos el día que se abran las puertas.
      </p>
    );
  }

  return (
    <form action={accion} className="flex w-full flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor={`${id}-correo`} className="sr-only">
          Tu correo
        </label>
        <input
          id={`${id}-correo`}
          name="correo"
          type="email"
          required
          autoComplete="email"
          placeholder="tu@correo.com"
          className="min-w-0 flex-1 border border-white/40 bg-transparent px-4 py-3 text-base text-white placeholder:text-white/45 transition-colors focus:border-white focus:outline-none"
        />
        <button
          type="submit"
          disabled={pendiente}
          className="border border-white bg-white px-6 py-3 text-xs uppercase tracking-[0.2em] text-black transition-colors hover:bg-black hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:opacity-50"
        >
          {pendiente ? 'Inscribiendo…' : 'Avísame'}
        </button>
      </div>

      {/* Campo trampa para bots: fuera de la vista y fuera del orden de tabulación. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          No llenar
          <input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {estado.error && (
        <p role="alert" className="text-sm text-white">
          {estado.error}
        </p>
      )}

      <p className="text-xs leading-relaxed text-white/55">
        Al inscribirte autorizas a V.O.I.D a usar tu correo para avisarte del lanzamiento y
        enviarte novedades de la marca. Puedes darte de baja cuando quieras.
      </p>
    </form>
  );
}
