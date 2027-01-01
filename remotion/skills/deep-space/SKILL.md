---
name: deep-space
description: >-
  Cinematic blue deep-space motion graphics for YouTube videos, built in Remotion: realistic turning planets shaded
  like 3D (textures, sunlight, atmospheres, rings with real shadows), glowing orbits, a 3D starfield with
  fly-throughs and star streaks, warp-in titles, clean educational fact cards, light-year rulers, black holes,
  glowing spiral galaxies and film grain. Use it when the user wants a space edit, astronomy, science or universe explainer
  graphics, "Astrum / melodysheep style" space visuals, planets and solar-system animations, scale comparisons, or wants
  a script or voice-over turned into blue cinematic space scenes, with or without a talking-head webcam.
---

# Deep Space

Blue, cinematic, calm. The camera travels through one continuous space: it flies forward into a scene (stars stretch
into streaks), drifts sideways to the next one (everything slides crisply), and every scene is a few big things done
beautifully: a planet, an orbit, a number, a line of text. Less text is more: let the picture carry the scene.

## The look
- **Background:** deep gradient `#030716 -> #07123A -> #0B1A55`, soft blue nebula clouds painted once into a canvas
  (never per-frame noise), a 3D starfield that wraps around the camera, a few bright stars with a soft halo (only
  every other one with short cross spikes: more, or longer, looks like clip-art sparkles),
  a soft vignette, and fine static film grain over everything (two baked layers, one adds light specks, one dark).
- **Palette:** blue `#3F6BFF`, ice `#9DB4FF`, ice-light `#DCE6FF`, white, dim `#8E9AC0`. Warm colours only where
  nature puts them: sun `#FFD08A` / `#FF9E4A`, gas-giant bands `#E9B48A #C99A6B #F3E3C3`, Mars `#C2563F`.
- **Type:** Unbounded 700/800 for titles (wide, slightly tracked), Inter 600/700 for labels. Few words, big.
- **Text reveal ("warp-in"):** each letter starts big, blurred and spread out, then settles sharp in 0.7 s with a 30 ms
  stagger. Exit: the letters spread and fade with a light blur. Labels hang on 2.4 px leader lines (no hairlines: the
  video is often shown small).
- **Planets:** each one is a canvas shaded pixel by pixel like a small 3D render (`Sphere`): a procedural surface
  texture wrapped on the ball and turning (Earth with oceans, land, ice and a separate cloud layer; banded Jupiter with
  its great red storm; Mars, Venus, Mercury, an ice giant, a boiling Sun), a soft day/night line lit from a real
  direction, limb darkening, an atmosphere that brightens toward the lit edge, a thin fixed-width halo, a sun glint on
  oceans. Rings have gaps and ringlets, pass behind and in front of the planet, the rings shadow the planet and the
  planet shadows the rings. Planets in the orbit diagram are lit BY the Sun, so one in front of it shows a crescent.
- **Fact cards (education):** navy glass panels (`InfoCard`): an overline, a title, a line that draws, then rows that
  slide in one by one: a big value over a small caption (`StatRow`, plain type, no icons or badges beside the words),
  or labelled bars (`BarRow`). Short, true facts only: one card per scene, beside the hero, never on top of it.
- **Motion:** smooth slow-fast-slow (`bezier(0.65,0,0.35,1)`), nothing bounces. Holds stand still (no slow push-in or
  drift); the life comes from ambient motion inside the scene (orbits turning, a disk spinning, a beam travelling).
- **No motion blur on scenes:** pans and fly-throughs move the scene planes crisply. Only the warp of a forward
  fly-through draws stars as streaks from where they were 1.4 frames ago; sideways pans move the stars as dots.

## Setup
1. New project: `npx create-video@latest --blank` (or use the user's existing Remotion project).
2. `npm i @remotion/google-fonts @remotion/noise @remotion/layout-utils`
3. Create the kit below in `src/deep-space/kit/` (keep the file names: they import each other).
4. Composition: 1920x1080, 50 fps. Duration = the sum of the beats.

## The kit
#### `kit/theme.ts`
```ts
import {Easing} from 'remotion';
import {loadFont as loadUnbounded} from '@remotion/google-fonts/Unbounded';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

// Fonts: Unbounded for titles (wide, cosmic), Inter for labels.
export const TITLE = loadUnbounded('normal', {weights: ['600', '700', '800'], subsets: ['latin']}).fontFamily;
export const BODY = loadInter('normal', {weights: ['500', '600', '700'], subsets: ['latin']}).fontFamily;

export const C = {
  spaceTop: '#030716',
  spaceMid: '#07123A',
  spaceLow: '#0B1A55',
  blue: '#3F6BFF',
  ice: '#9DB4FF',
  iceHi: '#DCE6FF',
  white: '#FFFFFF',
  dim: '#8E9AC0',
  sunCore: '#FFF6E0',
  sun: '#FFD08A',
  sunEdge: '#FF9E4A',
  sand: '#E9B48A',
  tan: '#C99A6B',
  cream: '#F3E3C3',
  rust: '#C2563F',
};

// Motion: smooth slow-fast-slow. Nothing bounces.
export const EASE = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0);
export const FLY = Easing.bezier(0.6, 0, 0.18, 1); // fly-through: gentle start, long glide in

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 -> 1 progress of a window that starts at `from` frames and lasts `len` frames, eased. */
export const prog = (t: number, from: number, len: number, ease: (x: number) => number = EASE) =>
  ease(clamp01((t - from) / Math.max(1, len)));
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
#### `kit/camera.ts`
```ts
import {clamp01} from './theme';

// One continuous space. The camera moves sideways (x) and forward (z). Each scene is a plane that is
// "at rest" when the camera sits at the scene's rest position; flying toward it makes it grow, panning slides it.
export type Vec = {x: number; z: number};
export type Move = {from: number; to: number; dx?: number; dz?: number; ease?: (t: number) => number};
export const FOCAL = 900;

export const camAt = (moves: Move[], f: number): Vec => {
  let x = 0;
  let z = 0;
  for (const m of moves) {
    const p = clamp01((f - m.from) / Math.max(1, m.to - m.from));
    const e = m.ease ? m.ease(p) : p;
    x += (m.dx ?? 0) * e;
    z += (m.dz ?? 0) * e;
  }
  return {x, z};
};

/** Screen transform (scale around the vanishing point + x shift) of a plane resting at `rest`. */
export const planeTransform = (rest: Vec, cam: Vec) => {
  const denom = FOCAL + (rest.z - cam.z);
  if (denom <= 30) return null;
  const s = FOCAL / denom;
  return {s, tx: (rest.x - cam.x) * s};
};

/** Fade a plane in from far away and out as the camera flies through it. */
export const planeOpacity = (s: number, far: [number, number] = [0.26, 0.46]) =>
  clamp01((s - far[0]) / (far[1] - far[0])) * (1 - clamp01((s - 1.6) / 1.1));
```
#### `kit/textures.ts`
```ts
import {noise3D} from '@remotion/noise';

// Textures are painted ONCE into a canvas and cached as data URLs (never per-frame noise filters).
const cache = new Map<string, string>();

const mulberry = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const paint = (key: string, w: number, h: number, fill: (d: Uint8ClampedArray) => void) => {
  const hit = cache.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(w, h);
  fill(img.data);
  ctx.putImageData(img, 0, 0);
  const url = c.toDataURL('image/png');
  cache.set(key, url);
  return url;
};

// Fractal noise sampled on a cylinder, so the texture tiles seamlessly left to right.
const fbm = (seed: string, x: number, y: number, z: number, octaves: number) => {
  let amp = 0.5;
  let f = 1;
  let sum = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * noise3D(seed, x * f, y * f, z * f);
    amp *= 0.5;
    f *= 2.03;
  }
  return sum;
};

export const grainTile = () =>
  paint('ds-grain', 256, 256, (d) => {
    const r = mulberry(1234);
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.floor(r() * 255);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
  });

/** Blue nebula clouds, 640x360, tiles horizontally. Isotropic noise: big soft clouds + thin bright wisps. */
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const nebulaTile = () =>
  paint('ds-nebula3', 640, 360, (d) => {
    const w = 640;
    const h = 360;
    const R = 0.64; // circumference ~4 noise units across the tile width
    const V = (2 * Math.PI * R * h) / w;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const th = (x / w) * Math.PI * 2;
        const nx = Math.cos(th) * R;
        const nz = Math.sin(th) * R;
        const ny = (y / h) * V;
        const warp = fbm('nw', nx * 0.9 + 7, ny * 0.9, nz * 0.9, 3) * 0.9;
        const n1 = fbm('na', nx + warp, ny + warp, nz + warp, 5);
        const ridge = 1 - Math.abs(fbm('nr', nx * 1.7 + 2 + warp, ny * 1.7, nz * 1.7, 4) * 1.9);
        const mass = smooth(-0.12, 0.5, n1);
        const wisp = Math.pow(Math.max(0, ridge), 6) * mass;
        const yy = y / h;
        const band = 0.1 + 0.9 * Math.exp(-Math.pow((yy - 0.5 - 0.12 * Math.sin(th + 0.6)) / 0.34, 2));
        const A = Math.min(1, (mass * 0.42 + wisp * 0.5) * band);
        const t = Math.min(1, wisp * 1.6);
        const i = (y * w + x) * 4;
        d[i] = 34 + 86 * t;
        d[i + 1] = 62 + 88 * t;
        d[i + 2] = 168 + 87 * t;
        d[i + 3] = Math.round(A * 255);
      }
    }
  });

