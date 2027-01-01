import React from 'react';
import {Img} from 'remotion';

// Fine STATIC film grain over the whole frame: two baked noise layers, one adds light
// specks (plus-lighter), one carves dark specks (difference). Values 0..~10 of 255, so it reads as film, never as noise.
// Baked once into images (never per-frame noise, never a CSS repeating gradient: those alias into bands).
const cache = new Map<number, string>();
const grainLayer = (seed: number) => {
  const hit = cache.get(seed);
  if (hit) return hit;
  if (typeof document === 'undefined') return '';
  const W = 1920;
  const H = 1080;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(W, H);
  let s = seed >>> 0;
  const rnd = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const g = Math.sqrt(-2 * Math.log(Math.max(1e-9, rnd()))) * Math.cos(2 * Math.PI * rnd());
    const v = Math.max(0, Math.round(g * 2.9 - 0.15));
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const url = c.toDataURL('image/png');
  cache.set(seed, url);
  return url;
};

/** Put it LAST, straight inside the root (no wrapper with opacity: the layers must blend with the frame). */
export const FilmGrain: React.FC<{strength?: number}> = ({strength = 1}) => {
  const pos = grainLayer(1187);
  const neg = grainLayer(2963);
  if (!pos || !neg) return null;
  const st: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(0.999, strength), pointerEvents: 'none'};
  return (
    <>
      <Img src={pos} style={{...st, mixBlendMode: 'plus-lighter'}} />
      <Img src={neg} style={{...st, mixBlendMode: 'difference'}} />
    </>
  );
};
