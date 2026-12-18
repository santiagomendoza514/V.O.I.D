'use client';

import { useEffect, useState } from 'react';
import { Cormorant_Garamond } from 'next/font/google';
import '@/components/Loader.css';
import './Preloader.css';

/*
  Preloader de la home, portado del prototipo "Idea 4.html".

  Fases: 0 los tres puntos giran mientras carga · 1 se abren hasta el aro ·
  2 se dibuja el aro · 3 eje y radios · 4 la rueda gira · 5 la rueda se vuelve
  la O y aparece V.O.I.D · 6 una línea corta el nombre y la pantalla se parte.

  El motor de animación es el del prototipo, sin cambios de tiempos ni curvas.
  Se le agregó lo que el prototipo no traía y el sitio real necesita:
  · espera la carga como máximo 4 s: nunca deja a nadie atrapado;
  · se ve una vez por sesión;
  · al terminar se retira de la página y libera el scroll.

  No obedece "reducir movimiento" a propósito: es la entrada de la marca, dura
  unos 6 s y se ve una sola vez. Windows apaga "Efectos de animación" en muchos
  equipos, el navegador lo reporta como "reducir movimiento" y la intro se
  saltaba para esas personas, que no lo habían pedido.
*/

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300'],
  variable: '--font-cormorant',
});

/** sessionStorage: si está, la intro ya se vio en esta pestaña. */
export const CLAVE_INTRO = 'void:intro-vista';

/** Lo más que se espera a que cargue la página antes de seguir igual. */
const ESPERA_MAXIMA_MS = 4000;

/* ---------------- Curvas cubic-bezier (solución exacta, como CSS) ---------------- */

function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  const resolverX = (x: number) => {
    let t2 = x;
    for (let i = 0; i < 8; i++) {
      const err = sx(t2) - x;
      if (Math.abs(err) < 1e-6) return t2;
      const d = dx(t2);
      if (Math.abs(d) < 1e-6) break;
      t2 -= err / d;
    }
    let t0 = 0;
    let t1 = 1;
    t2 = x;
    while (t0 < t1) {
      const v = sx(t2);
      if (Math.abs(v - x) < 1e-6) return t2;
      if (x > v) t0 = t2;
      else t1 = t2;
      t2 = (t1 - t0) * 0.5 + t0;
    }
    return t2;
  };
  return (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : sy(resolverX(x)));
}

const SUAVE = cubicBezier(0.65, 0, 0.35, 1);
const ABRIR = cubicBezier(0.76, 0, 0.24, 1);
const TEXTO = cubicBezier(0.16, 1, 0.3, 1);

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------------- Tiempos (ms), los del prototipo ---------------- */

const DUR_P1 = 700;
const DUR_P2 = 1000;
const DUR_P3 = 600;
const DUR_P4 = 1200;
const DUR_P5_ANIM = 900;
const DUR_P5_HOLD = 500;
const DUR_P6_CUT = 700;
const DUR_P6_OPEN = 950;
const TOTAL_TRAS_CARGA =
  DUR_P1 + DUR_P2 + DUR_P3 + DUR_P4 + DUR_P5_ANIM + DUR_P5_HOLD + DUR_P6_CUT + DUR_P6_OPEN;

/*
  Triángulo de la fase 0, medido entre centros de los puntos. Son las medidas
  exactas del loader del sitio (components/Loader.css): caja de 40 × 34,66 px y
  puntos de 14 px colocados dentro de ella, así que los centros quedan a 13 px
  del eje horizontal y a 10,33 px del vertical. El prototipo los ponía en las
  esquinas de la caja y el triángulo salía más grande que el loader.
*/
const TRI_ANCHO = 26;
const TRI_ALTO = 20.66;
const ANGULOS_ARO = [-90, 30, 150]; // arriba, abajo derecha, abajo izquierda

const NOMBRE = ['V', '.', 'O', '.', 'I', '.', 'D'];