/** Soft white cloud swirls for the planet surface, 1024x256, tiles horizontally. */
export const cloudTile = () =>
  paint('ds-clouds', 1024, 256, (d) => {
    const w = 1024;
    const h = 256;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const th = (x / w) * Math.PI * 2;
        const nx = Math.cos(th) * 2.4;
        const nz = Math.sin(th) * 2.4;
        const ny = (y / h) * 1.4;
        const warp = fbm('cw', nx * 0.8, ny * 1.6, nz * 0.8, 3);
        const n = fbm('cl', nx + warp, ny * 3 + warp, nz + warp, 5);
        const A = Math.max(0, Math.min(1, (n + 0.02) * 2.4));
        const i = (y * w + x) * 4;
        d[i] = 205;
        d[i + 1] = 222;
        d[i + 2] = 255;
        d[i + 3] = Math.round(A * 255);
      }
    }
  });
```
#### `kit/Background.tsx`
```tsx
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {C} from './theme';
import {nebulaTile} from './textures';

const TILE_W = 2400; // nebula tile shown at 2400 x 1350

/** Deep space gradient + nebula. `panX` = nebula parallax offset in px (wraps every 2400 px). A few bright stars with a
 * soft halo; only every other one gets short cross spikes (more of them, or longer ones, look like clip-art sparkles). */
const BRIGHT: [number, number, number][] = [[310, 180, 1.0], [1180, 96, 0.7], [1650, 420, 0.85], [2140, 250, 0.6], [760, 860, 0.75], [1960, 930, 0.9], [420, 610, 0.55], [1420, 700, 0.5]];

export const SpaceBackground: React.FC<{panX: number; frame?: number; loopFrames?: number}> = ({panX, frame = 0, loopFrames = 2000}) => {
  const url = nebulaTile();
  const off = -(((panX % TILE_W) + TILE_W) % TILE_W);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.spaceTop} 0%, ${C.spaceMid} 58%, ${C.spaceLow} 100%)`}}>
      {url ? (
        <AbsoluteFill style={{opacity: 0.45}}>
          {[0, 1].map((k) => (
            <Img key={k} src={url} style={{position: 'absolute', left: 0, top: -135, width: TILE_W, height: 1350, transform: `translateX(${off + k * TILE_W}px)`}} />
          ))}
        </AbsoluteFill>
      ) : null}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="bs-halo">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.85} />
            <stop offset="0.16" stopColor="#CFE0FF" stopOpacity={0.32} />
            <stop offset="1" stopColor="#9DB4FF" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="bs-h" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#CFE0FF" stopOpacity={0} />
            <stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.85} />
            <stop offset="1" stopColor="#CFE0FF" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="bs-v" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#CFE0FF" stopOpacity={0} />
            <stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.85} />
            <stop offset="1" stopColor="#CFE0FF" stopOpacity={0} />
          </linearGradient>
        </defs>
        {[0, 1].flatMap((k) =>
          BRIGHT.map(([x, y, s], i) => {
            const X = x + off + k * TILE_W;
            if (X < -120 || X > 2040) return null;
            const tw = 0.86 + 0.14 * Math.sin((frame / loopFrames) * Math.PI * 2 * (9 + (i % 4)) + i * 1.7);
            return (
              <g key={`${k}-${i}`} opacity={tw}>
                <circle cx={X} cy={y} r={24 * s} fill="url(#bs-halo)" />
                {i % 2 === 0 ? (
                  <>
                    <rect x={X - 40 * s} y={y - 1} width={80 * s} height={2} fill="url(#bs-h)" />
                    <rect x={X - 1} y={y - 40 * s} width={2} height={80 * s} fill="url(#bs-v)" />
                  </>
                ) : null}
                <circle cx={X} cy={y} r={2.4 * s} fill="#FFFFFF" />
              </g>
            );
          }),
        )}
      </svg>
    </AbsoluteFill>
  );
};

/** A soft vignette (the film grain is kit/Grain.tsx, put last in the frame). */
export const GrainVignette: React.FC<{frame?: number}> = () => {
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(1,3,12,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};
```
#### `kit/Starfield.tsx`
```tsx
import React, {useMemo} from 'react';
import {random} from 'remotion';
import {Vec, FOCAL} from './camera';
import {clamp01} from './theme';

// A 3D star volume that wraps around the camera. Width wraps every STAR_W world units, depth every `depth`.
// Motion blur: every star is drawn as a streak from where it was half a frame ago to where it is now.
export const STAR_W = 8000;
const STAR_H = 5200;
const ZNEAR = 70;
const MAX_STREAK = 230;
const mod = (a: number, n: number) => ((a % n) + n) % n;

export const Starfield: React.FC<{cam: Vec; camPrev: Vec; depth: number; vpX: number; vpY?: number; frame: number; loopFrames: number; count?: number}> = ({
  cam,
  camPrev,
  depth,
  vpX,
  vpY = 540,
  frame,
  loopFrames,
  count = 2600,
}) => {
  const stars = useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        x: random(`sx${i}`) * STAR_W,
        y: (random(`sy${i}`) - 0.5) * STAR_H,
        z: random(`sz${i}`),
        size: 0.5 + Math.pow(random(`ss${i}`), 2.8) * 2.4,
        bright: 0.38 + 0.62 * random(`sb${i}`),
        phase: random(`sp${i}`) * Math.PI * 2,
        cyc: 2 + Math.floor(random(`sc${i}`) * 5),
        warm: random(`sw${i}`) > 0.92,
      })),
    [count],
  );
  const glows: React.ReactNode[] = [];
  const dots: React.ReactNode[] = [];
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    const zr = mod(s.z * depth - cam.z, depth) + ZNEAR;
    const xr = mod(s.x - cam.x + STAR_W / 2, STAR_W) - STAR_W / 2;
    const sx = vpX + (FOCAL * xr) / zr;
    const sy = vpY + (FOCAL * s.y) / zr;
    if (sx < -260 || sx > 2180 || sy < -260 || sy > 1340) continue;
    const far = clamp01((depth + ZNEAR - zr) / (depth * 0.35));
    const near = clamp01((zr - ZNEAR) / 260);
    const twinkle = 0.84 + 0.16 * Math.sin((2 * Math.PI * s.cyc * frame) / loopFrames + s.phase);
    const a = s.bright * far * near * twinkle;
    if (a < 0.03) continue;
    const r = Math.min(3.4, Math.max(0.5, ((s.size * 820) / zr) * 0.58 + 0.36));
    const zp = mod(s.z * depth - camPrev.z, depth) + ZNEAR;
    const xp = mod(s.x - camPrev.x + STAR_W / 2, STAR_W) - STAR_W / 2;
    let dx = 0;
    let dy = 0;
    if (Math.abs(zp - zr) < depth / 2 && Math.abs(xp - xr) < STAR_W / 2) {
      dx = sx - (vpX + (FOCAL * xp) / zp);
      dy = sy - (vpY + (FOCAL * s.y) / zp);
    }
    let L = Math.hypot(dx, dy);
    if (L > MAX_STREAK) {
      dx *= MAX_STREAK / L;
      dy *= MAX_STREAK / L;
      L = MAX_STREAK;
    }
    const col = s.warm ? '#FFE4C2' : '#DCE6FF';
    if (L < 1.4) {
      dots.push(<circle key={i} cx={sx} cy={sy} r={r} fill={col} opacity={Math.min(0.999, a)} />);
      if (s.size > 2.0 && a > 0.45) glows.push(<circle key={`g${i}`} cx={sx} cy={sy} r={r * 7} fill="url(#ds-starglow)" opacity={a * 0.5} />);
    } else {
      const thin = 1 / Math.sqrt(1 + L / 18);
      dots.push(<line key={i} x1={sx - dx} y1={sy - dy} x2={sx} y2={sy} stroke={col} strokeWidth={r * 2.1} strokeLinecap="round" opacity={Math.min(0.999, a * (0.7 + thin))} />);
    }
  }
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="ds-starglow">
          <stop offset="0" stopColor="#DCE6FF" stopOpacity={0.85} />
          <stop offset="0.22" stopColor="#9DB4FF" stopOpacity={0.3} />
          <stop offset="1" stopColor="#9DB4FF" stopOpacity={0} />
        </radialGradient>
      </defs>
      {glows}
      {dots}
    </svg>
  );
};
```
#### `kit/SceneLayer.tsx`
```tsx
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {planeOpacity, planeTransform, Vec} from './camera';
import {clamp01} from './theme';

/**
 * A scene plane in the space. It is sharp and at scale 1 when the camera rests at `rest`.
 * - It only exists inside its time window [visFrom, visTo] (fades 0.3 s at both ends), so later scenes never peek in.
 * - Holds are perfectly still: no push-in, no drift (a slow zoom makes text shimmer). Life comes from the scene itself.
 * - No motion blur: moves are slow-fast-slow glides, drawn sharp on every frame.
 */
export const SceneLayer: React.FC<{
  id: string;
  rest: Vec;
  cam: (f: number) => Vec;
  frame: number;
  cx: number;
  visFrom: number;
  visTo: number;
  far?: [number, number];
  fps?: number;
  children: React.ReactNode;
}> = ({rest, cam, frame, cx, visFrom, visTo, far, fps = 50, children}) => {
  const win = clamp01((frame - visFrom) / (0.3 * fps)) * clamp01((visTo - frame) / (0.3 * fps));
  if (win <= 0.001) return null;
  const tr = planeTransform(rest, cam(frame));
  if (!tr || Math.abs(tr.tx) > 2700) return null;
  const op = planeOpacity(tr.s, far) * win;
  if (op <= 0.002) return null;
  return (
    <AbsoluteFill style={{opacity: Math.min(0.999, op), willChange: 'opacity'}}>
      <AbsoluteFill style={{transformOrigin: `${cx}px 540px`, transform: `translateX(${tr.tx.toFixed(3)}px) scale(${tr.s.toFixed(6)})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
```
#### `kit/surfaces.ts`
```ts
import {noise2D, noise3D} from '@remotion/noise';

