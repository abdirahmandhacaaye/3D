// The finish on top of every frame: a warm table lamp (soft key light top-left, darker corners) and STATIC film grain.
// The grain is baked once into two images (never per-frame noise, never a CSS repeating gradient: those band).
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';

const cache = new Map<number, string>();
/** One baked 1920x1080 layer of gaussian grain (values 0..~10 of 255), made once per seed. */
const grainLayer = (seed: number) => {
  if (cache.has(seed) || typeof document === 'undefined') return cache.get(seed) ?? '';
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
    const g = Math.sqrt(-2 * Math.log(Math.max(1e-9, rnd()))) * Math.cos(2 * Math.PI * rnd()); // gaussian
    d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.round(g * 3.1 - 0.15)); d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  cache.set(seed, c.toDataURL('image/png'));
  return cache.get(seed) as string;
};

const full: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none'};
/** Put it LAST, straight inside the root: a light pass (lifts specks) and a dark pass (presses specks). */
export const FilmGrain: React.FC<{strength?: number}> = ({strength = 1}) => {
  const pos = grainLayer(1187), neg = grainLayer(2963);
  if (!pos || !neg) return null;
  const op = Math.min(0.999, strength);
  return (
    <>
      <Img src={pos} style={{...full, opacity: op, mixBlendMode: 'plus-lighter'}} />
      <Img src={neg} style={{...full, opacity: op, mixBlendMode: 'difference'}} />
    </>
  );
};

/** The rostrum lamp: warm light pooled top-left of centre, a soft fall-off and darker corners (static, like a lens). */
export const Lamp: React.FC<{cx?: number}> = ({cx = 960}) => {
  const lx = ((cx - 140) / 1920) * 100;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{...full, mixBlendMode: 'soft-light', background: `radial-gradient(ellipse 62% 70% at ${lx.toFixed(1)}% 34%, rgba(255,236,196,0.55) 0%, rgba(255,236,196,0) 70%)`}} />
      <div style={{...full, mixBlendMode: 'multiply', background: `radial-gradient(ellipse 85% 95% at ${lx.toFixed(1)}% 40%, rgba(255,255,255,0) 48%, rgba(92,64,38,0.42) 100%)`}} />
    </AbsoluteFill>
  );
};
