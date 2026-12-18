'use server';

import { crearClienteAdmin } from '@/lib/supabase/admin';
import { supabaseConfigurado } from '@/lib/supabase/config';

export interface EstadoEspera {
  ok?: boolean;
  error?: string;
}

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Guarda el correo en `suscriptores`. Esa tabla no tiene políticas de RLS:
 * desde el navegador nadie puede leerla ni escribirla, así que la lista de
 * correos no se puede descargar desde la consola. Solo este código, que corre
 * en el servidor con la llave secreta, escribe en ella.
 */
export async function suscribirse(_previo: EstadoEspera, formData: FormData): Promise<EstadoEspera> {
  // Campo trampa: invisible para las personas, los bots lo llenan. Se les
  // responde como si todo hubiera salido bien para que no insistan.
  if (String(formData.get('sitio_web') ?? '') !== '') return { ok: true };

  const correo = String(formData.get('correo') ?? '').trim().toLowerCase();
  if (!CORREO.test(correo) || correo.length > 254) {
    return { error: 'Ese correo no parece válido. Revísalo.' };
  }

  if (!supabaseConfigurado || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { error: 'No pudimos guardar tu correo en este momento. Inténtalo más tarde.' };
  }

  // Si el correo ya estaba inscrito no pasa nada y se responde igual: así nadie
  // puede averiguar quién está en la lista probando correos.
  const { error } = await crearClienteAdmin()
    .from('suscriptores')
    .upsert({ email: correo }, { onConflict: 'email', ignoreDuplicates: true });

  if (error) return { error: 'No pudimos guardar tu correo en este momento. Inténtalo más tarde.' };
  return { ok: true };
}