// Planet surfaces, painted ONCE (cached) as equirectangular RGBA textures. The noise is sampled on the sphere itself,
// so there is no seam and no pinched pole. Channel A is a mask: 255 = ocean (shiny), 0 = anything else. In a cloud
// layer A = cloud cover. Every surface is original and procedural: no image files, no downloads.
export type Tex = {w: number; h: number; data: Uint8ClampedArray};
export type RGB = [number, number, number];
const cache = new Map<string, Tex>();

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mixRGB = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul = (a: RGB, k: number): RGB => [a[0] * k, a[1] * k, a[2] * k];
export const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const DEG = 180 / Math.PI;

const fbm = (seed: string, x: number, y: number, z: number, oct: number) => {
  let a = 0.5;
  let f = 1;
  let s = 0;
  for (let o = 0; o < oct; o++) {
    s += a * noise3D(seed, x * f, y * f, z * f);
    a *= 0.5;
    f *= 2.02;
  }
  return s;
};

const paint = (key: string, w: number, h: number, fn: (x: number, y: number, z: number, lat: number, lon: number) => [number, number, number, number]): Tex => {
  const hit = cache.get(key);
  if (hit) return hit;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let j = 0; j < h; j++) {
    const lat = (0.5 - (j + 0.5) / h) * Math.PI;
    const cl = Math.cos(lat);
    const sl = Math.sin(lat);
    for (let i = 0; i < w; i++) {
      const lon = ((i + 0.5) / w) * 2 * Math.PI - Math.PI;
      const c = fn(cl * Math.cos(lon), sl, cl * Math.sin(lon), lat, lon);
      const k = (j * w + i) * 4;
      data[k] = c[0];
      data[k + 1] = c[1];
      data[k + 2] = c[2];
      data[k + 3] = c[3];
    }
  }
  const t = {w, h, data};
  cache.set(key, t);
  return t;
};

/** colour bands by latitude in degrees, listed north to south, blended smoothly */
const bands = (stops: [number, string][]) => {
  const s = stops.map(([d, c]) => [d, hex(c)] as [number, RGB]);
  return (deg: number): RGB => {
    if (deg >= s[0][0]) return s[0][1];
    for (let k = 1; k < s.length; k++) {
      if (deg >= s[k][0]) return mixRGB(s[k][1], s[k - 1][1], smooth(0, 1, (deg - s[k][0]) / (s[k - 1][0] - s[k][0])));
    }
    return s[s.length - 1][1];
  };
};

/** an oval storm: returns its normalised distance (1 = the edge); all values in degrees */
const oval = (latD: number, lonD: number, lat0: number, lon0: number, a: number, b: number) => {
  const dl = ((lonD - lon0 + 540) % 360) - 180;
  return Math.sqrt((dl / a) * (dl / a) + ((latD - lat0) / b) * ((latD - lat0) / b));
};

const mulberry = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** seeded crater centres on the unit sphere; r = angular radius in radians */
const craters = (seed: number, n: number) => {
  const rnd = mulberry(seed);
  return Array.from({length: n}, () => {
    const u = rnd() * 2 - 1;
    const th = rnd() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const r = 0.03 + Math.pow(rnd(), 2.4) * 0.16;
    return {x: s * Math.cos(th), y: u, z: s * Math.sin(th), r, cosOut: Math.cos(r * 1.3)};
  });
};

const JUP = bands([[90, '#B8A58D'], [62, '#C8B497'], [48, '#D9C5A3'], [38, '#B78B62'], [31, '#EADBBE'], [25, '#A7683F'], [19, '#CB8857'], [13, '#F3E7CD'], [6, '#E6CDA6'], [0, '#F0E2C4'], [-6, '#D7B186'], [-11, '#AE6B40'], [-17, '#C98D5E'], [-21, '#F1E3C7'], [-28, '#B88A61'], [-35, '#E4D2B0'], [-44, '#C2A07B'], [-58, '#CFBB9B'], [-90, '#B5A28A']]);
const SAT = bands([[90, '#C3AE88'], [72, '#D3BE96'], [55, '#E0CBA2'], [40, '#D6B98A'], [28, '#E9D7B0'], [17, '#D2B07F'], [7, '#EEDDB7'], [0, '#F3E4C4'], [-9, '#E0C598'], [-20, '#D4B585'], [-32, '#E7D3AC'], [-48, '#D0B68D'], [-68, '#CBB592'], [-90, '#BCAB8C']]);
const ICE = bands([[90, '#6E98F2'], [55, '#4D7CE8'], [30, '#5A8CF4'], [12, '#3F6EDC'], [0, '#4677E4'], [-15, '#3462CF'], [-35, '#4C80EE'], [-60, '#5D89EE'], [-90, '#6A92F0']]);

export const SURFACES = {
  /** a blue ocean world with continents, deserts, mountains and ice caps (A = ocean mask for the sun glint) */
  earth: () =>
    paint('ds-earth', 512, 256, (x, y, z, lat) => {
      const w = fbm('ew', x * 1.2, y * 1.2, z * 1.2, 3) * 0.55;
      const h = fbm('eh', x * 1.5 + w, y * 1.5 + w, z * 1.5 + w, 6) + 0.1 * fbm('ed', x * 6, y * 6, z * 6, 3);
      const al = Math.abs(lat) / (Math.PI / 2);
      const ice = smooth(0.8, 0.86, al + 0.06 * fbm('ei', x * 5, y * 5, z * 5, 2));
      let c: RGB;
      let ocean = 0;
      if (h < 0.08) {
        c = mixRGB(hex('#2A76D2'), hex('#0B2A6E'), smooth(0, 0.7, clamp01((0.08 - h) / 0.45)));
        ocean = 1;
      } else {
        c = mixRGB(hex('#2F6B2C'), hex('#6C8A3A'), smooth(-0.35, 0.35, fbm('ev', x * 3.2, y * 3.2, z * 3.2, 4)));
        const desert = smooth(0.1, 0.24, al) * (1 - smooth(0.34, 0.46, al)) * smooth(-0.15, 0.2, fbm('es', x * 2.4, y * 2.4, z * 2.4, 3));
        c = mixRGB(c, hex('#C8A465'), desert);
        c = mixRGB(c, hex('#6E6250'), smooth(0.25, 0.45, h) * 0.55);
        c = mixRGB(c, hex('#8C978A'), smooth(0.58, 0.78, al));
      }
      c = mixRGB(c, hex('#EEF3FA'), ice);
      return [c[0], c[1], c[2], ice > 0.5 ? 0 : ocean * 255];
    }),
  /** swirling cloud cover for the ocean world (A = cover) */
  earthClouds: () =>
    paint('ds-earth-clouds', 512, 256, (x, y, z, lat) => {
      const w = fbm('cw', x * 2, y * 2, z * 2, 3) * 0.8;
      const n = fbm('cn', x * 2.6 + w, y * 4 + w, z * 2.6 + w, 5);
      const belt = 0.75 + 0.25 * Math.cos(lat * 5.5);
      return [255, 255, 255, Math.round(smooth(0.0, 0.32, n * belt + 0.04) * 235)];
    }),
  /** rust desert, dark plains and a white polar cap */
  mars: () =>
    paint('ds-mars', 256, 128, (x, y, z, lat) => {
      const n = fbm('mn', x * 1.8, y * 1.8, z * 1.8, 6);
      let c = mixRGB(hex('#D0693A'), hex('#7C3220'), smooth(-0.05, 0.4, n));
      c = mixRGB(c, hex('#E79A66'), smooth(0.05, 0.45, -n) * 0.5);
      c = mul(c, 0.9 + 0.14 * fbm('md', x * 6, y * 6, z * 6, 3));
      c = mixRGB(c, hex('#F4EEE6'), smooth(0.84, 0.9, lat / (Math.PI / 2) + 0.04 * fbm('mc', x * 5, y * 5, z * 5, 2)));
      return [c[0], c[1], c[2], 0];
    }),
  /** grey rock covered in craters (dark floors, bright rims) */
  mercury: () => {
    const cr = craters(7, 90);
    return paint('ds-mercury', 256, 128, (x, y, z) => {
      let c = mixRGB(hex('#A19F9A'), hex('#5E5C59'), smooth(-0.3, 0.4, fbm('qn', x * 2.5, y * 2.5, z * 2.5, 5)));
      let k = 1;
      for (const q of cr) {
        const d = x * q.x + y * q.y + z * q.z;
        if (d < q.cosOut) continue;
        const a = Math.acos(Math.min(1, d)) / q.r;
        if (a < 1) k *= 0.8 + 0.12 * a;
        else if (a < 1.3) k *= 1 + 0.22 * (1 - Math.abs(a - 1.12) / 0.18);
      }
      c = mul(c, k);
      return [c[0], c[1], c[2], 0];
    });
  },
  /** thick creamy cloud deck with soft swirling stripes */
  venus: () =>
    paint('ds-venus', 256, 128, (x, y, z, lat) => {
      const w = fbm('vw', x * 1.6, y * 1.6, z * 1.6, 4);
      const s = Math.sin(lat * 6 + w * 3 + fbm('vs', x * 3.5, y * 3.5, z * 3.5, 3) * 1.6);
      const c = mul(mixRGB(hex('#F1DCAA'), hex('#C99C5E'), smooth(-0.7, 0.9, s) * 0.8), 0.94 + 0.08 * fbm('vh', x * 5, y * 5, z * 5, 3));
      return [c[0], c[1], c[2], 0];
    }),
  /** a banded gas giant: turbulent belts and zones, fine streaks, a great red storm with a pale collar, white ovals */
  jupiter: () =>
    paint('ds-jupiter', 1536, 768, (x, y, z, lat, lon) => {
      const t1 = fbm('jt', x * 2.6, y * 2.6, z * 2.6, 4);
      const t2 = fbm('ju', x * 8, y * 8, z * 8, 3);
      const t3 = fbm('jv', x * 18 + t2 * 0.8, y * 18, z * 18 + t2 * 0.8, 3); // small eddies along the band edges
      let c = JUP(lat * DEG + t1 * 3.4 + t2 * 1.2 + t3 * 0.9);
      c = mul(c, 0.93 + 0.1 * (noise3D('js', x * 3, y * 40, z * 3) * 0.6 + noise3D('js2', x * 7, y * 90, z * 7) * 0.4));
      const lonD = lon * DEG;
      const e = oval(lat * DEG + t2 * 0.8, lonD + t1 * 4, -22, 40, 14, 7);
      c = mixRGB(c, hex('#F3E3C8'), (1 - smooth(1.0, 1.6, e)) * smooth(0.75, 1.0, e) * 0.75);
      c = mixRGB(c, hex('#C35C38'), (1 - smooth(0.6, 1.0, e)) * 0.92);
      c = mixRGB(c, hex('#DB7C4E'), (1 - smooth(0.0, 0.55, e)) * 0.45);
      for (const [la, lo] of [[-33, -60], [-33, -18], [-41, 112], [38, 150]]) {
        c = mixRGB(c, hex('#F7F0E2'), (1 - smooth(0.55, 1.0, oval(lat * DEG + t2 * 0.4, lonD, la, lo, 3.6, 2.3))) * 0.85);
      }
      return [c[0], c[1], c[2], 0];
    }),
  /** a pale ringed giant with soft, calm bands */
  saturn: () =>
    paint('ds-saturn', 1024, 512, (x, y, z, lat) => {
      const c = mul(SAT(lat * DEG + fbm('st', x * 2.4, y * 2.4, z * 2.4, 4) * 1.6 + fbm('sv', x * 9, y * 9, z * 9, 2) * 0.35), 0.96 + 0.045 * noise3D('ss', x * 3, y * 36, z * 3));
      return [c[0], c[1], c[2], 0];
    }),
  /** a deep blue ice giant with faint bands and one dark storm */
  ice: () =>
    paint('ds-ice', 256, 128, (x, y, z, lat, lon) => {
      let c = mul(ICE(lat * DEG + fbm('it', x * 2.2, y * 2.2, z * 2.2, 4) * 2.4), 0.94 + 0.08 * noise3D('is', x * 3, y * 30, z * 3));
      const e = oval(lat * DEG, lon * DEG, -20, 30, 11, 6);
      c = mixRGB(c, hex('#1F3C8F'), (1 - smooth(0.6, 1.0, e)) * 0.85);
      c = mixRGB(c, hex('#DCE8FF'), (1 - smooth(0.4, 1.0, oval(lat * DEG, lon * DEG, -13, 42, 7, 1.6))) * 0.7);
      return [c[0], c[1], c[2], 0];
    }),
  /** a star's surface: boiling granulation over large bright and dim regions (shaded as emissive) */
  sun: () =>
    paint('ds-sun', 512, 256, (x, y, z) => {
      const v = clamp01(0.62 + 0.42 * fbm('sg', x * 16, y * 16, z * 16, 3) + 0.12 * fbm('ss2', x * 3, y * 3, z * 3, 4));
      const c = mixRGB(hex('#FF8A2A'), hex('#FFF3D2'), v);
      return [c[0], c[1], c[2], 0];
    }),
};
export type SurfaceName = keyof typeof SURFACES;

