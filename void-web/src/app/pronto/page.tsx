import type { Metadata } from 'next';
import FormularioEspera from '@/components/espera/FormularioEspera';
import LogoElastico from '@/components/espera/LogoElastico';

/**
 * Página de espera, provisional.
 *
 * Mientras el sitio se termina, es lo único que ve el público: el middleware
 * manda aquí todas las visitas cuando MODO_ESPERA está activo en Vercel. El
 * resto del sitio sigue existiendo y se sigue desarrollando. Ver
 * docs/pagina-de-espera.md.
 */

const DESCRIPCION =
  'Del vacío se crea todo. Inscríbete y sé de los primeros en entrar cuando V.O.I.D abra sus puertas.';

export const metadata: Metadata = {
  title: 'V.O.I.D',
  description: DESCRIPCION,
  // Lo que se ve al compartir el enlace en redes y en WhatsApp.
  openGraph: { title: 'V.O.I.D', description: DESCRIPCION, type: 'website' },
  twitter: { card: 'summary', title: 'V.O.I.D', description: DESCRIPCION },
};

export default function PaginaEspera() {
  return (
    <div className="relative min-h-[100svh] overflow-hidden bg-black text-white">
      <h1 className="sr-only">V.O.I.D</h1>

      {/* El logo es una capa del tamaño de la pantalla, sin caja que lo recorte.
          Está corrida hacia arriba para que las letras queden a un 40 % de la
          altura (32 % en el teléfono, donde son más bajas) y le dejen sitio al
          texto; lo que sobresale por arriba es fondo negro, no se pierde nada. */}
      <div aria-hidden="true" className="absolute inset-x-0 -top-[18svh] h-[100svh] sm:-top-[10svh]">
        <LogoElastico />
      </div>

      {/* El texto va encima del logo. Esta capa no captura el mouse —así, al
          pasar el cursor sobre el logo, el cromo se sigue abollando—; solo el
          formulario lo recibe. El padding superior evita que el texto suba hasta
          las letras: si no cabe, la página baja en vez de taparlas. */}
      <div className="pointer-events-none relative z-10 flex min-h-[115svh] flex-col items-center justify-end px-6 pb-8 pt-[42svh] sm:pb-10 sm:pt-[62svh]">
        <p className="whitespace-nowrap text-center text-xs uppercase tracking-[0.22em] sm:text-base sm:tracking-[0.35em]">
          ☸ Del vacío se crea todo ☸
        </p>

        <div className="pointer-events-auto mt-8 w-full max-w-md text-center">
          <p className="mb-6 text-base leading-relaxed text-white">
            Algo está naciendo. Déjanos tu correo y te avisamos el día que se abran las puertas:
            la colección, tu cuenta y las primeras compras.
          </p>
          <FormularioEspera />
        </div>
      </div>
    </div>
  );
}
