'use client';

import { useEffect, useState } from 'react';
import ElasticMesh from '@/components/ElasticMesh';

/** El orden en que se recorren los colores. */
const COLORES = [
  '#780606',
  '#ffffff',
  '#fe5000',
  '#ffd400',
  '#008000',
  '#000080',
  '#90d5ff',
  '#390050',
];

/** Cuánto se queda cada color, contando el fundido. */
const PERMANENCIA_MS = 3000;
/** Cuánto tarda en fundirse un color con el siguiente. */
const FUNDIDO_MS = 1000;

const aRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const aHex = (rgb: number[]) =>
  '#' + rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('');

/**
 * El logo inflado en cromo, con la configuración elegida en React Bits, que va
 * cambiando de color.
 *
 * El componente salta de un color a otro sin transición, así que el fundido se
 * hace aquí: durante un segundo se le pasa cada cuadro un color intermedio.
 * `imageColors={false}` es necesario: con una imagen, el componente usa por
 * defecto los colores del PNG (blanco) e ignora `color`. En cromo el color tiñe
 * el reflejo, no lo pinta entero, así que se sigue viendo metálico.
 *
 * Usa una copia del PNG recortada a las letras: el componente encaja la imagen
 * entera —márgenes transparentes incluidos— en el 78 % del ancho, y con el PNG
 * original de 500 × 500 las letras quedaban a la mitad de tamaño.
 */
export default function LogoElastico() {
  const [color, setColor] = useState(COLORES[0]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Sin animación: cambia de golpe, sin fundido.
      let i = 0;
      const id = window.setInterval(() => {
        i = (i + 1) % COLORES.length;
        setColor(COLORES[i]);
      }, PERMANENCIA_MS);
      return () => window.clearInterval(id);
    }

    let inicio = performance.now();
    let indice = 0;
    let cuadro = 0;

    const paso = (ahora: number) => {
      cuadro = requestAnimationFrame(paso);
      let t = ahora - inicio;
      if (t >= PERMANENCIA_MS) {
        indice = (indice + 1) % COLORES.length;
        inicio = ahora;
        t = 0;
        setColor(COLORES[indice]); // aterriza exacto en el color, no en el 99 %
      }
      const resto = PERMANENCIA_MS - FUNDIDO_MS;
      if (t < resto) return; // quieto: no hace falta volver a pintar
      const avance = (t - resto) / FUNDIDO_MS;
      const suave = avance * avance * (3 - 2 * avance);
      const de = aRgb(COLORES[indice]);
      const a = aRgb(COLORES[(indice + 1) % COLORES.length]);
      setColor(aHex(de.map((c, k) => c + (a[k] - c) * suave)));
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, []);

  return (
    <ElasticMesh
      src="/VOID-TRANS-recortado.png"
      material="chrome"
      color={color}
      imageColors={false}
      wobble={0.5}
      stretch={0.1}
      press={0.25}
      inflate={1.1}
      grabRadius={160}
    />
  );
}
