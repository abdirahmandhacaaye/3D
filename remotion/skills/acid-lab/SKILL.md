---
name: acid-lab
description: >-
  Raw, experimental green-on-black tech motion graphics for YouTube, built in Remotion: terminal typing, scramble-decode
  text, kinetic variable-font headlines that stretch in, a dotted wireframe globe with data arcs, Bayer-dithered 3D
  objects, brutalist big-number stats on grids, oscilloscope waveforms, glitch slices with a green/white split, inverted
  frames and ASCII dissolves. Use it for tech, AI, coding, cybersecurity, hacking, internet-culture or experimental
  music channels, "hacker / terminal / glitch / cyber / green screen-code style" edits, or to turn a script into
  bold green tech visuals, with or without a talking-head webcam.
---

# Acid Lab

An underground lab screen: black, ONE acid green, white for contrast. Hard cuts on the beat with a 2-frame slice
glitch, type that stretches on a variable-font axis, things that decode out of random symbols, 1-bit dithered 3D, and
a CRT surface over everything. Brutal, precise, never messy.

## The look
- **Palette:** black `#050805`, acid `#C2FF3D`, white `#F1F5EE`, dark greens `#0F2A12` / `#1F4D22` for grids and
  secondary lines, `#7E9C63` for dim labels. Nothing else: no neon rainbow, no red, no blue.
- **Surface:** static scanlines (a soft dark line every 4 px, baked once into an image by `scanlines()`), vignette, moving grain from a cached tile, a phosphor glow with a
  FIXED radius on acid things. One inverted beat (acid background, black type) for emphasis.
- **Type:** Anybody (VARIABLE: `wdth` 50-150, `wght` 100-900) for headlines, loaded with `loadVariableFont`. Space Mono
  400/700 for terminal, code and labels (labels >= 32 px).
- **Text reveals:** `Stretch` (cuts in narrow at wdth 50, holds 2 frames, expands to full width in 0.35 s while the
  tracking tightens; exits by snapping narrow), `Scramble` (random glyphs lock to the letters left to right, width
  locked so nothing shifts; unscrambles right to left on exit), terminal typing with a block cursor.
- **Motion:** expo in/out (`bezier(0.16,1,0.3,1)`), snaps, 2-frame holds before big moves, hard cuts.
- **Motion blur = no soft blur.** Fast moves get `Chroma` (an acid ghost one side, a white ghost the other, distance
  proportional to speed); cuts and tears get `Slices` (horizontal bands jumping sideways).