/** fine, uneven ring structure (ringlets) as a function of the distance from the planet in radii */
export const ringNoise = (rho: number) => 0.5 * noise2D('ring-a', rho * 70, 0.3) + 0.3 * noise2D('ring-b', rho * 230, 1.7) + 0.2 * noise2D('ring-c', rho * 610, 3.1);
```
#### `kit/Sphere.tsx`
```tsx
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {Img} from 'remotion';
import {noise2D} from '@remotion/noise';
import {RGB, SURFACES, SurfaceName, Tex, clamp01, hex, mixRGB, ringNoise, smooth} from './surfaces';

// ============================================================================================================
// REAL-LOOKING PLANETS. Each planet is a <canvas> shaded pixel by pixel like a tiny 3D renderer:
//   - its surface texture is wrapped on the sphere and turns (spin = turns, so features roll across the face);
//   - soft day/night terminator, limb darkening, a blue/warm atmosphere that brightens toward the lit edge;
//   - a thin halo hugging the limb (fixed width: glows never grow or pulse);
//   - rings with real structure (gaps, ringlets), passing BEHIND the planet on the far side and IN FRONT on the near
//     side, the rings' shadow on the planet and the planet's shadow on the rings.
// Everything that does not change with spin is computed once into a lookup table (cached per size + light), so a
// frame only samples the texture. HiDPI aware: renders at devicePixelRatio, so a 4K render stays sharp.
// ============================================================================================================
export type V3 = [number, number, number];
export type RingSpec = {inner: number; outer: number; alpha: (rho: number) => number; color: (rho: number) => RGB};
export type Look = {
  surface: SurfaceName;
  clouds?: SurfaceName;
  atmo?: string; // rim + halo colour
  atmoStrength?: number; // inner rim scattering, 0..1
  halo?: number; // halo width outside the limb, in planet radii
  haloStrength?: number; // 0..1
  limb?: number; // limb darkening, 0..1 (gas giants ~0.4)
  spec?: number; // sun glint on oceans, 0..1
  emissive?: boolean; // a star: no lighting, strong limb darkening
  ring?: RingSpec;
  tilt?: number; // axis tilt in the screen plane, degrees (negative = north pole leans left)
  lean?: number; // axis lean toward the viewer, degrees (opens up the rings)
};

/** default light: the sun up-left and in front of the planet */
export const LIGHT: V3 = [-0.55, -0.4, 0.73];

const band = (rho: number, a: number, b: number, e = 0.006) => smooth(a - e, a + e, rho) * (1 - smooth(b - e, b + e, rho));
/** Saturn-like rings, in planet radii: faint C ring, bright dense B ring, the Cassini gap, A ring with a thin gap, F ring */
export const RINGS_SATURN: RingSpec = {
  inner: 1.2,
  outer: 2.36,
  alpha: (rho) => {
    const n = ringNoise(rho);
    let a = band(rho, 1.24, 1.53) * (0.16 + 0.08 * n) + band(rho, 1.53, 1.95, 0.004) * (0.8 + 0.15 * n) + band(rho, 2.03, 2.27, 0.004) * (0.55 + 0.14 * n);
    a *= 1 - 0.85 * Math.exp(-Math.pow((rho - 2.214) / 0.0035, 2));
    a += 0.42 * Math.exp(-Math.pow((rho - 2.325) / 0.004, 2));
    return Math.min(0.97, Math.max(0, a));
  },
  color: (rho) => {
    const n = 0.93 + 0.09 * ringNoise(rho + 3.7);
    const c = rho < 1.53 ? mixRGB(hex('#7D6E5C'), hex('#A8957A'), clamp01((rho - 1.24) / 0.29)) : rho < 1.99 ? mixRGB(hex('#EFE0BE'), hex('#D8C297'), clamp01((rho - 1.53) / 0.42)) : mixRGB(hex('#D6C4A0'), hex('#BBA884'), clamp01((rho - 2.03) / 0.3));
    return [c[0] * n, c[1] * n, c[2] * n];
  },
};

export const LOOKS = {
  earth: {surface: 'earth', clouds: 'earthClouds', atmo: '#7FB0FF', atmoStrength: 0.8, halo: 0.08, haloStrength: 0.9, limb: 0.08, spec: 0.6},
  mercury: {surface: 'mercury', atmo: '#B9BED0', atmoStrength: 0.06, halo: 0.04, haloStrength: 0.22, limb: 0.15},
  venus: {surface: 'venus', atmo: '#FFE2B0', atmoStrength: 0.6, halo: 0.07, haloStrength: 0.7, limb: 0.25},
  mars: {surface: 'mars', atmo: '#FFB08A', atmoStrength: 0.35, halo: 0.05, haloStrength: 0.5, limb: 0.15},
  jupiter: {surface: 'jupiter', atmo: '#FFE3BF', atmoStrength: 0.35, halo: 0.045, haloStrength: 0.55, limb: 0.42, tilt: -3},
  saturn: {surface: 'saturn', atmo: '#FFE9C4', atmoStrength: 0.3, halo: 0.045, haloStrength: 0.5, limb: 0.4, tilt: -15, lean: 19, ring: RINGS_SATURN},
  ice: {surface: 'ice', atmo: '#9DC0FF', atmoStrength: 0.6, halo: 0.07, haloStrength: 0.8, limb: 0.3},
  sun: {surface: 'sun', emissive: true},
} satisfies Record<string, Look>;

const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

type Lut = {
  W: number;
  H: number;
  n: number;
  idx: Int32Array; // pixel index of each active pixel
  cov: Float32Array; // planet coverage (0 = no planet here)
  u0: Float32Array; // texture u (turns) at spin 0
  v: Float32Array; // texture v (0 = north pole, 1 = south pole)
  shade: Float32Array; // diffuse x limb x ring shadow
  atmoA: Float32Array; // atmosphere added at the rim
  spec: Float32Array; // ocean glint
  limbZ: Float32Array; // facing ratio (for stars)
  back: Float32Array; // premultiplied RGBA under the planet (halo, far ring)
  front: Float32Array; // premultiplied RGBA over the planet (near ring)
  img?: ImageData;
};