export default function PreloaderAnimado() {
  const [activo, setActivo] = useState(true);

  useEffect(() => {
    const $ = <T extends Element>(id: string) => document.getElementById(id) as T | null;
    const raiz = $<HTMLDivElement>('void-intro');
    const pista = $<HTMLDivElement>('void-intro-progreso');
    if (!raiz || !pista) return;

    // Solo en desarrollo: /?intro la repite aunque ya se haya visto.
    const forzada =
      process.env.NODE_ENV === 'development' &&
      new URLSearchParams(window.location.search).has('intro');

    let visto = false;
    try {
      visto = Boolean(window.sessionStorage.getItem(CLAVE_INTRO));
    } catch {
      // Almacenamiento bloqueado: se muestra la intro.
    }
    if (visto && !forzada) {
      setActivo(false);
      return;
    }

    const html = document.documentElement;
    const desbordeAnterior = html.style.overflow;
    html.style.overflow = 'hidden';

    let terminado = false;
    const terminar = () => {
      if (terminado) return;
      terminado = true;
      html.style.overflow = desbordeAnterior;
      try {
        window.sessionStorage.setItem(CLAVE_INTRO, '1');
      } catch {
        // Sin persistencia: se volverá a ver en la próxima carga.
      }
      setActivo(false);
    };

    const cortinaArriba = $<HTMLDivElement>('vi-cortina-arriba')!;
    const cortinaAbajo = $<HTMLDivElement>('vi-cortina-abajo')!;
    const division = $<HTMLDivElement>('vi-division')!;
    const barra = $<HTMLDivElement>('vi-barra')!;
    const corte = $<HTMLDivElement>('vi-corte')!;
    const svg = $<SVGSVGElement>('vi-svg')!;
    const loaderCss = $<HTMLDivElement>('vi-loader-css')!;
    const cargando = $<HTMLDivElement>('vi-cargando')!;
    const grupoMorph = $<SVGGElement>('vi-morph')!;
    const grupoGiro = $<SVGGElement>('vi-giro')!;
    const eje = $<SVGCircleElement>('vi-eje')!;
    const escena = $<HTMLDivElement>('vi-nombre')!;
    const linea = $<HTMLDivElement>('vi-linea')!;
    const glifoO = $<HTMLSpanElement>('vi-o')!;
    const puntos = [0, 1, 2].map((i) => $<SVGCircleElement>(`vi-punto-${i}`)!);
    const arcos = [0, 1, 2].map((i) => $<SVGPathElement>(`vi-arco-${i}`)!);
    const radios = Array.from({ length: 8 }, (_, i) => $<SVGLineElement>(`vi-radio-${i}`)!);
    const letras = Array.from(raiz.querySelectorAll<HTMLSpanElement>('.void-intro-letra'));

    /* ---------- Geometría ---------- */

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let cx = vw / 2;
    let cy = vh / 2;
    let radioAro = 0.15 * Math.min(vw, vh); // 30 vmin de diámetro
    let radioEje = radioAro * 0.16;
    let corteY = vh / 2;

    const triangulo = () => [
      { x: cx, y: cy - TRI_ALTO / 2 },
      { x: cx + TRI_ANCHO / 2, y: cy + TRI_ALTO / 2 },
      { x: cx - TRI_ANCHO / 2, y: cy + TRI_ALTO / 2 },
    ];

    const anclasAro = () =>
      ANGULOS_ARO.map((g) => {
        const r = (g * Math.PI) / 180;
        return { x: cx + radioAro * Math.cos(r), y: cy + radioAro * Math.sin(r) };
      });

    const arcoHorario = (x: number, y: number, r: number, inicio: number, barrido: number) => {
      if (barrido <= 0.01) return '';
      const b = Math.min(barrido, 359.999);
      const a0 = (inicio * Math.PI) / 180;
      const a1 = ((inicio + b) * Math.PI) / 180;
      const x1 = x + r * Math.cos(a0);
      const y1 = y + r * Math.sin(a0);
      const x2 = x + r * Math.cos(a1);
      const y2 = y + r * Math.sin(a1);
      return `M ${x1.toFixed(3)} ${y1.toFixed(3)} A ${r.toFixed(3)} ${r.toFixed(3)} 0 ${b > 180 ? 1 : 0} 1 ${x2.toFixed(3)} ${y2.toFixed(3)}`;
    };

    const ajustarNombre = () => {
      const objetivo = vw >= 768 ? vw * 0.7 : vw * 0.85;
      escena.style.width = `${objetivo}px`;
      linea.style.fontSize = '100px';
      linea.style.justifyContent = 'flex-start';
      const natural = linea.scrollWidth;
      linea.style.justifyContent = 'space-between';
      if (natural > 0) linea.style.fontSize = `${((objetivo / natural) * 100).toFixed(2)}px`;
    };

    const medirO = () => {
      const r = glifoO.getBoundingClientRect();
      const fs = parseFloat(window.getComputedStyle(linea).fontSize) || 120;
      const diametro = (fs * 0.675 + r.width * 0.89) / 2;
      return {
        x: r.left + r.width / 2,
        y: r.top + r.height * 0.505,
        escala: diametro / 2 / radioAro,
      };
    };

    const alinearCorte = () => {
      const r = glifoO.getBoundingClientRect();
      const y = r.height > 0 ? r.top + r.height * 0.505 : vh / 2;
      corteY = Math.max(1, Math.min(vh - 1, y));
      corte.style.top = `${corteY.toFixed(2)}px`;
      cortinaArriba.style.height = `${corteY.toFixed(2)}px`;
      cortinaAbajo.style.height = `${(vh - corteY).toFixed(2)}px`;
    };

    const actualizarGeometria = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      cx = vw / 2;
      cy = vh / 2;
      radioAro = 0.15 * Math.min(vw, vh);
      radioEje = radioAro * 0.16;
      svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
      eje.setAttribute('cx', cx.toFixed(2));
      eje.setAttribute('cy', cy.toFixed(2));
      eje.setAttribute('r', radioEje.toFixed(2));
      ajustarNombre();
      alinearCorte();
    };

    /* ---------- Estado inicial ---------- */

    actualizarGeometria();
    grupoGiro.setAttribute('transform', `rotate(0 ${cx} ${cy})`);
    const tri0 = triangulo();
    puntos.forEach((p, i) => {
      p.setAttribute('cx', tri0[i].x.toFixed(2));
      p.setAttribute('cy', tri0[i].y.toFixed(2));
    });
    radios.forEach((l) => {
      l.setAttribute('x1', cx.toFixed(2));
      l.setAttribute('y1', cy.toFixed(2));
      l.setAttribute('x2', cx.toFixed(2));
      l.setAttribute('y2', cy.toFixed(2));
    });

    /* ---------- ¿Cargó la página? ---------- */

    let cargada = document.readyState === 'complete';
    const alCargar = () => (cargada = true);
    window.addEventListener('load', alCargar);
    const tope = window.setTimeout(alCargar, ESPERA_MAXIMA_MS);
    window.addEventListener('resize', actualizarGeometria);

    /* ---------- Apertura dividida ---------- */

    let divididaLanzada = false;
    const abrirDividida = () => {
      if (divididaLanzada) return;
      divididaLanzada = true;

      const r = linea.getBoundingClientRect();
      const estilo = window.getComputedStyle(linea);
      division.innerHTML = '';
      division.style.display = 'block';

      const panel = (top: number, alto: number) => {
        const p = document.createElement('div');
        p.className = 'void-intro-panel';
        p.style.top = `${top.toFixed(2)}px`;
        p.style.height = `${alto.toFixed(2)}px`;
        return p;
      };

      const rebanada = (desplazamiento: number) => {
        const c = document.createElement('div');
        Object.assign(c.style, {
          position: 'absolute',
          left: `${r.left.toFixed(2)}px`,
          top: `${(r.top - desplazamiento).toFixed(2)}px`,
          width: `${r.width.toFixed(2)}px`,
          height: `${r.height.toFixed(2)}px`,
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          fontFamily: estilo.fontFamily,
          fontWeight: estilo.fontWeight,
          fontSize: estilo.fontSize,
          lineHeight: estilo.lineHeight,
          letterSpacing: estilo.letterSpacing,
          color: '#FFFFFF',
          whiteSpace: 'nowrap',
          paddingTop: '0.08em',
        });
        NOMBRE.forEach((ch) => {
          const s = document.createElement('span');
          s.textContent = ch;
          c.appendChild(s);
        });
        return c;
      };

      const arriba = panel(0, corteY);
      const abajo = panel(corteY, vh - corteY);
      arriba.appendChild(rebanada(0));
      const costura = document.createElement('div');
      costura.style.cssText =
        'position:absolute;bottom:0;left:0;width:100%;height:1px;background:#FFFFFF;';
      arriba.appendChild(costura);
      abajo.appendChild(rebanada(corteY));
      division.append(arriba, abajo);

      cortinaArriba.style.opacity = '0';
      cortinaAbajo.style.opacity = '0';
      escena.style.opacity = '0';
      svg.style.opacity = '0';
      corte.style.opacity = '0';

      const curva = 'cubic-bezier(0.83, 0, 0.17, 1)';
      arriba.animate([{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,-100%,0)' }], {
        duration: 900,
        easing: curva,
        fill: 'forwards',
      });
      abajo.animate([{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,100%,0)' }], {
        duration: 950,
        delay: 80,
        easing: curva,
        fill: 'forwards',
      });
    };

    /* ---------- Bucle ---------- */

    let cuadro = 0;
    let inicioP0: number | null = null;
    let fase = 0;
    let inicioFase = 0;
    let momentoCarga = 0;
    let objetivoO: ReturnType<typeof medirO> | null = null;

    const tick = (ahora: number) => {
      if (terminado) return;
      if (inicioP0 === null) {
        // Relevo del loader CSS, que estaba girando desde el primer pintado:
        // se arranca en el mismo instante de su ciclo para que no haya salto.
        let enCiclo = 0;
        try {
          const anim = loaderCss.getAnimations()[0];
          enCiclo = Number(anim?.currentTime ?? 0) || 0;
        } catch {
          // Sin Web Animations API: arranca desde el inicio del ciclo.
        }
        inicioP0 = ahora - enCiclo;
        loaderCss.style.display = 'none';
        svg.style.opacity = '1';
      }

      // Barra de progreso: 18 % durante la carga, el resto a lo largo de la coreografía.
      const avance =
        fase === 0
          ? clamp01((ahora - inicioP0) / 2200) * 0.18
          : 0.18 + clamp01((ahora - momentoCarga) / TOTAL_TRAS_CARGA) * 0.82;
      barra.style.transform = `scaleX(${avance.toFixed(4)})`;

      if (fase === 0) {
        // Fase 0 — el triángulo gira un tercio de vuelta por segundo.
        const t0 = Math.max(0, ahora - inicioP0);
        const paso = Math.floor(t0 / 1000);
        const local = t0 % 1000;
        const enReposo = local >= 500;
        const st = enReposo ? 1 : SUAVE(local / 500);
        const tri = triangulo();
        for (let i = 0; i < 3; i++) {
          const de = (((i + paso) % 3) + 3) % 3;
          const a = (de + 1) % 3;
          puntos[i].setAttribute('cx', lerp(tri[de].x, tri[a].x, st).toFixed(2));
          puntos[i].setAttribute('cy', lerp(tri[de].y, tri[a].y, st).toFixed(2));
        }
        // Solo arranca en un reposo y tras al menos un ciclo completo.
        if (cargada && paso >= 1 && local >= 550) {
          fase = 1;
          inicioFase = ahora;
          momentoCarga = ahora;
          cargando.style.opacity = '0';
          tri.forEach((v, i) => {
            puntos[i].setAttribute('cx', v.x.toFixed(2));
            puntos[i].setAttribute('cy', v.y.toFixed(2));
          });
        }
      } else if (fase === 1) {
        // Fase 1 — los puntos se abren hasta el aro.
        const raw = clamp01((ahora - inicioFase) / DUR_P1);
        const t = ABRIR(raw);
        const de = triangulo();
        const a = anclasAro();
        const r = lerp(7, 1.5, t);
        for (let i = 0; i < 3; i++) {
          puntos[i].setAttribute('cx', lerp(de[i].x, a[i].x, t).toFixed(2));
          puntos[i].setAttribute('cy', lerp(de[i].y, a[i].y, t).toFixed(2));
          puntos[i].setAttribute('r', r.toFixed(2));
        }
        if (raw >= 1) {
          fase = 2;
          inicioFase = ahora;
          arcos.forEach((arco) => arco.setAttribute('opacity', '1'));
        }
      } else if (fase === 2) {
        // Fase 2 — tres arcos de 120° cierran el aro.
        const raw = clamp01((ahora - inicioFase) / DUR_P2);
        const barrido = SUAVE(raw) * 120;
        for (let i = 0; i < 3; i++) {
          arcos[i].setAttribute('d', arcoHorario(cx, cy, radioAro, ANGULOS_ARO[i], barrido));
          puntos[i].setAttribute('r', lerp(1.5, 0.75, clamp01(raw * 1.4)).toFixed(2));
          puntos[i].setAttribute('opacity', (1 - clamp01((raw - 0.75) / 0.25)).toFixed(3));
        }
        if (raw >= 1) {
          puntos.forEach((p) => p.setAttribute('opacity', '0'));
          fase = 3;
          inicioFase = ahora;
        }
      } else if (fase === 3) {
        // Fase 3 — el eje y los ocho radios.
        const t = ahora - inicioFase;
        const ht = SUAVE(clamp01(t / 220));
        eje.setAttribute('opacity', ht.toFixed(3));
        eje.setAttribute('r', (radioEje * lerp(0.85, 1, ht)).toFixed(2));
        for (let i = 0; i < 8; i++) {
          const raw = clamp01((t - i * 40) / 320);
          if (raw <= 0) {
            radios[i].setAttribute('opacity', '0');
            continue;
          }
          const st = SUAVE(raw);
          const ang = ((-90 + i * 45) * Math.PI) / 180;
          const co = Math.cos(ang);
          const si = Math.sin(ang);
          const rf = lerp(radioEje, radioAro, st);
          radios[i].setAttribute('opacity', '1');
          radios[i].setAttribute('x1', (cx + radioEje * co).toFixed(2));
          radios[i].setAttribute('y1', (cy + radioEje * si).toFixed(2));
          radios[i].setAttribute('x2', (cx + rf * co).toFixed(2));
          radios[i].setAttribute('y2', (cy + rf * si).toFixed(2));
        }
        if (t >= DUR_P3) {
          fase = 4;
          inicioFase = ahora;
        }
      } else if (fase === 4) {
        // Fase 4 — una vuelta completa.
        const raw = clamp01((ahora - inicioFase) / DUR_P4);
        grupoGiro.setAttribute(
          'transform',
          `rotate(${(SUAVE(raw) * 360).toFixed(3)} ${cx.toFixed(2)} ${cy.toFixed(2)})`
        );
        if (raw >= 1) {
          grupoGiro.setAttribute('transform', `rotate(0 ${cx.toFixed(2)} ${cy.toFixed(2)})`);
          ajustarNombre();
          alinearCorte();
          objetivoO = medirO();
          fase = 5;
          inicioFase = ahora;
        }
      } else if (fase === 5 && objetivoO) {
        // Fase 5 — la rueda se vuelve la O y aparece el nombre.
        const t = ahora - inicioFase;
        const raw = clamp01(t / DUR_P5_ANIM);
        const mt = ABRIR(raw);
        const x = lerp(cx, objetivoO.x, mt);
        const y = lerp(cy, objetivoO.y, mt);
        const esc = lerp(1, objetivoO.escala, mt);
        grupoMorph.setAttribute(
          'transform',
          `translate(${(x - cx * esc).toFixed(3)}, ${(y - cy * esc).toFixed(3)}) scale(${esc.toFixed(5)})`
        );
        const trazo = Math.min(2.2, 1.5 / Math.pow(esc, 0.45));
        arcos.forEach((arco) => arco.setAttribute('stroke-width', trazo.toFixed(3)));

        const interior = 1 - clamp01(raw / 0.55);
        eje.setAttribute('opacity', interior.toFixed(3));
        radios.forEach((l) => l.setAttribute('opacity', interior.toFixed(3)));

        const cruce = clamp01((raw - 0.78) / 0.22);
        glifoO.style.opacity = cruce.toFixed(3);
        arcos.forEach((arco) => arco.setAttribute('opacity', (1 - cruce).toFixed(3)));

        for (let i = 0; i < letras.length; i++) {
          const ct = TEXTO(clamp01((t - i * 70) / 550));
          letras[i].style.transform = `translate3d(0, ${((1 - ct) * 112).toFixed(2)}%, 0)`;
        }

        if (t >= DUR_P5_ANIM + DUR_P5_HOLD) {
          glifoO.style.opacity = '1';
          arcos.forEach((arco) => arco.setAttribute('opacity', '0'));
          letras.forEach((l) => (l.style.transform = 'translate3d(0, 0%, 0)'));
          alinearCorte();
          corte.style.opacity = '1';
          corte.style.transform = 'scaleX(0)';
          fase = 6;
          inicioFase = ahora;
        }
      } else if (fase === 6) {
        // Fase 6 — la línea corta el nombre y la pantalla se parte.
        const t = ahora - inicioFase;
        if (t < DUR_P6_CUT) {
          corte.style.transform = `scaleX(${SUAVE(clamp01(t / DUR_P6_CUT)).toFixed(4)})`;
        } else {
          corte.style.transform = 'scaleX(1)';
          abrirDividida();
          if (t >= DUR_P6_CUT + DUR_P6_OPEN + 120) {
            barra.style.transform = 'scaleX(1)';
            pista.style.opacity = '0';
            terminar();
            return;
          }
        }
      }

      cuadro = requestAnimationFrame(tick);
    };

    cuadro = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(cuadro);
      window.clearTimeout(tope);
      window.removeEventListener('load', alCargar);
      window.removeEventListener('resize', actualizarGeometria);
      html.style.overflow = desbordeAnterior;
    };
  }, []);

  if (!activo) return null;

  return (
    <>
      <div
        id="void-intro-progreso"
        className="void-intro-progreso"
        aria-hidden="true"
        suppressHydrationWarning
      >
        <div id="vi-barra" className="void-intro-progreso__barra" />
      </div>

      {/* suppressHydrationWarning: el script en línea puede marcarlo como visto
          antes de que React cargue, y eso no es un error. */}
      <div
        id="void-intro"
        className={`void-intro ${cormorant.variable}`}
        aria-hidden="true"
        suppressHydrationWarning
      >
        <div id="vi-cortina-arriba" className="void-intro-cortina void-intro-cortina--arriba" />
        <div id="vi-cortina-abajo" className="void-intro-cortina void-intro-cortina--abajo" />
        <div id="vi-corte" className="void-intro-corte" />
        <div id="vi-division" className="void-intro-division" />

        {/* El loader en CSS gira desde el primer pintado, antes de que haya
            JavaScript. Cuando la animación arranca, el SVG toma el relevo. */}
        <div id="vi-loader-css" className="void-loader void-intro-loader" />

        <svg id="vi-svg" className="void-intro-svg" xmlns="http://www.w3.org/2000/svg">
          <g id="vi-morph">
            <g id="vi-giro">
              {[0, 1, 2].map((i) => (
                <path
                  key={`arco-${i}`}
                  id={`vi-arco-${i}`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                  strokeLinecap="butt"
                  opacity={0}
                />
              ))}
              <circle id="vi-eje" cx={0} cy={0} r={0} fill="none" stroke="#FFFFFF" strokeWidth={1.5} opacity={0} />
              {Array.from({ length: 8 }, (_, i) => (
                <line
                  key={`radio-${i}`}
                  id={`vi-radio-${i}`}
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                  strokeLinecap="butt"
                  opacity={0}
                />
              ))}
              {[0, 1, 2].map((i) => (
                <circle key={`punto-${i}`} id={`vi-punto-${i}`} cx={0} cy={0} r={7} fill="#FFFFFF" />
              ))}
            </g>
          </g>
        </svg>

        <div id="vi-nombre" className="void-intro-nombre">
          <div id="vi-linea" className="void-intro-linea">
            {NOMBRE.map((ch, i) =>
              ch === 'O' ? (
                <span key={i} className="void-intro-o-caja">
                  <span id="vi-o" className="void-intro-o">
                    O
                  </span>
                </span>
              ) : (
                <span key={i} className="void-intro-mascara">
                  <span className="void-intro-letra">{ch}</span>
                </span>
              )
            )}
          </div>
        </div>

        <div id="vi-cargando" className="void-intro-cargando">
          Cargando
        </div>
      </div>
    </>
  );
}