## Setup
1. `npx create-video@latest --blank` (or the user's Remotion project).
2. `npm i @remotion/google-fonts @remotion/noise d3-geo topojson-client world-atlas` and
   `npm i -D @types/d3-geo @types/topojson-client`. Set `"resolveJsonModule": true` in tsconfig.
3. Put the kit below in `src/acid-lab/kit/`. Composition: 1920x1080, 50 fps, duration = sum of the beats.

## The kit
#### `kit/theme.ts`
```ts
import {Easing} from 'remotion';
import {loadVariableFont} from '@remotion/google-fonts/Anybody';
import {loadFont as loadSpaceMono} from '@remotion/google-fonts/SpaceMono';

// Anybody is a VARIABLE font: width 50-150 ('wdth') and weight 100-900 ('wght'). Kinetic type lives on those two axes.
export const ANY = loadVariableFont('normal', {subsets: ['latin']}).fontFamily;
// Space Mono: terminal, code, labels. Advance width = 0.612 em.
export const MONO = loadSpaceMono('normal', {weights: ['400', '700'], subsets: ['latin']}).fontFamily;

// One acid green on black, white for contrast, two dark greens for secondary lines. Nothing else.
export const C = {
  black: '#050805',
  acid: '#C2FF3D',
  white: '#F1F5EE',
  deep: '#0F2A12',
  moss: '#1F4D22',
  dim: '#7E9C63',
};
// Phosphor glow: fixed radius, never animated.
export const GLOW = '0 0 18px rgba(194,255,61,0.38), 0 0 3px rgba(194,255,61,0.5)';

export const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EXPO_IN = Easing.bezier(0.7, 0, 0.84, 0);
export const EXPO_IO = Easing.bezier(0.87, 0, 0.13, 1);
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const prog = (t: number, from: number, len: number, ease: (x: number) => number = EXPO_OUT) => ease(clamp01((t - from) / Math.max(1e-6, len)));
/** font-variation-settings for Anybody. */
export const vf = (wdth: number, wght: number) => `'wdth' ${wdth.toFixed(1)}, 'wght' ${Math.round(wght)}`;
/** The cursor blinks on the GLOBAL frame (1 s period) so the loop seam is invisible. */
export const cursorOn = (frame: number) => Math.floor(frame / 25) % 2 === 0;
```
#### `kit/layout.ts`
```ts
// Talking-head mode: the webcam card sits top-right (x 1520-1880, y 40-490).
// Content is centred on x = 760 and nothing important goes in x > 1470 && y < 530.
export type Layout = {cx: number; cy: number; maxW: number; webcam: boolean};
export const getLayout = (webcam: boolean): Layout => ({cx: webcam ? 760 : 960, cy: 540, maxW: webcam ? 1340 : 1640, webcam});
```
#### `kit/timeline.ts`
```ts
// Beats -> frames. Every animation is keyed to a beat start, so changing one beat's length re-times the rest.
export type BeatLike = {id: string; sec: number};
export const makeTimeline = (beats: BeatLike[], fps: number) => {
  const starts: Record<string, number> = {};
  let acc = 0;
  for (const b of beats) {
    starts[b.id] = Math.round(acc * fps);
    acc += b.sec;
  }
  const total = Math.round(acc * fps);
  const index = (id: string) => {
    const i = beats.findIndex((b) => b.id === id);
    if (i < 0) throw new Error(`Unknown beat "${id}"`);
    return i;
  };
  const start = (id: string) => starts[beats[index(id)].id];
  const end = (id: string) => {
    const i = index(id);
    return i + 1 < beats.length ? starts[beats[i + 1].id] : total;
  };
  return {start, end, dur: (id: string) => end(id) - start(id), mid: (id: string) => Math.round((start(id) + end(id)) / 2), total, fps, sec: (s: number) => s * fps};
};
export type Timeline = ReturnType<typeof makeTimeline>;
```
#### `kit/scene.ts`
```ts
// Every scene gets the same props. t = frames since its beat started, dur = the beat length in frames.
export type SceneProps = {t: number; dur: number; cx: number; webcam: boolean; frame: number; fps: number};
```
#### `kit/textures.ts`
```ts
// Textures painted once into a canvas and cached as data URLs (never per-frame noise).
const cache: Record<string, string> = {};
const mulberry = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const grainTile = () => {
  if (cache.grain) return cache.grain;
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(256, 256);
  const r = mulberry(7);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = r() * 255;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  cache.grain = c.toDataURL();
  return cache.grain;
};
/**
 * Scanlines baked into one 1920x1080 image: a soft dark line every 4 px. Never draw scanlines this fine with a CSS
 * repeating-linear-gradient: Chrome aliases it into moire bands and a diagonal seam (seen in QA).
 */
export const scanlines = () => {
  if (cache.scan) return cache.scan;
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = 1920;
  c.height = 1080;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const rows = [0.02, 0.14, 0.14, 0.02];
  for (let y = 0; y < 1080; y++) {
    ctx.fillStyle = `rgba(0,0,0,${rows[y % 4]})`;
    ctx.fillRect(0, y, 1920, 1);
  }
  cache.scan = c.toDataURL();
  return cache.scan;
};
/** Ordered-dither thresholds (Bayer 4x4), 0..1. */
export const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
```
#### `kit/Crt.tsx`
```tsx
import React from 'react';
import {AbsoluteFill, Img, random} from 'remotion';
import {grainTile, scanlines} from './textures';

/** The CRT screen, always on top: fine static scanlines, a vignette and moving grain. */
export const Crt: React.FC<{frame: number}> = ({frame}) => {
  const ox = Math.floor(random(`gx${frame}`) * 256);
  const oy = Math.floor(random(`gy${frame}`) * 256);
  return (
    <>
      <Img src={scanlines()} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 72% 70% at 50% 50%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.5) 100%)'}} />
      <AbsoluteFill style={{backgroundImage: `url(${grainTile()})`, backgroundPosition: `${ox}px ${oy}px`, opacity: 0.07, mixBlendMode: 'overlay'}} />
    </>
  );
};

/** A bright scan band that sweeps down the screen once while p goes 0 -> 1. */
export const ScanSweep: React.FC<{p: number}> = ({p}) => {
  if (p <= 0 || p >= 1) return null;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: -220 + p * 1520,
          width: 1920,
          height: 220,
          background: 'linear-gradient(180deg, rgba(194,255,61,0) 0%, rgba(194,255,61,0.07) 70%, rgba(214,255,120,0.26) 97%, rgba(194,255,61,0) 100%)',
          mixBlendMode: 'screen',
        }}
      />
    </AbsoluteFill>
  );
};
```
#### `kit/Stretch.tsx`
```tsx
import React from 'react';
import {ANY, C, EXPO_IN, EXPO_OUT, GLOW, mix, prog, vf} from './theme';

/**
 * "Stretch-in": the word cuts in narrow and heavy (wdth 50), holds 2 frames, then expands to `to` width in 0.35 s
 * (expo-out) while its tracking tightens. Exit: it snaps back narrow in 0.22 s and cuts out at `outAt`.
 * `wght` may change every frame (a breathing weight).
 */
export const Stretch: React.FC<{
  text: string;
  t: number;
  inAt: number;
  outAt?: number;
  size: number;
  color?: string;
  wght?: number;
  to?: number;
  glow?: boolean;
  lineHeight?: number;
  style?: React.CSSProperties;
  fps?: number;
}> = ({text, t, inAt, outAt = Infinity, size, color = C.acid, wght = 900, to = 150, glow = true, lineHeight = 0.9, style, fps = 50}) => {
  if (t < inAt || t >= outAt) return null;
  const pIn = prog(t, inAt + 2, 0.35 * fps, EXPO_OUT);
  const pOut = Number.isFinite(outAt) ? prog(t, outAt - 0.22 * fps, 0.22 * fps, EXPO_IN) : 0;
  const w = mix(50, to, pIn) - (to - 50) * 0.9 * pOut;
  const ls = mix(0.14, -0.01, pIn) + 0.08 * pOut;
  return (
    <div
      style={{
        fontFamily: ANY,
        fontSize: size,
        lineHeight,
        fontWeight: Math.round(wght),
        fontVariationSettings: vf(w, wght),
        letterSpacing: `${ls.toFixed(4)}em`,
        marginRight: `${(-ls).toFixed(4)}em`,
        color,
        textShadow: glow ? GLOW : undefined,
        whiteSpace: 'pre',
        transform: 'translateZ(0)',
        ...style,
      }}
    >
      {text}
    </div>
  );
};
```
#### `kit/Scramble.tsx`
```tsx
import React from 'react';
import {random} from 'remotion';

const GLYPHS = '!<>-_/[]{}=+*^?#%&01XZ$';
/**
 * Scramble-decode: each letter flickers through seeded random glyphs (new glyph every 2 frames), then locks to its
 * final letter, left to right over `dur` seconds. Before `outAt` it scrambles again right to left and cuts out.
 * Every letter keeps the width of its final letter, so the line never shifts.
 */
export const Scramble: React.FC<{
  text: string;
  t: number;
  inAt: number;
  outAt?: number;
  dur?: number;
  seed: string;
  style?: React.CSSProperties;
  fps?: number;
}> = ({text, t, inAt, outAt = Infinity, dur = 0.6, seed, style, fps = 50}) => {
  if (t < inAt || t >= outAt) return null;
  const n = Math.max(1, text.length - 1);
  return (
    <div style={{whiteSpace: 'pre', transform: 'translateZ(0)', ...style}}>
      {text.split('').map((ch, i) => {
        if (ch === ' ') return <span key={i}> </span>;
        const lockAt = inAt + 2 + (i / n) * dur * fps;
        const unlockAt = Number.isFinite(outAt) ? outAt - 0.3 * fps + ((n - i) / n) * 0.22 * fps : Infinity;
        const locked = t >= lockAt && t < unlockAt;
        const g = GLYPHS[Math.floor(random(`${seed}-${i}-${Math.floor(t / 2)}`) * GLYPHS.length)];
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block'}}>
            <span style={{visibility: locked ? 'visible' : 'hidden'}}>{ch}</span>
            {locked ? null : <span style={{position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center', opacity: 0.8}}>{g}</span>}
          </span>
        );
      })}
    </div>
  );
};
```
#### `kit/Prompt.tsx`
```tsx
import React from 'react';
import {C, GLOW, MONO, cursorOn} from './theme';

/** A terminal prompt line: "> " + text + a block cursor. cursor: solid while typing, blink when idle. y = line centre. */
export const Prompt: React.FC<{x: number; y: number; text: string; cursor: 'solid' | 'blink' | 'none'; frame: number; size?: number}> = ({
  x,
  y,
  text,
  cursor,
  frame,
  size = 44,
}) => {
  const show = cursor === 'solid' || (cursor === 'blink' && cursorOn(frame));
  return (
    <div style={{position: 'absolute', left: x, top: y - size * 0.7, height: size * 1.4, display: 'flex', alignItems: 'center', fontFamily: MONO, fontSize: size, color: C.acid, textShadow: GLOW, whiteSpace: 'pre', transform: 'translateZ(0)'}}>
      <span>{`> ${text}`}</span>
      <span style={{display: 'inline-block', width: size * 0.56, height: size * 1.02, background: C.acid, opacity: show ? 0.95 : 0, boxShadow: GLOW.replace(/,.*$/, ''), marginLeft: 2}} />
    </div>
  );
};
/** Characters typed at `cps` since frame `at`. */
export const typed = (text: string, t: number, at: number, cps: number, fps = 50) => text.slice(0, Math.max(0, Math.floor(((t - at) / fps) * cps)));
```
#### `kit/Chroma.tsx`
```tsx
import React from 'react';

/**
 * Motion blur for this style: never a soft blur. A fast move gets a chromatic split in the palette:
 * an acid-green ghost on one side and a white ghost on the other, `d` px apart (proportional to speed).
 */
export const Chroma: React.FC<{id: string; d: number; children: React.ReactNode}> = ({id, d, children}) => {
  const on = Math.abs(d) > 0.4;
  return (
    <>
      {on ? (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <defs>
            <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
              <feOffset in="SourceGraphic" dx={-d} dy={0} result="a" />
              <feColorMatrix in="a" type="matrix" values="0 0 0 0 0.76  0 0 0 0 1  0 0 0 0 0.24  0 0 0 0.62 0" result="ag" />
              <feOffset in="SourceGraphic" dx={d} dy={0} result="b" />
              <feColorMatrix in="b" type="matrix" values="0 0 0 0 0.95  0 0 0 0 0.96  0 0 0 0 0.93  0 0 0 0.5 0" result="bw" />
              <feMerge>
                <feMergeNode in="ag" />
                <feMergeNode in="bw" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
        </svg>
      ) : null}
      <div style={{position: 'absolute', inset: 0, filter: on ? `url(#${id})` : undefined}}>{children}</div>
    </>
  );
};
```
#### `kit/Slices.tsx`
```tsx
import React from 'react';
import {AbsoluteFill, random} from 'remotion';