const buildLut = (look: Look, r0: number, dpr: number, light: V3): Lut => {
  const L = norm(light);
  const r = r0 * dpr;
  const ring = look.ring;
  const haloW = Math.max(1.5, (look.halo ?? 0.06) * r);
  const ext = Math.max(r + (look.emissive ? 1 : haloW * 4.5), ring ? ring.outer * r + 2 : 0) + 2;
  const W = Math.ceil(ext) * 2;
  const H = W;
  const half = W / 2;
  const la = ((look.lean ?? 0) * Math.PI) / 180;
  const tl = ((look.tilt ?? 0) * Math.PI) / 180;
  const P: V3 = [Math.cos(la) * Math.sin(tl), -Math.cos(la) * Math.cos(tl), Math.sin(la)]; // north pole
  const E: V3 = [-Math.sin(la) * Math.sin(tl), Math.sin(la) * Math.cos(tl), Math.cos(la)]; // longitude 0 (faces us)
  const F = cross(P, E);
  const Hv = norm([L[0], L[1], L[2] + 1]);
  const Lxy = Math.hypot(L[0], L[1]) || 1;
  const atmo = hex(look.atmo ?? '#7FA6FF');
  const LP = dot(L, P);
  const litSide = Math.sign(LP) === Math.sign(P[2]) ? 1 : 0.5; // we see the rings' unlit face: dimmer
  // the ring profile, sampled finely and kept as running sums, so each pixel averages exactly the slice of rings it
  // covers: fine ringlets never shimmer or turn into moire, at any size, angle or render scale
  const RT = 4096;
  const SA = new Float64Array(RT + 1);
  const SC = new Float64Array((RT + 1) * 3);
  if (ring) {
    for (let i = 0; i < RT; i++) {
      const rho = ring.inner + ((i + 0.5) / RT) * (ring.outer - ring.inner);
      const a = ring.alpha(rho);
      const c = ring.color(rho);
      SA[i + 1] = SA[i] + a;
      SC[(i + 1) * 3] = SC[i * 3] + a * c[0];
      SC[(i + 1) * 3 + 1] = SC[i * 3 + 1] + a * c[1];
      SC[(i + 1) * 3 + 2] = SC[i * 3 + 2] + a * c[2];
    }
  }
  const span = ring ? ring.outer - ring.inner : 1;
  const sumAt = (S: Float64Array, stride: number, ch: number, pos: number) => {
    if (pos <= 0) return 0;
    if (pos >= RT) return S[RT * stride + ch];
    const i = Math.floor(pos);
    const f = pos - i;
    return S[i * stride + ch] * (1 - f) + S[(i + 1) * stride + ch] * f;
  };
  const avg: number[] = [0, 0, 0, 0];
  /** mean alpha + mean premultiplied colour of the rings over [rho - foot/2, rho + foot/2] (planet radii) */
  const ringAvg = (rho: number, foot: number) => {
    const inner = ring ? ring.inner : 0;
    const a = ((rho - foot / 2 - inner) / span) * RT;
    const b = ((rho + foot / 2 - inner) / span) * RT;
    const w = Math.max(1e-6, b - a);
    avg[0] = (sumAt(SA, 1, 0, b) - sumAt(SA, 1, 0, a)) / w;
    avg[1] = (sumAt(SC, 3, 0, b) - sumAt(SC, 3, 0, a)) / w;
    avg[2] = (sumAt(SC, 3, 1, b) - sumAt(SC, 3, 1, a)) / w;
    avg[3] = (sumAt(SC, 3, 2, b) - sumAt(SC, 3, 2, a)) / w;
  };
  const rhoAt = (X: number, Y: number) => Math.hypot(X, Y, -(X * P[0] + Y * P[1]) / P[2]) / r;

  const N = W * H;
  const idx = new Int32Array(N);
  const cov = new Float32Array(N);
  const u0 = new Float32Array(N);
  const vv = new Float32Array(N);
  const shade = new Float32Array(N);
  const atmoA = new Float32Array(N);
  const spec = new Float32Array(N);
  const limbZ = new Float32Array(N);
  const back = new Float32Array(N * 4);
  const front = new Float32Array(N * 4);
  let n = 0;
  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      const x = px + 0.5 - half;
      const y = py + 0.5 - half;
      const d = Math.hypot(x, y);
      const cv = clamp01(r - d + 0.5);
      let pu = 0;
      let pv = 0;
      let sh = 0;
      let at = 0;
      let sp = 0;
      let lz = 0;
      if (cv > 0) {
        const dd = Math.min(d, r - 0.01);
        const k = d > 0 ? dd / d : 0;
        const nx = (x * k) / r;
        const ny = (y * k) / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const nv: V3 = [nx, ny, nz];
        pu = Math.atan2(dot(nv, F), dot(nv, E)) / (2 * Math.PI) + 0.5;
        pv = 0.5 - Math.asin(Math.max(-1, Math.min(1, dot(nv, P)))) / Math.PI;
        lz = nz;
        if (look.emissive) {
          sh = 1;
        } else {
          const nl = dot(nv, L);
          const diff = Math.pow(clamp01((nl + 0.08) / 1.08), 1.2);
          const limb = 1 - (look.limb ?? 0.2) * (1 - nz);
          let rs = 1;
          if (ring && Math.abs(LP) > 1e-4) {
            // the rings' shadow: follow the light from this surface point to the ring plane
            const S: V3 = [nx * r, ny * r, nz * r];
            const tt = -dot(S, P) / LP;
            if (tt > 0) {
              const rho = Math.hypot(S[0] + tt * L[0], S[1] + tt * L[1], S[2] + tt * L[2]) / r;
              if (rho >= ring.inner - 0.02 && rho <= ring.outer + 0.02) {
                ringAvg(rho, 1.6 / r);
                rs = 1 - 0.88 * Math.min(0.97, avg[0]);
              }
            }
          }
          sh = diff * limb * rs + 0.028;
          at = Math.pow(1 - nz, 2.4) * smooth(-0.3, 0.5, nl) * (look.atmoStrength ?? 0.55);
          sp = Math.pow(Math.max(0, dot(nv, Hv)), 60) * (look.spec ?? 0) * rs;
        }
      }
      let bR = 0;
      let bG = 0;
      let bB = 0;
      let bA = 0;
      let fR = 0;
      let fG = 0;
      let fB = 0;
      let fA = 0;
      if (!look.emissive && d > r - 1.5) {
        const e = Math.max(0, d - r) / haloW;
        if (e < 5) {
          const lb = smooth(-0.4, 0.7, (x / (d || 1)) * (L[0] / Lxy) + (y / (d || 1)) * (L[1] / Lxy));
          const ha = Math.exp(-e * 1.3) * (0.15 + 0.85 * lb) * (look.haloStrength ?? 0.8) * clamp01(d - r + 1.5);
          bR = atmo[0] * ha;
          bG = atmo[1] * ha;
          bB = atmo[2] * ha;
          bA = ha;
        }
      }
      if (ring && Math.abs(P[2]) > 1e-4) {
        const zr = -(x * P[0] + y * P[1]) / P[2]; // depth of the ring plane at this pixel
        const rho = rhoAt(x, y);
        const foot = Math.max(0.35 / r, Math.hypot(rhoAt(x + 1, y) - rho, rhoAt(x, y + 1) - rho)); // what one pixel spans
        if (rho + foot / 2 >= ring.inner && rho - foot / 2 <= ring.outer) {
          ringAvg(rho, foot);
          const al = Math.min(0.97, avg[0]);
          const inv = 1 / Math.max(1e-6, avg[0]);
          if (al > 0.002) {
            let br = litSide;
            const tq = -(x * L[0] + y * L[1] + zr * L[2]);
            if (tq > 0) {
              // the planet's shadow on the rings
              const dist = Math.sqrt(Math.max(0, x * x + y * y + zr * zr - tq * tq));
              br *= 0.08 + 0.92 * smooth(r * 0.985, r * 1.02, dist);
            }
            const cR = avg[1] * inv * br;
            const cG = avg[2] * inv * br;
            const cB = avg[3] * inv * br;
            const zs = d < r ? Math.sqrt(r * r - d * d) : -1e9;
            if (zr > zs) {
              fR = cR * al;
              fG = cG * al;
              fB = cB * al;
              fA = al;
            } else {
              bR = cR * al + bR * (1 - al);
              bG = cG * al + bG * (1 - al);
              bB = cB * al + bB * (1 - al);
              bA = al + bA * (1 - al);
            }
          }
        }
      }
      if (cv > 0 || bA > 0.002 || fA > 0.002) {
        idx[n] = py * W + px;
        cov[n] = cv;
        u0[n] = pu;
        vv[n] = pv;
        shade[n] = sh;
        atmoA[n] = at;
        spec[n] = sp;
        limbZ[n] = lz;
        back[n * 4] = bR;
        back[n * 4 + 1] = bG;
        back[n * 4 + 2] = bB;
        back[n * 4 + 3] = bA;
        front[n * 4] = fR;
        front[n * 4 + 1] = fG;
        front[n * 4 + 2] = fB;
        front[n * 4 + 3] = fA;
        n++;
      }
    }
  }
  return {W, H, n, idx: idx.slice(0, n), cov: cov.slice(0, n), u0: u0.slice(0, n), v: vv.slice(0, n), shade: shade.slice(0, n), atmoA: atmoA.slice(0, n), spec: spec.slice(0, n), limbZ: limbZ.slice(0, n), back: back.slice(0, n * 4), front: front.slice(0, n * 4)};
};

