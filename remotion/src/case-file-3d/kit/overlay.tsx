// 2D finish over the 3D picture: film grain + print texture (baked once, seeded) and documentary titles (a slow upward
// mask reveal with the letter spacing settling, done with transforms only), measured so they always fit.
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {measureText} from '@remotion/layout-utils';
import {C, FONT, fontsReady} from './theme';
import {inOut, ramp} from './timing';

/** true once the fonts can be measured and drawn (titles render only then, so no width is measured with a fallback) */
export const useFontsReady = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender('case-file-3d: fonts'));
  useEffect(() => {
    fontsReady().then(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

// ---- film: grain + a print texture over everything (titles included) -------------------------------------------------
// Both are baked once into canvases from a seeded generator (deterministic) and drawn synchronously, so no frame can
// render without them. Grain: 4 tiles of soft ~2 px clumps, a new tile every 2 frames (25 fps, like film), blended
// "overlay" (mean-neutral: colours and levels stay, mid-tones get texture). Texture: one static layer of faint density
// mottle + paper fibres, blended "soft-light". No CSS gradients for fine patterns (Chrome aliases them into bands).
const mulberry = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const canvasOf = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const TILE = 512;
const GRAIN_SD = 34; // grey levels (of 255) round 128
const grainTile = (v: number) => {
  const r = mulberry(9001 + v * 7919);
  const g3 = () => r() + r() + r() - 1.5; // ~gaussian
  const S = TILE;
  const H = S / 2;
  const coarse = new Float32Array(H * H).map(g3);
  const fine = new Float32Array(S * S).map(g3);
  const val = new Float32Array(S * S);
  let s1 = 0;
  let s2 = 0;
  for (let y = 0; y < S; y++) {
    const cy = (y - 0.5) / 2;
    const y0 = Math.floor(cy);
    const ay = cy - y0;
    const r0 = ((y0 + H) % H) * H;
    const r1 = ((y0 + 1 + H) % H) * H;
    for (let x = 0; x < S; x++) {
      // clumps: half-res noise enlarged x2 with bilinear filtering (wraps, so the tile repeats seamlessly)
      const cx = (x - 0.5) / 2;
      const x0 = Math.floor(cx);
      const ax = cx - x0;
      const i0 = (x0 + H) % H;
      const i1 = (x0 + 1 + H) % H;
      const c = (coarse[r0 + i0] * (1 - ax) + coarse[r0 + i1] * ax) * (1 - ay) + (coarse[r1 + i0] * (1 - ax) + coarse[r1 + i1] * ax) * ay;
      // fine grain, softened with a 3x3 kernel
      let f = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const row = ((y + dy + S) % S) * S;
        for (let dx = -1; dx <= 1; dx++) f += (dx === 0 ? 2 : 1) * (dy === 0 ? 2 : 1) * fine[row + ((x + dx + S) % S)];
      }
      const n = 0.75 * c + 0.6 * (f / 16);
      val[y * S + x] = n;
      s1 += n;
      s2 += n * n;
    }
  }
  const mean = s1 / val.length;
  const sd = Math.sqrt(s2 / val.length - mean * mean);
  const cv = canvasOf(S, S);
  const g = cv.getContext('2d')!;
  const im = g.createImageData(S, S);
  for (let i = 0; i < val.length; i++) {
    const k = Math.max(0, Math.min(255, Math.round(128 + ((val[i] - mean) / sd) * GRAIN_SD)));
    im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = k;
    im.data[i * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return cv;
};
let GRAIN: HTMLCanvasElement[] | null = null;
const grainTiles = () => (GRAIN ??= [0, 1, 2, 3].map(grainTile));

let PRINT: HTMLCanvasElement | null = null;
/** the static texture (half size, drawn enlarged): soft density mottle + short paper fibres, round mid grey */
const printTexture = () =>
  (PRINT ??= (() => {
    const W = 960;
    const H = 540;
    const cv = canvasOf(W, H);
    const g = cv.getContext('2d')!;
    g.fillStyle = 'rgb(128,128,128)';
    g.fillRect(0, 0, W, H);
    const r = mulberry(4242);
    for (let i = 0; i < 260; i++) {
      const x = r() * W;
      const y = r() * H;
      const rad = 20 + r() * 90;
      const d = r() * 2 - 1;
      const c = d > 0 ? 255 : 0;
      const grd = g.createRadialGradient(x, y, 0, x, y, rad);
      grd.addColorStop(0, `rgba(${c},${c},${c},${(0.05 * Math.abs(d)).toFixed(4)})`);
      grd.addColorStop(1, `rgba(${c},${c},${c},0)`);
      g.fillStyle = grd;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    g.lineCap = 'round';
    for (let i = 0; i < 1400; i++) {
      const x = r() * W;
      const y = r() * H;
      const len = 4 + r() * 16;
      const a = r() * Math.PI;
      const bend = (r() - 0.5) * 0.8;
      g.strokeStyle = r() < 0.5 ? `rgba(255,255,255,${(0.06 + r() * 0.08).toFixed(3)})` : `rgba(0,0,0,${(0.05 + r() * 0.07).toFixed(3)})`;
      g.lineWidth = 0.5 + r() * 0.5;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a + bend) * len * 0.5, y + Math.sin(a + bend) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len);
      g.stroke();
    }
    return cv;
  })());

const layer = (blend: 'overlay' | 'soft-light', opacity: number): React.CSSProperties => ({
  position: 'absolute',
  left: 0,
  top: 0,
  width: '100%',
  height: '100%',
  mixBlendMode: blend,
  opacity,
  pointerEvents: 'none',
});

/** film grain over the whole frame: a new baked tile every 2 frames */
export const FilmGrain: React.FC<{strength?: number}> = ({strength = 0.15}) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const v = Math.floor(frame / 2) % 4;
  useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    g.fillStyle = g.createPattern(grainTiles()[v], 'repeat')!;
    g.fillRect(0, 0, 1920, 1080);
  }, [v]);
  return <canvas ref={ref} width={1920} height={1080} style={layer('overlay', strength)} />;
};