/**
 * Glitch smear: the content is cut into horizontal slices that jump sideways. Seeded; the pattern changes every
 * `every` frames. amount 0 renders the content once, untouched; amount 1 = jumps up to 170 px.
 */
export const Slices: React.FC<{amount: number; seed: string; frame: number; n?: number; every?: number; children: React.ReactNode}> = ({
  amount,
  seed,
  frame,
  n = 9,
  every = 2,
  children,
}) => {
  if (amount <= 0.001) return <AbsoluteFill>{children}</AbsoluteFill>;
  const tick = Math.floor(frame / every);
  const cuts: number[] = [0];
  for (let i = 1; i < n; i++) cuts.push(Math.round((i / n) * 1080 + (random(`${seed}c${i}-${tick}`) - 0.5) * (1080 / n) * 0.8));
  cuts.push(1080);
  return (
    <AbsoluteFill>
      {cuts.slice(0, -1).map((y0, i) => {
        const y1 = cuts[i + 1];
        const still = random(`${seed}s${i}-${tick}`) < 0.35;
        const dx = still ? 0 : (random(`${seed}d${i}-${tick}`) - 0.5) * 2 * amount * 170;
        return (
          <AbsoluteFill key={i} style={{clipPath: `inset(${y0}px 0px ${1080 - y1}px 0px)`, transform: `translateX(${dx.toFixed(1)}px)`}}>
            {children}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
```
#### `kit/Grid.tsx`
```tsx
import React from 'react';
import {C, EXPO_IN, EXPO_OUT, prog} from './theme';

/**
 * Brutalist grid: thin lines that draw in from the top-left (staggered), retract before `outAt`.
 * Lines sit on a `step` px grid inside the box [x0,x1] x [y0,y1].
 */
export const Grid: React.FC<{t: number; inAt: number; outAt: number; x0: number; x1: number; y0: number; y1: number; step?: number; color?: string; fps?: number}> = ({
  t,
  inAt,
  outAt,
  x0,
  x1,
  y0,
  y1,
  step = 120,
  color = C.moss,
  fps = 50,
}) => {
  const out = prog(t, outAt - 0.25 * fps, 0.25 * fps, EXPO_IN);
  const lines: React.ReactNode[] = [];
  let k = 0;
  for (let x = x0; x <= x1 + 0.5; x += step, k++) {
    const p = prog(t, inAt + k * 1.2, 0.5 * fps, EXPO_OUT) * (1 - out);
    lines.push(<line key={`v${x}`} x1={x} y1={y0} x2={x} y2={y0 + (y1 - y0) * p} />);
  }
  k = 0;
  for (let y = y0; y <= y1 + 0.5; y += step, k++) {
    const p = prog(t, inAt + k * 1.2, 0.5 * fps, EXPO_OUT) * (1 - out);
    lines.push(<line key={`h${y}`} x1={x0} y1={y} x2={x0 + (x1 - x0) * p} y2={y} />);
  }
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <g stroke={color} strokeWidth={1.5} shapeRendering="crispEdges">
        {lines}
      </g>
    </svg>
  );
};

/** Registration mark: a circle with a cross through it. */
export const RegMark: React.FC<{x: number; y: number; p: number; color?: string}> = ({x, y, p, color = C.acid}) =>
  p <= 0 ? null : (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <g stroke={color} strokeWidth={2} fill="none" opacity={Math.min(0.999, p)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * p})`}>
        <circle r={13} />
        <line x1={-24} y1={0} x2={24} y2={0} />
        <line x1={0} y1={-24} x2={0} y2={24} />
      </g>
    </svg>
  );
```
#### `kit/Ascii.tsx`
```tsx
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, MONO} from './theme';

const RAMP = ' .:-=+*#%@';
/**
 * A full-screen field of monospace characters. `level(col, row)` (0..1) picks each character from a density ramp,
 * so any noise field becomes ASCII art. Built as one string per row: cheap even at 130 x 45 characters.
 */
export const AsciiField: React.FC<{level: (c: number, r: number) => number; cell?: number; color?: string; opacity?: number}> = ({
  level,
  cell = 24,
  color = C.acid,
  opacity = 0.92,
}) => {
  const cols = Math.ceil(1920 / (cell * 0.612)) + 1;
  const rows = Math.ceil(1080 / cell);
  const lines: string[] = [];
  for (let r = 0; r < rows; r++) {
    let s = '';
    for (let c = 0; c < cols; c++) {
      const v = level(c, r);
      s += v <= 0 ? ' ' : RAMP[Math.min(RAMP.length - 1, Math.floor(v * RAMP.length))];
    }
    lines.push(s);
  }
  return (
    <AbsoluteFill style={{fontFamily: MONO, fontSize: cell, lineHeight: `${cell}px`, color, opacity, whiteSpace: 'pre', textShadow: '0 0 8px rgba(194,255,61,0.3)'}}>
      {lines.map((l, r) => (
        <div key={r} style={{height: cell}}>
          {l}
        </div>
      ))}
    </AbsoluteFill>
  );
};
/** Cell size helpers so effects can aim at a screen point. */
export const asciiCell = (x: number, y: number, cell = 24) => ({c: x / (cell * 0.612), r: y / cell});
```
#### `kit/Dither.tsx`
```tsx
import React, {useLayoutEffect, useRef} from 'react';
import {BAYER4} from './textures';

type V3 = [number, number, number];
const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
/**
 * A shaded 3D object drawn with ordered (Bayer 4x4) dithering on a small canvas, shown with hard pixels
 * (image-rendering: pixelated). The shape is a rounded box ray-marched per pixel: radius = half-size is a sphere,
 * a small radius is a cube, so `morph` 0 -> 1 turns the sphere into a cube. `reveal` 0..1 dithers it in and out.
 */
export const DitherObject: React.FC<{
  morph: number;
  yaw: number;
  pitch: number;
  reveal?: number;
  light?: V3;
  res?: number;
  px?: number;
  rgb?: V3;
}> = ({morph, yaw, pitch, reveal = 1, light = [-0.55, 0.7, -0.45], res = 150, px = 4, rgb = [194, 255, 61]}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const img = ctx.createImageData(res, res);
    const d = img.data;
    const B = 0.74;
    const R = B + (0.06 - B) * Math.min(1, Math.max(0, morph));
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const L = norm(light);
    // world -> object: rotate by -yaw (Y) then -pitch (X)
    const toObj = (x: number, y: number, z: number): V3 => {
      const x1 = cy * x - sy * z;
      const z1 = sy * x + cy * z;
      return [x1, cp * y + sp * z1, -sp * y + cp * z1];
    };
    const sdf = (x: number, y: number, z: number) => {
      const [ox, oy, oz] = toObj(x, y, z);
      const qx = Math.abs(ox) - B + R;
      const qy = Math.abs(oy) - B + R;
      const qz = Math.abs(oz) - B + R;
      const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0));
      return out + Math.min(Math.max(qx, qy, qz), 0) - R;
    };
    const camZ = -3.4;
    const focal = 3.2;
    for (let j = 0; j < res; j++) {
      for (let i = 0; i < res; i++) {
        const u = ((i + 0.5) / res) * 2 - 1;
        const v = 1 - ((j + 0.5) / res) * 2;
        const rd = norm([u, v, focal]);
        let t = 1.9;
        let hit = false;
        let px3 = 0;
        let py3 = 0;
        let pz3 = 0;
        for (let s = 0; s < 48; s++) {
          px3 = rd[0] * t;
          py3 = rd[1] * t;
          pz3 = camZ + rd[2] * t;
          const dist = sdf(px3, py3, pz3);
          if (dist < 0.0015) {
            hit = true;
            break;
          }
          t += dist;
          if (t > 5.2) break;
        }
        const k = (j * res + i) * 4;
        if (!hit) {
          d[k + 3] = 0;
          continue;
        }
        const e = 0.002;
        const n = norm([
          sdf(px3 + e, py3, pz3) - sdf(px3 - e, py3, pz3),
          sdf(px3, py3 + e, pz3) - sdf(px3, py3 - e, pz3),
          sdf(px3, py3, pz3 + e) - sdf(px3, py3, pz3 - e),
        ]);
        const lam = Math.max(0, -(n[0] * L[0] + n[1] * L[1] + n[2] * L[2]));
        const rim = Math.pow(1 - Math.max(0, -n[2]), 3) * 0.25;
        const shade = Math.min(1, (0.08 + lam * 0.92 + rim) * reveal);
        const on = shade > BAYER4[(j % 4) * 4 + (i % 4)];
        d[k] = rgb[0];
        d[k + 1] = rgb[1];
        d[k + 2] = rgb[2];
        d[k + 3] = on ? 255 : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [morph, yaw, pitch, reveal, light, res, rgb]);
  return <canvas ref={ref} width={res} height={res} style={{width: res * px, height: res * px, imageRendering: 'pixelated', display: 'block'}} />;
};
```
#### `kit/WireGlobe.tsx`
```tsx
import React from 'react';
import {geoContains} from 'd3-geo';
import {feature} from 'topojson-client';
import landTopo from 'world-atlas/land-110m.json';
import {random} from 'remotion';
import {C} from './theme';

type V3 = [number, number, number];
const RAD = Math.PI / 180;
const toV = (lon: number, lat: number): V3 => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];

let DOTS: V3[] | null = null;
/** Land as a dot matrix: a 3-degree grid tested against the 110m world land shape, computed once. */
const landDots = () => {
  if (DOTS) return DOTS;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const topo = landTopo as any;
  const land = feature(topo, topo.objects.land);
  const out: V3[] = [];
  for (let lat = -56; lat <= 78; lat += 3) {
    const step = 3 / Math.max(0.3, Math.cos(lat * RAD));
    for (let lon = -180; lon < 180; lon += step) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if (geoContains(land as any, [lon, lat])) out.push(toV(lon, lat));
    }
  }
  DOTS = out;
  return out;
};

export type Arc = {from: [number, number]; to: [number, number]; at: number};
/**
 * Wireframe globe in SVG (no WebGL): a graticule, land as a dot matrix, and data arcs that lift off the surface
 * with a packet travelling along each. Front half bright, back half dim. Times in frames, relative to the scene.
 */
export const WireGlobe: React.FC<{
  t: number;
  cx: number;
  cy: number;
  r: number;
  yaw: number;
  tilt?: number;
  reveal: number;
  arcs: Arc[];
  fps?: number;
}> = ({t, cx, cy, r, yaw, tilt = 0.32, reveal, arcs, fps = 50}) => {
  const cyw = Math.cos(yaw);
  const syw = Math.sin(yaw);
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const rot = (v: V3): V3 => {
    const x = cyw * v[0] + syw * v[2];
    const z = -syw * v[0] + cyw * v[2];
    return [x, ct * v[1] - st * z, st * v[1] + ct * z];
  };
  const P = (v: V3) => ({x: cx + v[0] * r, y: cy - v[1] * r, z: v[2]});
  // graticule
  const front: string[] = [];
  const back: string[] = [];
  const addLine = (pts: V3[], key: number) => {
    let cur: {x: number; y: number}[] = [];
    let curFront = true;
    const flush = () => {
      if (cur.length > 1) (curFront ? front : back).push(cur.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(''));
      cur = [];
    };
    pts.forEach((v, i) => {
      const q = P(rot(v));
      const f = q.z >= 0;
      if (i === 0) curFront = f;
      if (f !== curFront) {
        cur.push(q);
        flush();
        curFront = f;
      }
      cur.push(q);
    });
    flush();
    return key;
  };
  const lonShow = Math.floor(reveal * 24 + 0.0001);
  for (let k = 0; k < 24; k++) {
    if (k >= lonShow) break;
    const lon = k * 15;
    const pts: V3[] = [];
    for (let lat = -90; lat <= 90; lat += 5) pts.push(toV(lon, lat));
    addLine(pts, k);
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    if (reveal < 0.3 + ((lat + 75) / 150) * 0.6) continue;
    const pts: V3[] = [];
    for (let lon = 0; lon <= 360; lon += 5) pts.push(toV(lon, lat));
    addLine(pts, lat);
  }
  const dots = landDots();
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.moss} strokeWidth={2} opacity={Math.min(0.999, reveal)} />
      <path d={back.join('')} fill="none" stroke={C.moss} strokeWidth={1.2} opacity={0.75} />
      <path d={front.join('')} fill="none" stroke={C.acid} strokeWidth={1.3} opacity={0.32} />
      <g fill={C.acid}>
        {dots.map((v, i) => {
          if (random(`dot${i}`) > reveal * 1.15 - 0.1) return null;
          const q = P(rot(v));
          if (q.z < 0.02) return null;
          const s = 2.2 + 1.6 * q.z;
          return <rect key={i} x={q.x - s / 2} y={q.y - s / 2} width={s} height={s} opacity={0.45 + 0.54 * q.z} />;
        })}
      </g>
      {arcs.map((a, i) => {
        const life = t - a.at;
        if (life < 0 || life > 1.7 * fps) return null;
        const A = toV(a.from[0], a.from[1]);
        const Bv = toV(a.to[0], a.to[1]);
        const w = Math.acos(Math.min(1, A[0] * Bv[0] + A[1] * Bv[1] + A[2] * Bv[2]));
        const at = (s: number) => {
          const k1 = Math.sin((1 - s) * w) / Math.sin(w);
          const k2 = Math.sin(s * w) / Math.sin(w);
          const lift = 1 + 0.22 * w * Math.sin(Math.PI * s);
          return P(rot([(k1 * A[0] + k2 * Bv[0]) * lift, (k1 * A[1] + k2 * Bv[1]) * lift, (k1 * A[2] + k2 * Bv[2]) * lift]));
        };
        const grow = Math.min(1, life / (0.7 * fps));
        const fade = 1 - Math.max(0, (life - 1.4 * fps) / (0.3 * fps));
        const N = 40;
        const pts = [];
        for (let s = 0; s <= N * grow; s++) pts.push(at(s / N));
        const d = pts.map((p, k) => `${k ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
        const packetS = Math.min(1, Math.max(0, (life - 0.35 * fps) / (0.9 * fps)));
        const pk = at(packetS);
        const ping = Math.max(0, (life - 1.25 * fps) / (0.45 * fps));
        const end = at(1);
        const start = at(0);
        return (
          <g key={i} opacity={Math.max(0, Math.min(0.999, fade))}>
            <path d={d} fill="none" stroke={C.acid} strokeWidth={8} opacity={0.12} />
            <path d={d} fill="none" stroke={C.acid} strokeWidth={3} opacity={0.95} />
            <rect x={start.x - 5} y={start.y - 5} width={10} height={10} fill={C.acid} />
            {packetS > 0 && packetS < 1 ? (
              <>
                <rect x={pk.x - 14} y={pk.y - 14} width={28} height={28} fill={C.acid} opacity={0.25} />
                <rect x={pk.x - 8} y={pk.y - 8} width={16} height={16} fill={C.white} />
              </>
            ) : null}
            {ping > 0 && ping < 1 ? (
              <rect x={end.x - 6 - ping * 22} y={end.y - 6 - ping * 22} width={12 + ping * 44} height={12 + ping * 44} fill="none" stroke={C.acid} strokeWidth={2} opacity={1 - ping} />
            ) : null}
            {life > 1.2 * fps ? <rect x={end.x - 5} y={end.y - 5} width={10} height={10} fill={C.acid} /> : null}
          </g>
        );
      })}
    </svg>
  );
};
```
#### `kit/Scope.tsx`
```tsx
import React from 'react';
import {noise2D} from '@remotion/noise';
import {C} from './theme';

/**
 * Oscilloscope: a screen with a 10 x 8 division grid, a centre cross with ticks, and a glowing trace that leaves a
 * short phosphor trail (the last 3 frames, fading). `amp(sec)` is the signal strength 0..1.
 */
export const Scope: React.FC<{sec: number; x: number; y: number; w: number; h: number; amp: (s: number) => number; reveal: number; fps?: number}> = ({
  sec,
  x,
  y,
  w,
  h,
  amp,
  reveal,
  fps = 50,
}) => {
  const trace = (s: number) => {
    const a = amp(s);
    const pts: string[] = [];
    const n = 260;
    for (let k = 0; k <= n; k++) {
      const xn = k / n;
      if (xn > reveal) break;
      const env = Math.pow(Math.sin(Math.PI * xn), 0.35);
      const v = (0.55 * Math.sin(2 * Math.PI * 3.1 * xn - 6.3 * s) + 0.26 * Math.sin(2 * Math.PI * 8.2 * xn + 9.4 * s) + 0.2 * noise2D('scope', xn * 16, s * 2.4)) * a * env;
      pts.push(`${k ? 'L' : 'M'}${(x + xn * w).toFixed(1)} ${(y + h / 2 - v * h * 0.42).toFixed(1)}`);
    }
    return pts.join('');
  };
  const grid: React.ReactNode[] = [];
  for (let i = 1; i < 10; i++) grid.push(<line key={`gv${i}`} x1={x + (i * w) / 10} y1={y} x2={x + (i * w) / 10} y2={y + h} />);
  for (let j = 1; j < 8; j++) grid.push(<line key={`gh${j}`} x1={x} y1={y + (j * h) / 8} x2={x + w} y2={y + (j * h) / 8} />);
  const ticks: React.ReactNode[] = [];
  for (let i = 0; i <= 50; i++) ticks.push(<line key={`tx${i}`} x1={x + (i * w) / 50} y1={y + h / 2 - 6} x2={x + (i * w) / 50} y2={y + h / 2 + 6} />);
  for (let j = 0; j <= 40; j++) ticks.push(<line key={`ty${j}`} x1={x + w / 2 - 6} y1={y + (j * h) / 40} x2={x + w / 2 + 6} y2={y + (j * h) / 40} />);
  const op = Math.min(0.999, reveal * 1.5);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <rect x={x} y={y} width={w} height={h} fill={C.deep} fillOpacity={0.35} stroke={C.acid} strokeOpacity={0.55} strokeWidth={2} opacity={op} />
      <g stroke={C.moss} strokeWidth={1.2} opacity={op} shapeRendering="crispEdges">
        {grid}
      </g>
      <g stroke={C.acid} strokeWidth={1.2} opacity={op * 0.45}>
        {ticks}
      </g>
      {[3, 2, 1].map((k) => (
        <path key={k} d={trace(sec - k / fps)} fill="none" stroke={C.acid} strokeWidth={2.5} opacity={0.12 * (4 - k)} />
      ))}
      <path d={trace(sec)} fill="none" stroke={C.acid} strokeWidth={9} opacity={0.14} strokeLinejoin="round" />
      <path d={trace(sec)} fill="none" stroke="#E4FF9E" strokeWidth={2.6} strokeLinejoin="round" />
    </svg>
  );
};
```

## Wiring a video (the skeleton)
One scene per beat, hard cuts, a 2-frame slice glitch on every cut, the CRT on top:
```tsx
const BEATS = [{id: 'open', sec: 4}, {id: 'terminal', sec: 5.5}, {id: 'globe', sec: 6}, {id: 'stat', sec: 4.5}];
export const MyVideo: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const {cx} = getLayout(webcam);
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const beat = BEATS.find((b) => frame >= T.start(b.id) && frame < T.end(b.id)) ?? BEATS[0];
  const p: SceneProps = {t: frame - T.start(beat.id), dur: T.dur(beat.id), cx, webcam, frame, fps: 50};
  const onCut = BEATS.slice(1).some((b) => frame === T.start(b.id) || frame === T.start(b.id) - 1);
  const scene = beat.id === 'open' ? <Open {...p} /> : beat.id === 'terminal' ? <Terminal {...p} /> : beat.id === 'globe' ? <Globe {...p} /> : <Stat {...p} />;
  return (
    <AbsoluteFill style={{background: C.black, overflow: 'hidden'}}>
      <Slices amount={onCut ? 0.5 : 0} seed="cut" frame={frame} every={1} n={7}>{scene}</Slices>
      <Crt frame={frame} />
    </AbsoluteFill>
  );
};
```
A scene receives `SceneProps` (`t` = frames since its beat began, `dur`, `cx`, `webcam`, `frame`, `fps`), draws in plain
1920x1080 coordinates around `cx`, keys everything to `t`, and makes its text exit 2 frames before `dur` (`outAt={dur - 2}`).

## Recipes
- **Open:** `Prompt` with a blinking cursor, `typed()` a command at ~24 cps, the line snaps up, `[ok] ...` prints,
  `ScanSweep` passes, then a one-word `Stretch` headline (250-300 px) and a `Scramble` sub-line in dim mono.
- **Terminal:** a 1240 x 680 window that snaps open on `scaleY` (with `Chroma` from its speed), commands typed at
  40 cps, `[ok]` log lines printed instantly, an ASCII bar `[####......]` filling over 0.8 s (no counting percent, just
  `100%` at the end), then a payoff word in an acid block (`scaleX` snap + `Scramble` in Anybody, black on acid).