const draw = (ctx: CanvasRenderingContext2D, lut: Lut, look: Look, tex: Tex, clouds: Tex | null, spin: number, cloudSpin: number) => {
  if (!lut.img) lut.img = ctx.createImageData(lut.W, lut.H);
  const D = lut.img.data;
  const {n, idx, cov, u0, v, shade, atmoA, spec, limbZ, back, front} = lut;
  const atmo = hex(look.atmo ?? '#7FA6FF');
  const tw = tex.w;
  const th = tex.h;
  const td = tex.data;
  const em = !!look.emissive;
  for (let k = 0; k < n; k++) {
    const k4 = k * 4;
    let R = back[k4];
    let G = back[k4 + 1];
    let B = back[k4 + 2];
    let A = back[k4 + 3];
    const cv = cov[k];
    if (cv > 0) {
      let fu = (u0[k] + spin) * tw - 0.5;
      fu -= Math.floor(fu / tw) * tw;
      const x0 = fu | 0;
      const ax = fu - x0;
      const x1 = x0 + 1 >= tw ? 0 : x0 + 1;
      let fv = v[k] * th - 0.5;
      if (fv < 0) fv = 0;
      if (fv > th - 1.001) fv = th - 1.001;
      const y0 = fv | 0;
      const ay = fv - y0;
      const y1 = y0 + 1;
      const i00 = (y0 * tw + x0) * 4;
      const i10 = (y0 * tw + x1) * 4;
      const i01 = (y1 * tw + x0) * 4;
      const i11 = (y1 * tw + x1) * 4;
      const w00 = (1 - ax) * (1 - ay);
      const w10 = ax * (1 - ay);
      const w01 = (1 - ax) * ay;
      const w11 = ax * ay;
      let r = td[i00] * w00 + td[i10] * w10 + td[i01] * w01 + td[i11] * w11;
      let g = td[i00 + 1] * w00 + td[i10 + 1] * w10 + td[i01 + 1] * w01 + td[i11 + 1] * w11;
      let b = td[i00 + 2] * w00 + td[i10 + 2] * w10 + td[i01 + 2] * w01 + td[i11 + 2] * w11;
      let ocean = (td[i00 + 3] * w00 + td[i10 + 3] * w10 + td[i01 + 3] * w01 + td[i11 + 3] * w11) / 255;
      if (clouds) {
        const cw = clouds.w;
        let cu = (u0[k] + cloudSpin) * cw - 0.5;
        cu -= Math.floor(cu / cw) * cw;
        const cx0 = cu | 0;
        const cyy = Math.min(clouds.h - 1, Math.max(0, Math.round(v[k] * clouds.h - 0.5)));
        const ca = clouds.data[(cyy * cw + cx0) * 4 + 3] / 255;
        r += (246 - r) * ca;
        g += (249 - g) * ca;
        b += (255 - b) * ca;
        ocean *= 1 - ca;
      }
      let cr: number;
      let cg: number;
      let cb: number;
      if (em) {
        const z = limbZ[k];
        const I = 0.5 + 0.62 * Math.sqrt(z);
        cr = r * I;
        cg = g * I * (0.8 + 0.2 * z);
        cb = b * I * (0.55 + 0.45 * z);
      } else {
        const s = shade[k];
        const at = atmoA[k];
        const sp = spec[k] * ocean * 255;
        cr = r * s + atmo[0] * at + sp;
        cg = g * s + atmo[1] * at + sp;
        cb = b * s + atmo[2] * at + sp;
      }
      if (cr > 255) cr = 255;
      if (cg > 255) cg = 255;
      if (cb > 255) cb = 255;
      R = R * (1 - cv) + cr * cv;
      G = G * (1 - cv) + cg * cv;
      B = B * (1 - cv) + cb * cv;
      A = A * (1 - cv) + cv;
    }
    const fa = front[k4 + 3];
    if (fa > 0) {
      R = R * (1 - fa) + front[k4];
      G = G * (1 - fa) + front[k4 + 1];
      B = B * (1 - fa) + front[k4 + 2];
      A = A * (1 - fa) + fa;
    }
    const p = idx[k] * 4;
    if (A > 0.0005) {
      const ia = 1 / A;
      D[p] = R * ia;
      D[p + 1] = G * ia;
      D[p + 2] = B * ia;
      D[p + 3] = A * 255;
    } else {
      D[p + 3] = 0;
    }
  }
  ctx.putImageData(lut.img, 0, 0);
};

const lutCache = new Map<string, Lut>();

/**
 * A planet (or star) centred at (x, y) with radius r (design px).
 * spin / cloudSpin: turns of the surface / cloud layer (animate them with time; whole turns per loop = seamless).
 * light: direction TO the sun in screen space (x right, y down, z toward the viewer).
 * cacheKey: give one when the light never changes, so the lookup table is computed once for the whole video.
 */
export const Sphere: React.FC<{
  look: Look;
  r: number;
  x: number;
  y: number;
  spin?: number;
  cloudSpin?: number;
  light?: V3;
  scale?: number;
  opacity?: number;
  cacheKey?: string;
}> = ({look, r, x, y, spin = 0, cloudSpin = 0, light = LIGHT, scale = 1, opacity = 1, cacheKey}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const dpr = typeof window === 'undefined' ? 1 : Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  const lk = `${light[0].toFixed(3)},${light[1].toFixed(3)},${light[2].toFixed(3)}`;
  const lut = useMemo(() => {
    const key = cacheKey ? `${cacheKey}|${r}|${dpr}|${lk}` : '';
    const hit = key ? lutCache.get(key) : undefined;
    if (hit) return hit;
    const built = buildLut(look, r, dpr, light);
    if (key) lutCache.set(key, built);
    return built;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey, r, dpr, lk, look]);
  const tex = useMemo(() => SURFACES[look.surface](), [look.surface]);
  const clouds = useMemo(() => (look.clouds ? SURFACES[look.clouds]() : null), [look.clouds]);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (ctx) draw(ctx, lut, look, tex, clouds, spin, cloudSpin);
  }, [lut, look, tex, clouds, spin, cloudSpin]);
  const w = lut.W / dpr;
  return (
    <canvas
      ref={ref}
      width={lut.W}
      height={lut.H}
      style={{position: 'absolute', left: x - w / 2, top: y - w / 2, width: w, height: w, opacity: Math.min(0.999, opacity), transform: scale !== 1 ? `scale(${scale.toFixed(4)})` : undefined}}
    />
  );
};

// ---- the star's glow: a warm bloom, a wide soft haze and a slowly turning corona of fine streaks ----
let coronaUrl = '';
const corona = () => {
  if (coronaUrl || typeof document === 'undefined') return coronaUrl;
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = (x + 0.5 - S / 2) / 64;
      const dy = (y + 0.5 - S / 2) / 64;
      const rho = Math.hypot(dx, dy); // in star radii (the image spans 4 radii each way)
      const th = Math.atan2(dy, dx);
      const streak = 0.55 + 0.45 * (0.6 * noise2D('co1', Math.cos(th) * 3, Math.sin(th) * 3) + 0.4 * noise2D('co2', Math.cos(th) * 11, Math.sin(th) * 11));
      const I = rho < 1 ? 1 : Math.exp(-(rho - 1) / 0.28) * (0.55 + 0.45 * streak) + 0.3 * Math.exp(-(rho - 1) / 1.0) * streak;
      const fade = clamp01((4 - rho) / 0.6);
      const k = (y * S + x) * 4;
      img.data[k] = 255;
      img.data[k + 1] = 206;
      img.data[k + 2] = 140;
      img.data[k + 3] = Math.round(clamp01(I) * fade * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  coronaUrl = c.toDataURL('image/png');
  return coronaUrl;
};

export const SunGlow: React.FC<{x: number; y: number; r: number; a: number; sec: number}> = ({x, y, r, a, sec}) => {
  const url = corona();
  if (a <= 0.001) return null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: Math.min(0.999, a), willChange: 'opacity'}}>
      <div style={{position: 'absolute', left: x - r * 6, top: y - r * 6, width: r * 12, height: r * 12, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,190,120,0.22) 0%, rgba(255,150,80,0.08) 32%, rgba(255,150,80,0) 70%)'}} />
      {url ? <Img src={url} style={{position: 'absolute', left: x - r * 4, top: y - r * 4, width: r * 8, height: r * 8, mixBlendMode: 'screen', transform: `rotate(${(sec * 2.2).toFixed(3)}deg)`}} /> : null}
      <div style={{position: 'absolute', left: x - r * 2, top: y - r * 2, width: r * 4, height: r * 4, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,244,214,0.9) 0%, rgba(255,214,150,0.5) 26%, rgba(255,180,100,0.12) 52%, rgba(255,180,100,0) 72%)', mixBlendMode: 'screen'}} />
    </div>
  );
};
```
#### `kit/PlanetHorizon.tsx`
```tsx
import React from 'react';
import {cloudTile} from './textures';

// The opening planet: a huge sphere whose limb arcs across the bottom of the frame, a bright atmosphere line,
// slowly turning cloud swirls and a sunrise flare on the limb.
export const PLANET_R = 2300;
export const LIMB_Y = 800;
const TILE_W = 2600;

