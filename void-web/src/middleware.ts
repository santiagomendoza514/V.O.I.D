import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { SUPABASE_ANON_KEY, SUPABASE_URL, supabaseConfigurado } from '@/lib/supabase/config';

const COOKIE_VISTA = 'void_vista_previa';

/**
 * Modo espera: mientras el sitio no esté listo, todas las visitas ven la página
 * de espera (/pronto). Es un rewrite, no una redirección: el enlace que se
 * comparte en redes sigue siendo la dirección limpia del sitio.
 *
 * Se activa con MODO_ESPERA=1 en las variables de Vercel. En local no está
 * puesta, así que el desarrollo sigue viendo el sitio completo.
 *
 * Para revisar el sitio real en producción mientras el modo está activo:
 * abrir cualquier página con ?vista=<VISTA_PREVIA_CLAVE>. Eso deja una cookie
 * en ese navegador y, desde ahí, se navega normal. ?vista=salir la quita.
 */
function modoEspera(request: NextRequest): NextResponse | null {
  if (process.env.MODO_ESPERA !== '1') return null;

  const url = request.nextUrl;
  if (url.pathname === '/pronto') return null;

  const pedida = url.searchParams.get('vista');
  const clave = process.env.VISTA_PREVIA_CLAVE;

  if (pedida !== null && (pedida === 'salir' || (clave && pedida === clave))) {
    const limpia = url.clone();
    limpia.searchParams.delete('vista');
    const salida = NextResponse.redirect(limpia);
    if (pedida === 'salir') salida.cookies.delete(COOKIE_VISTA);
    else
      salida.cookies.set(COOKIE_VISTA, pedida, {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30,
      });
    return salida;
  }

  if (clave && request.cookies.get(COOKIE_VISTA)?.value === clave) return null;

  return NextResponse.rewrite(new URL('/pronto', request.url));
}

export async function middleware(request: NextRequest) {
  const espera = modoEspera(request);
  if (espera) return espera;

  let respuesta = NextResponse.next({ request });

  // Sin credenciales no hay sesión que refrescar. Se deja pasar la petición en
  // vez de lanzar un error, que en el middleware tumbaría el sitio entero.
  if (!supabaseConfigurado) return respuesta;

  const supabase = createServerClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(nuevas) {
          nuevas.forEach(({ name, value }) => request.cookies.set(name, value));
          respuesta = NextResponse.next({ request });
          nuevas.forEach(({ name, value, options }) =>
            respuesta.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresca la sesión. No borres esta línea aunque parezca que no hace nada.
  // Si Supabase no responde, la página carga igual: un visitante sin sesión
  // refrescada es mejor que un sitio que no abre.
  try {
    await supabase.auth.getUser();
  } catch {
    // La sesión se reintenta en la siguiente petición.
  }

  return respuesta;
}

export const config = {
  // No corre para archivos estáticos ni imágenes.
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};