- **Globe:** `WireGlobe` (graticule + land dot matrix from world-atlas + arcs that lift off the surface with a white
  packet and a ping on arrival). Spin it slowly (`yaw = start + sec * 0.32`) and ORDER the arcs so each launches on the
  side facing the camera (facing longitude = -yaw). Exit like a CRT turning off: `scaleY` to 0 in 0.28 s with `Chroma`.
- **Dithered object:** `DitherObject` (a ray-marched rounded box, Bayer 4x4, 150 x 150 px canvas shown at 4x with
  hard pixels). `morph` 0 -> 1 = sphere -> cube; `reveal` dithers it in and out. Frame it with 4 `RegMark`s and mono
  labels that re-`Scramble` when the form changes.
- **Big stat:** `Grid` (draws in from the top-left), the number as a huge `Stretch` (430 px), the unit beside it in
  white, a label above, a bar that grows under it, and a boxed `SAMPLE DATA` tag whenever the number is not real.
- **Glitch beat (2 s):** the previous frame frozen and torn (`Slices` 0.25 -> 1 + `Chroma`), then one white word
  under light slices with 2 big tears, over a scrolling hex dump in dark green. No full-frame flashes.
- **Waveform:** `Scope` (10 x 8 division grid, glowing trace with a 3-frame phosphor trail) and a headline whose
  `wght` follows the signal (`Stretch` accepts a new weight every frame). Pulses slower than 3 per second.
