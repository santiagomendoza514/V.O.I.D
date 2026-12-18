# Página de espera

Página provisional para la campaña de expectativa: fondo negro, el logo de V.O.I.D en cromo inflado (Elastic Mesh) cambiando de color, el eslogan y un formulario para dejar el correo. Mientras está activa es lo único que ve el público. El sitio completo sigue existiendo y se sigue desarrollando.

## Cómo funciona

- **La página** vive en `/pronto` (`src/app/pronto/`).
- **El interruptor** está en `src/middleware.ts`. Con `MODO_ESPERA=1`, toda visita —a la home, a una colección, a `/entrar`— ve la página de espera. Es un *rewrite*, no una redirección: el enlace que compartes en redes sigue siendo `void-web-lovat.vercel.app`, limpio.
- **En local** la variable no está puesta, así que `npm run dev` sigue mostrando el sitio completo. La espera se ve en `localhost:3000/pronto`.
- **Los correos** van a la tabla `suscriptores` de Supabase (sección 3.6 de `supabase.md`). Esa tabla no tiene políticas de RLS: nadie puede leer la lista desde el navegador. Si alguien se inscribe dos veces no pasa nada, y la respuesta es la misma para no revelar quién ya está inscrito.
- **Contra bots** hay un campo trampa invisible: las personas no lo ven, los bots lo llenan, y esos envíos se descartan en silencio.

## Activarla en Vercel

Desde la **raíz del repositorio**:

```bash
npx vercel env add MODO_ESPERA production
```

Cuando pregunte el valor, escribe `1`.

Para poder revisar el sitio real en producción mientras la espera está activa, crea también una clave larga e inventada:

```bash
npx vercel env add VISTA_PREVIA_CLAVE production
```

Las variables de entorno solo se aplican en un despliegue nuevo: después de agregarlas, haz push (o redespliega desde Vercel).

## Ver el sitio real mientras la espera está activa

Abre cualquier página con `?vista=` y tu clave:

```
https://void-web-lovat.vercel.app/?vista=TU-CLAVE
```

Eso deja una cookie en ese navegador por 30 días, y desde ahí navegas normal. Para volver a ver la espera: `?vista=salir`. La clave no es una contraseña fuerte —cualquiera que la conozca ve el sitio sin terminar—, así que no la publiques.

## Abrir el sitio

Borra `MODO_ESPERA` en Vercel (Settings → Environment Variables, o `npx vercel env rm MODO_ESPERA production`) y redespliega. La página de espera y su código pueden quedarse: sin la variable, nadie llega a ella salvo que escriba `/pronto`.

## Avisar a los inscritos

La lista está en Supabase → **Table Editor** → `suscriptores`, y se puede exportar a CSV. El envío del correo de lanzamiento necesita un servicio de correo masivo (sección 8 de `supabase.md`): Supabase guarda la lista, no envía campañas.

## Antes de publicar el enlace

1. **Supabase tiene que estar activo.** Si el proyecto está pausado, el formulario responde "No pudimos guardar tu correo" a todo el mundo. Ver la nota al final.
2. **Autorización de datos (Ley 1581 de 2012).** Bajo el botón hay un texto de autorización, pero la ley también pide una política de tratamiento publicada y un canal para darse de baja. Hoy no existen. Conviene resolverlo con asesoría legal antes de recoger correos de forma masiva.
3. **Vista previa al compartir.** Al pegar el enlace en WhatsApp o redes se ven el título y la descripción, pero no hay imagen. Una imagen de 1200 × 630 px en `src/app/pronto/opengraph-image.jpg` la agrega sin tocar código.
4. **El logo** está en `src/components/espera/LogoElastico.tsx`: ahí están los colores, el tiempo de cada uno y la configuración del cromo. Usa `public/VOID-TRANS-recortado.png`, una copia del logo transparente recortada a las letras; el componente encaja la imagen entera en el 78 % del ancho, y con el margen del original las letras salían a la mitad de tamaño. Si cambias el logo, recórtalo también a las letras.

## Nota: el plan gratuito de Supabase se pausa

Los proyectos gratuitos se pausan tras una semana sin actividad, y un proyecto pausado deja de tener dirección en internet. Para reactivarlo: panel de Supabase → el proyecto → **Restore**. Para una campaña donde la gente se inscribe en días sueltos, el riesgo es real: una semana tranquila y los correos dejan de guardarse sin que nadie te avise. El plan Pro no se pausa.
