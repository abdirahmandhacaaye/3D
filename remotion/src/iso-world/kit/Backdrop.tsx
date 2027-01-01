import React from 'react';
import {AbsoluteFill} from 'remotion';
import {mix} from './theme';

// A soft print texture painted ONCE (seeded), tiled: big gentle clouds plus fine flecks, like matte poster paper.
let tile = '';
const paperTile = () => {
  if (tile || typeof document === 'undefined') return tile;
  const N = 512, cv = Object.assign(document.createElement('canvas'), {width: N, height: N}), g = cv.getContext('2d')!;
  let s = 7;
  const r = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const cell = 64, n = N / cell, v = Array.from({length: n * n}, () => r() * 2 - 1);
  const at = (i: number, j: number) => v[((j + n) % n) * n + ((i + n) % n)];
  const sm = (u: number) => u * u * (3 - 2 * u);
  const im = g.getImageData(0, 0, N, N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const fx = x / cell, fy = y / cell, i = Math.floor(fx), j = Math.floor(fy), u = sm(fx - i), w = sm(fy - j);
      const c = (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - w) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * w;
      const k = (y * N + x) * 4, d = c * 0.32 + (r() - 0.5) * 0.55;
      [im.data[k], im.data[k + 1], im.data[k + 2], im.data[k + 3]] = d > 0 ? [255, 255, 255, d * 34] : [150, 96, 70, -d * 22];
    }
  g.putImageData(im, 0, 0);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.2 + r() * 0.3})` : `rgba(140,90,70,${0.06 + r() * 0.08})`;
    g.beginPath();
    g.arc(r() * N, r() * N, 0.5 + r() * 1.3, 0, 6.283);
    g.fill();
  }
  return (tile = cv.toDataURL('image/png'));
};

const DAY = {c: '#FFFAF2', m: '#FFF1E2', e: '#FFDCCB'};
const DUSK = {c: '#FFE0B8', m: '#F9B9A2', e: '#9C8BD4'};

/** Warm daylight backdrop with a soft radial light (dusk 0..1 shifts it to a peach-lavender evening). */
export const Backdrop: React.FC<{dusk?: number; lightX?: number}> = ({dusk = 0, lightX = 0.36}) => {
  const c = mix(DAY.c, DUSK.c, dusk), m = mix(DAY.m, DUSK.m, dusk), e = mix(DAY.e, DUSK.e, dusk);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 85% 95% at ${lightX * 100}% 22%, ${c} 0%, ${m} 42%, ${e} 100%)`}} />
      <AbsoluteFill style={{backgroundImage: `url(${paperTile()})`, backgroundSize: '512px 512px', opacity: 0.85}} />
    </AbsoluteFill>
  );
};