- **Invert:** acid background, the same word on 3 lines at wdth 50 / 100 / 150, each slamming in from alternating
  sides, indented 0 / 70 / 140 px.
- **Loop / ending:** `AsciiField` whose density drains into a point (the cursor) over 2.8 s, then the idle `Prompt`
  exactly as at frame 0. The cursor blinks on the GLOBAL frame with a 1 s period, so 40 s = 40 blinks: seamless.

## Workflow
1. Split the script into beats (one idea, 2-6 s each), write `BEATS` with what is on screen.
2. Pick a recipe per beat. Keep ONE headline per beat, max 3 words.
3. Build scenes; check text widths at their widest state (wdth 150) against the frame and the webcam zone.
4. QA with stills: every second, both frames of every cut, the first/last 3 frames (`npx remotion still`).
5. Render only when the user approves.

## Talking-head mode (`webcam: true`)
Webcam card top-right (x 1520-1880, y 40-490). Centre content on x = 760 (`getLayout(true).cx`); nothing important in
x > 1470 && y < 530. Use the smaller headline sizes given in the recipes.

## Rules
- [ ] Only black, acid, white and the two dark greens. Glow radius fixed; animate opacity, never blur size.
- [ ] Hard cuts with a 2-frame slice glitch; no crossfades, no soft blur, no bouncy easing.
- [ ] No flashing faster than 3 times a second; at most one full-frame invert per 10 s.
- [ ] Text >= 44 px (labels >= 32 px), readable for >= 1.3 s. No rolling counters; sample numbers say SAMPLE.
- [ ] No Matrix rain, no stock "hacker" hoodies, no neon rainbow.
- [ ] Deterministic: `random(seed)`, `@remotion/noise`; canvases are redrawn from props in `useLayoutEffect`.
- [ ] Never draw fine scanlines with a CSS `repeating-linear-gradient`: Chrome aliases it into moire bands and a
      diagonal seam. Use the baked `scanlines()` image.