export const PlanetHorizon: React.FC<{cx: number; frame: number; loopFrames: number}> = ({cx, frame, loopFrames}) => {
  const R = PLANET_R;
  const cy = LIMB_Y + R;
  const fx = cx - 430;
  const fy = cy - Math.sqrt(R * R - 430 * 430);
  const clouds = cloudTile();
  const off = -(((frame / loopFrames) * TILE_W) % TILE_W); // one full turn per loop = seamless
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <defs>
        <radialGradient id="ph-body" gradientUnits="userSpaceOnUse" cx={fx} cy={fy + 30} r={1600}>
          <stop offset="0" stopColor="#4A78FF" />
          <stop offset="0.1" stopColor="#2349C2" />
          <stop offset="0.36" stopColor="#0C2172" />
          <stop offset="1" stopColor="#030A2A" />
        </radialGradient>
        <clipPath id="ph-clip">
          <circle cx={cx} cy={cy} r={R} />
        </clipPath>
        <filter id="ph-glow" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation={26} />
        </filter>
        <filter id="ph-soft" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation={7} />
        </filter>
        <linearGradient id="ph-rim" gradientUnits="userSpaceOnUse" x1={cx - 1100} y1={0} x2={cx + 1100} y2={0}>
          <stop offset="0" stopColor="#9DB4FF" stopOpacity={0.35} />
          <stop offset="0.305" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="0.62" stopColor="#9DB4FF" stopOpacity={0.6} />
          <stop offset="1" stopColor="#5B8CFF" stopOpacity={0.3} />
        </linearGradient>
        <linearGradient id="ph-shade" gradientUnits="userSpaceOnUse" x1={0} y1={LIMB_Y} x2={0} y2={LIMB_Y + 320}>
          <stop offset="0" stopColor="#01040F" stopOpacity={0} />
          <stop offset="1" stopColor="#01040F" stopOpacity={0.75} />
        </linearGradient>
        <radialGradient id="ph-flare">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="0.12" stopColor="#E8EEFF" stopOpacity={0.8} />
          <stop offset="0.45" stopColor="#9DB4FF" stopOpacity={0.18} />
          <stop offset="1" stopColor="#9DB4FF" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="ph-streak" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9DB4FF" stopOpacity={0} />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.95} />
          <stop offset="1" stopColor="#9DB4FF" stopOpacity={0} />
        </linearGradient>
      </defs>
      <circle cx={cx} cy={cy} r={R + 14} fill="none" stroke="#4F7DFF" strokeWidth={70} opacity={0.42} filter="url(#ph-glow)" />
      <circle cx={cx} cy={cy} r={R} fill="url(#ph-body)" />
      <g clipPath="url(#ph-clip)">
        {clouds
          ? [0, 1].map((k) => <image key={k} href={clouds} x={off + k * TILE_W} y={LIMB_Y - 24} width={TILE_W} height={310} preserveAspectRatio="none" opacity={0.3} />)
          : null}
        <rect x={0} y={LIMB_Y - 30} width={1920} height={420} fill="url(#ph-shade)" />
      </g>
      <circle cx={cx} cy={cy} r={R + 5} fill="none" stroke="url(#ph-rim)" strokeWidth={12} opacity={0.4} filter="url(#ph-soft)" />
      <circle cx={cx} cy={cy} r={R - 1} fill="none" stroke="url(#ph-rim)" strokeWidth={3} />
      <circle cx={fx} cy={fy} r={110} fill="url(#ph-flare)" opacity={0.9} />
      <ellipse cx={fx} cy={fy} rx={560} ry={2.2} fill="url(#ph-streak)" opacity={0.75} />
    </svg>
  );
};
```
#### `kit/WarpText.tsx`
```tsx
import React from 'react';
import {C, EASE_IN, EASE_OUT, TITLE, clamp01} from './theme';

// "Warp-in": each letter arrives from deep space: big, blurred, spread out, then settles sharp.
// Exit: the letters spread out again and fade with a light blur. Per-letter offsets keep the word centred.
export const WarpText: React.FC<{
  text: string;
  t: number; // frames since the beat started
  inAt: number; // frame the reveal starts
  outAt?: number; // frame the exit starts
  size: number;
  weight?: number;
  font?: string;
  color?: string;
  tracking?: number;
  glow?: boolean;
  fps?: number;
}> = ({text, t, inAt, outAt, size, weight = 800, font = TITLE, color = C.white, tracking = 0.04, glow = true, fps = 50}) => {
  const chars = [...text];
  const mid = (chars.length - 1) / 2;
  const stagger = 0.03 * fps;
  const dur = 0.7 * fps;
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        whiteSpace: 'pre',
        fontFamily: font,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1,
        color,
        letterSpacing: `${tracking}em`,
        textShadow: glow ? '0 0 26px rgba(110,150,255,0.38)' : undefined,
        transform: 'translateZ(0)',
      }}
    >
      {chars.map((ch, i) => {
        if (ch === ' ') return <span key={i} style={{display: 'inline-block', width: '0.34em'}} />;
        const pin = EASE_OUT(clamp01((t - inAt - i * stagger) / dur));
        const pout = outAt === undefined ? 0 : EASE_IN(clamp01((t - outAt - i * stagger * 0.5) / (0.5 * fps)));
        const blur = (1 - pin) * 10 + pout * 6;
        const dx = (i - mid) * ((1 - pin) * 0.35 + pout * 0.28) * size;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: Math.min(0.999, pin * (1 - pout)),
              filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
              transform: `translateX(${dx.toFixed(2)}px) scale(${(1.5 - 0.5 * pin).toFixed(4)})`,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

/** Small caps line that fades/slides up (for subtitles under a warp title). */
export const SubLine: React.FC<{text: string; p: number; q?: number; size?: number; font: string; color?: string; tracking?: number}> = ({text, p, q = 0, size = 34, font, color = C.ice, tracking = 0.3}) => (
  <div
    style={{
      fontFamily: font,
      fontWeight: 600,
      fontSize: size,
      letterSpacing: `${tracking}em`,
      color,
      textAlign: 'center',
      opacity: Math.min(0.999, p * (1 - q)),
      transform: `translateY(${(1 - p) * 14 - q * 8}px) translateZ(0)`,
      paddingLeft: `${tracking}em`,
    }}
  >
    {text}
  </div>
);
```
#### `kit/Label.tsx`
```tsx
import React from 'react';
import {BODY, C, clamp01} from './theme';

// Leader-line label (SVG): a dot on the object, a line draws out, then the label slides along it. The line is 2.4 px
// so it still reads when the video is shown small (no hairlines).
export const Label: React.FC<{
  x: number;
  y: number;
  dx: number;
  dy: number;
  text: string;
  p: number; // 0..1 reveal
  q?: number; // 0..1 exit
  size?: number;
  color?: string;
  font?: string;
  weight?: number;
}> = ({x, y, dx, dy, text, p, q = 0, size = 32, color = C.iceHi, font = BODY, weight = 600}) => {
  const line = clamp01(p * 1.6);
  const tp = clamp01((p - 0.45) / 0.55);
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const right = dx >= 0;
  const op = 1 - q;
  return (
    <g opacity={Math.min(0.999, op)}>
      <circle cx={x} cy={y} r={4.4} fill={color} opacity={line > 0 ? 0.95 : 0} />
      <line x1={x + ux * 7} y1={y + uy * 7} x2={x + dx * line} y2={y + dy * line} stroke={color} strokeWidth={2.4} opacity={0.85} strokeLinecap="round" />
      <text
        x={x + dx + (right ? 12 : -12) - (1 - tp) * (right ? 12 : -12)}
        y={y + dy + size * 0.34}
        textAnchor={right ? 'start' : 'end'}
        fontFamily={font}
        fontWeight={weight}
        fontSize={size}
        letterSpacing="0.16em"
        fill={color}
        opacity={tp}
        textRendering="geometricPrecision"
      >
        {text}
      </text>
    </g>
  );
};
```
#### `kit/InfoCard.tsx`
```tsx
import React from 'react';
import {BODY, C, TITLE, clamp01} from './theme';

// EDUCATIONAL CARDS: frosted-glass panels for facts (faked with gradients: no backdrop filter, which shimmers when the
// card moves). An overline + title, a divider that draws, then rows that slide in one by one. Plain type only: a big
// value over a small caption, no icons or badges beside the words. Text: values 36-40 px, captions 32 px. Facts must be
// true (or marked SAMPLE).
const op = (x: number) => Number(Math.min(0.999, Math.max(0, x)).toFixed(4));

/** A glass card. p = 0..1 reveal, q = 0..1 exit. Its height follows its content. */
export const InfoCard: React.FC<{x: number; y: number; w: number; overline?: string; title?: string; p: number; q?: number; pad?: string; children?: React.ReactNode}> = ({x, y, w, overline, title, p, q = 0, pad = '30px 36px 32px', children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, opacity: op(clamp01(p) * (1 - clamp01(q))), transform: `translateY(${((1 - clamp01(p)) * 26 + clamp01(q) * 12).toFixed(2)}px)`, willChange: 'opacity'}}>
    <div
      style={{
        position: 'relative',
        borderRadius: 26,
        padding: pad,
        overflow: 'hidden',
        background: 'linear-gradient(150deg, rgba(120,150,255,0.2) 0%, rgba(40,70,190,0.1) 45%, rgba(10,24,90,0.3) 100%), rgba(9,17,60,0.68)',
        border: '2px solid rgba(220,230,255,0.26)',
        boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.26), 0 30px 80px rgba(0,4,20,0.55)',
      }}
    >
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(120% 70% at 12% 0%, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 60%)'}} />
      <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 3, background: 'linear-gradient(90deg, rgba(157,180,255,0) 0%, #9DB4FF 30%, #DCE6FF 50%, #9DB4FF 70%, rgba(157,180,255,0) 100%)', opacity: 0.85}} />
      <div style={{position: 'relative'}}>
        {overline ? <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 32, letterSpacing: '0.18em', color: C.ice, lineHeight: 1}}>{overline}</div> : null}
        {title ? <div style={{fontFamily: TITLE, fontWeight: 700, fontSize: 50, color: C.white, letterSpacing: '0.04em', marginTop: overline ? 14 : 0, lineHeight: 1.05}}>{title}</div> : null}
        {children}
      </div>
    </div>
  </div>
);

export const Divider: React.FC<{p: number}> = ({p}) => (
  <div style={{height: 2, marginTop: 20, background: 'rgba(220,230,255,0.4)', transformOrigin: '0 50%', transform: `scaleX(${clamp01(p).toFixed(4)})`}} />
);