/** a faint static print texture (density mottle + paper fibres) */
export const FilmTexture: React.FC<{strength?: number}> = ({strength = 0.4}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(printTexture(), 0, 0, 1920, 1080);
  }, []);
  return <canvas ref={ref} width={1920} height={1080} style={layer('soft-light', strength)} />;
};

/** the film finish: texture, then grain, on top of everything */
export const Film: React.FC<{grain?: number; texture?: number}> = ({grain = 0.15, texture = 0.4}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <FilmTexture strength={texture} />
    <FilmGrain strength={grain} />
  </AbsoluteFill>
);

type Font = {family: string; weight: number; italic?: boolean};
export const HEAD: Font = {family: FONT.head, weight: 700};
export const SUB: Font = {family: FONT.head, weight: 400, italic: true};
export const LABEL: Font = {family: FONT.head, weight: 700};

/** the font size (<= size) at which `text` fits in `maxW` px */
export const fitSize = (text: string, f: Font, size: number, maxW: number, spacingEm = 0) => {
  const w = measureText({text, fontFamily: f.family, fontWeight: f.weight, fontSize: size, letterSpacing: `${spacingEm}em`}).width;
  return w > maxW ? Math.floor((size * maxW) / w) : size;
};

/** One line of title text. It rises out of a mask (in-out, 0.9 s) while its letters close in from a wider spacing,
 *  holds, then fades with a small lift. `t` = seconds since the line starts; `exitAt` = seconds when it starts leaving. */
export const TitleLine: React.FC<{
  text: string;
  t: number;
  exitAt: number;
  font: Font;
  size: number;
  maxW: number;
  color?: string;
  align?: 'left' | 'center';
  x: number;
  y: number;
  spacingEm?: number;
  opacity?: number;
}> = ({text, t, exitAt, font, size, maxW, color = C.cream, align = 'left', x, y, spacingEm = 0, opacity = 1}) => {
  const fs = fitSize(text, font, size, maxW, spacingEm);
  if (t < 0 || t > exitAt + 0.45) return null;
  const k = inOut(ramp(t, 0, 0.9));
  const out = inOut(ramp(t, exitAt, exitAt + 0.45));
  const spread = (1 - k) * 0.12 * fs; // extra px per letter, settling to 0
  const letters = [...text];
  const mid = (letters.length - 1) / 2;
  const w = measureText({text, fontFamily: font.family, fontWeight: font.weight, fontSize: fs, letterSpacing: `${spacingEm}em`}).width;
  const left = align === 'center' ? x - w / 2 : x;
  return (
    <div style={{position: 'absolute', left, top: y - fs * 1.1, width: w + fs, height: fs * 1.45, overflow: 'hidden', willChange: 'opacity', opacity: 0.999 * opacity * (1 - out), transform: `translateZ(0) translateY(${-out * fs * 0.18}px)`}}>
      <div style={{position: 'absolute', left: 0, top: 0, whiteSpace: 'pre', fontFamily: font.family, fontWeight: font.weight, fontStyle: font.italic ? 'italic' : 'normal', fontSize: fs, lineHeight: `${fs * 1.45}px`, letterSpacing: `${spacingEm}em`, color, transform: `translateY(${(1 - k) * fs * 1.2}px)`}}>
        {letters.map((ch, i) => (
          <span key={i} style={{display: 'inline-block', transform: `translateX(${(i - mid) * spread}px)`}}>
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </div>
    </div>
  );
};

/** a soft dark gradient behind lower-third titles (fades with them): across the bottom, or a pool round one point
 *  (`at` = [x, y] px) when the titles sit on a picture inside the frame */
export const Scrim: React.FC<{k: number; from?: number; at?: [number, number]}> = ({k, from = 0.5, at}) => (
  <AbsoluteFill
    style={{
      willChange: 'opacity',
      opacity: 0.999 * k,
      background: at
        ? `radial-gradient(ellipse 760px 330px at ${at[0]}px ${at[1]}px, rgba(11,9,7,0.6) 0%, rgba(11,9,7,0.34) 45%, rgba(11,9,7,0) 100%)`
        : `linear-gradient(180deg, rgba(11,9,7,0) ${from * 100}%, rgba(11,9,7,0.62) 100%)`,
    }}
  />
);
