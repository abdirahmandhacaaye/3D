// A whisper of STATIC film grain over the whole frame, so the white reads as a print, never as flat screen white.
// Two noise layers baked ONCE (canvas -> PNG): one lifts light specks (plus-lighter), one presses dark specks
// (difference). Never per-frame noise, never a CSS repeating gradient (it aliases into bands).
import React from 'react';
import {Img} from 'remotion';

const cache = new Map<number, string>();
/** One 1920x1080 layer of seeded gaussian grain (value = max(0, g * gain)), painted once and cached as a PNG. */
const grainLayer = (seed: number, gain: number) => {
  const key = seed * 1000 + gain;
  if (cache.has(key)) return cache.get(key) as string;
  if (typeof document === 'undefined') return '';
  const c = Object.assign(document.createElement('canvas'), {width: 1920, height: 1080});
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(1920, 1080), d = img.data;
  let s = seed >>> 0;
  const rnd = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < d.length; i += 4) {
    const g = Math.sqrt(-2 * Math.log(Math.max(1e-9, rnd()))) * Math.cos(2 * Math.PI * rnd());
    d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.round(g * gain - 0.15));
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  cache.set(key, c.toDataURL('image/png'));
  return cache.get(key) as string;
};

/** Put it LAST, straight inside the root (no wrapper with opacity or transform: it must blend with the frame). */
export const FilmGrain: React.FC<{strength?: number}> = ({strength = 0.42}) => {
  const pos = grainLayer(1187, 6); // light specks: they show on the ink
  const neg = grainLayer(2963, 9); // dark specks: they show on the white
  if (!pos || !neg) return null;
  const st: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(0.999, strength), pointerEvents: 'none'};
  return (
    <>
      <Img src={pos} style={{...st, mixBlendMode: 'plus-lighter'}} />
      <Img src={neg} style={{...st, mixBlendMode: 'difference'}} />
    </>
  );
};