/** a big value + a small caption under it */
export const StatRow: React.FC<{value: string; caption: string; p: number; size?: number}> = ({value, caption, p, size = 36}) => (
  <div style={{marginTop: 24, opacity: op(p), transform: `translateX(${((1 - clamp01(p)) * 18).toFixed(2)}px)`}}>
    <div style={{fontFamily: TITLE, fontWeight: 600, fontSize: size, color: C.white, lineHeight: 1.08, letterSpacing: '0.02em', whiteSpace: 'nowrap'}}>{value}</div>
    <div style={{fontFamily: BODY, fontWeight: 600, fontSize: 32, color: C.ice, letterSpacing: '0.12em', marginTop: 4, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{caption}</div>
  </div>
);

/** a labelled comparison bar: frac = 0..1 of the track, grows with p */
export const BarRow: React.FC<{label: string; value: string; frac: number; p: number; color: string}> = ({label, value, frac, p, color}) => (
  <div style={{marginTop: 22, opacity: op(Math.min(1, p * 2))}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 18, whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 32, color: C.ice, letterSpacing: '0.14em'}}>{label}</div>
      <div style={{fontFamily: TITLE, fontWeight: 600, fontSize: 34, color: C.white, letterSpacing: '0.02em'}}>{value}</div>
    </div>
    <div style={{marginTop: 12, height: 14, borderRadius: 7, background: 'rgba(157,180,255,0.16)', overflow: 'hidden'}}>
      <div style={{width: `${(Math.max(0.012, frac) * clamp01(p) * 100).toFixed(2)}%`, height: '100%', borderRadius: 7, background: `linear-gradient(90deg, ${color}, #FFFFFF)`, boxShadow: `0 0 12px ${color}`}} />
    </div>
  </div>
);
```
#### `kit/Grain.tsx`
```tsx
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
```
#### `kit/Centered.tsx`
```tsx
import React from 'react';

/** Puts children centred on x = cx with their top at y (flex centring = measured by the browser). */
export const Centered: React.FC<{cx: number; y: number; children: React.ReactNode}> = ({cx, y, children}) => (
  <div style={{position: 'absolute', left: cx - 1200, width: 2400, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>{children}</div>
);
```

## Wiring a video (the skeleton)
```tsx
// src/deep-space/MyVideo.tsx
const BEATS = [
  {id: 'open', sec: 4}, {id: 'fly', sec: 2.5}, {id: 'orbits', sec: 5}, {id: 'scale', sec: 5}, {id: 'return', sec: 4},
];
export const MyVideo: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const {cx} = getLayout(webcam);
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const s = T.sec;
  // 1. The camera path: forward flies (dz) into a scene, sideways pans (dx) between scenes. Keyed to beat starts.
  const moves: Move[] = [
    {from: T.start('fly') - s(0.4), to: T.start('orbits') + s(0.9), dz: 6000, ease: FLY},
    {from: T.start('scale') - s(0.6), to: T.start('scale') + s(0.9), dx: 2000, ease: EASE},
    {from: T.start('return') - s(0.15), to: T.total, dz: 6000, ease: FLY},
  ];
  const cam = (f: number) => camAt(moves, f);
  // 2. Stars: total dx must equal STAR_W (or scale x like below) and the depth must divide the total z travel -> seamless loop.
  const totalX = moves.reduce((a, m) => a + (m.dx ?? 0), 0);
  const totalZ = moves.reduce((a, m) => a + (m.dz ?? 0), 0) + 26 * (T.total / 50);
  const depth = totalZ / Math.max(1, Math.round(totalZ / 4200));
  const starCam = (f: number) => ({x: (cam(f).x * STAR_W) / Math.max(1, totalX), z: cam(f).z + 26 * (f / 50)});
  return (
    <AbsoluteFill>
      <SpaceBackground panX={(cam(frame).x / Math.max(1, totalX)) * 2400} frame={frame} loopFrames={T.total} />
      {/* streaks only from flying forward: camPrev keeps this frame's x */}
      <Starfield cam={starCam(frame)} camPrev={{x: starCam(frame).x, z: starCam(frame - 1.4).z}} depth={depth} vpX={cx} frame={frame} loopFrames={T.total} />
      {/* 3. Each scene is a plane resting where the camera is at the middle of its beat. */}
      <SceneLayer id="orbits" rest={cam(T.mid('orbits'))} cam={cam} frame={frame} cx={cx}
        visFrom={T.start('orbits') - s(2.9)} visTo={T.end('orbits') + s(1.2)} far={[0.07, 0.3]}>
        <Orbits t={frame - T.start('orbits')} dur={T.dur('orbits')} cx={cx} />
      </SceneLayer>
      {/* ...one SceneLayer per scene... then PlanetHorizon for the opener, titles, GrainVignette, and FilmGrain LAST. */}
      <GrainVignette frame={frame} />
      <FilmGrain strength={1} />
    </AbsoluteFill>
  );
};
```
A scene component receives `t` (frames since its beat started, negative before), `dur` and `cx`, and draws in plain
1920x1080 coordinates around `cx`. Animate everything from `t` with `prog(t, from, len, ease)`: entrances in the first
second, exits in the last 0.95 s, and a living hold between. Never use absolute frame numbers.

## Recipes
- **Opener (4 s):** `PlanetHorizon` (huge limb across the bottom, sunrise flare) + `WarpText` title at y = 360 +
  `SubLine` subtitle. The fly that follows sinks the planet away (`translateY` + slight scale).
- **Fly-through (2-3 s):** a `dz` move with `FLY` easing into the next scene. Give the arriving scene `far={[0.07, 0.3]}`
  and draw its hero (e.g. the Sun) from `t = -2.7 s`, so it grows out of the stars instead of popping in.
- **Pan (1.5 s):** a `dx: 2000` move from 0.6 s before a beat to 0.9 s after it, slow-fast-slow (calm, never a whip).
  The outgoing scene slides out left, the new one slides in from the right. Start text exits 0.75-0.95 s before the
  beat ends.
- **Orbit diagram:** keep it clean: the title at the top and the picture, no planet labels, no card. Ellipses with
  `ry = rx * 0.3`, 2.6 px, drawn on with `pathLength={1}` + `strokeDashoffset`, each with a vertical gradient (far side
  dim, near side bright) so the plane reads in depth, an asteroid belt of ~430 small seeded dots outside Mars (dimmer
  on the far side), planets a little bigger than real (r 18-28 px) with `sin(angle) < 0` drawn
  before the Sun (behind it). Each planet is a `Sphere` lit from the Sun: position in 3D
  `(rx cos a, rx sin a * 0.3, rx sin a * 0.954)`, `light = -position / rx + (0, 0, 0.55)` (a little fill from the camera).
  The Sun is `Sphere` with `LOOKS.sun` over a `SunGlow` (bloom, haze and a slowly turning corona).
- **True-scale comparison:** use real ratios (Jupiter = 11.2 x Earth). Show the ratio physically, e.g. eleven small
  rendered Earths (real `Sphere`s with soft contact shadows, never grey outlines) popping in left to right across a
  turning, textured Jupiter, then the sentence (`11 EARTHS FIT ACROSS JUPITER`), then a small
  DIAMETER card with two `BarRow`s (12,742 km vs 139,820 km). Write "TIMES" or "x", never a special symbol a font may lack.
- **Planet profile:** Saturn (`LOOKS.saturn`, r 150, rings included) left, an `InfoCard` right: overline PLANET
  PROFILE, title, a `Divider` that draws, four `StatRow`s staggered 0.33 s (distance from the Sun, length of a day,
  density, what the rings are made of).
- **Distance ruler:** a line with ticks, the Sun at one end, the target at the other, a light beam travelling between
  them over the hold, the distance label appearing on arrival, plus one line of context under the target.
- **Black hole:** black shadow, a bright photon ring, the disk as ONE smooth radial gradient squashed into its plane
  (`gradientTransform` scale 1 x 0.16; hot `#FFF6E2` at the inner edge -> `#FFB870` -> `#FF6834` fading out), split
  into back/front halves around the shadow, a few faint dashed streams of gas turning over it (faster inside), the
  lensed far side bent over the top as three arcs (a wide soft band, a warm body, a hot inner edge) plus a thinner one
  under the shadow, and a left-to-right mask so the approaching side is brighter. No concentric stripes.
- **Galaxy:** a glow painted once into a canvas, face-on (two arms on the same spiral as the stars, knots of young
  stars, thin dark dust lanes on the inner edge of each arm, a soft disc, a warm bulge), drawn with
  `rotate(tilt) scaleY(0.42) rotate(spin)` and screen blend; on top ~2,000 seeded star dots with the same rotation,
  turning ~6 deg/s; a THE MILKY WAY card top-left (100,000 LY ACROSS, 100 BILLION+ STARS) and a `YOU ARE HERE` marker
  with its label at the bottom-left.
- **Loop / ending:** fly on, raise the planet back to its frame-0 position with an ease-out that ends at the last frame.

## Workflow
1. Split the script into beats: one idea per beat, 3-6 s each. Write them as `BEATS` (`id`, `sec`, what is on screen).
2. Pick a recipe per beat; plan the camera (fly into a new place, pan between related things).
3. Build scenes; keep every fact true (write them down with a source).
4. QA with stills, not by guessing: `npx remotion still <CompId> out/f.png --frame=<n> --scale=0.5`. Check every second,
   every transition at 2-frame steps, and the last 3 + first 3 frames (the loop must be seamless).
5. Fix, re-check. Render the video only when the user says it is good.

## Talking-head mode (`webcam: true`)
The webcam card sits top-right (x 1520-1880, y 40-490). Centre content on x = 760 (`getLayout(true).cx`) and keep
nothing important in x > 1470 && y < 530. The vanishing point of the starfield moves with it.

## Rules
- [ ] One focal thing at a time, centred with flex (measured), text >= 44 px (labels >= 32 px), holds >= 1.3 s readable.
- [ ] Numbers written plainly. No rolling counters. Facts true.
- [ ] Glows have a fixed blur radius: animate opacity, never the blur size. Lines are even, never hairlines (>= 2.4 px).
- [ ] Move with transforms only. Fading layers on their own full-frame layer, opacity 0.999 max.
- [ ] Every element has an entrance and an exit. Nothing pops: far planes fade in by distance, scenes only exist inside their time window.
- [ ] Deterministic: `random(seed)`, `@remotion/noise`, no Math.random, no CSS animations.
- [ ] Textures and glows are painted ONCE and cached (planet surfaces, nebula, galaxy glow, grain): never per frame.
- [ ] Planets turn in whole turns over the loop (or slowly enough that the seam is invisible); give a `Sphere` with
      fixed light a `cacheKey` so its shading table is built once.
- [ ] Grain is static and last in the frame, straight in the root (no wrapper with opacity), never a CSS gradient.
- [ ] No bouncy easing, no spinning or tilted cameras, no particle storms. Calm and expensive.
