---
name: vhs-retro
description: >-
  80s/90s VHS and synthwave motion graphics for YouTube, built in Remotion: everything plays "on tape" (chroma bleed,
  wobble, scanlines, tape noise, a rounded CRT), neon tube titles that flicker on, chrome logos with a glint and a star
  twinkle, a gliding synthwave grid with a striped sun, VCR on-screen display (PLAY, REW, EJECT, TRACKING),
  channel-surf cuts through static, a 3D VHS box and cassette, DOS typing with pixel art loading line by line, game
  cartridges, neon timelines and a real rewind back to the start. Use it for retro tech, gaming history, 80s/90s
  nostalgia, "the rise and fall of", internet history, music and pop-culture channels, "VHS / synthwave / retrowave /
  80s / vaporwave style" edits, or to turn a script into retro visuals, with or without a talking-head webcam.
---

# VHS Retro

A tape from 1987 playing on an old CRT. A night-purple synthwave world, ONE neon pair (magenta + cyan), chrome, and
warm orange/yellow only in the sun and on stickers. Every frame sits "on tape": a sub-pixel wobble, chroma bleed,
scanlines, tape noise and a rounded CRT mask. Beats change the way a VCR does: static between channels, a tracking
glitch, and a real rewind at the end.

## The look
- **Palette:** night `#12062B`, purple `#2B0F54`, magenta `#FF2E88`, cyan `#2DE2E6`, orange `#FF8A3D`, yellow
  `#FFD319` (sun, stickers, PRESS START only), VCR blue `#1C3CD8`, OSD white `#F4F6FF`. Chrome = a gradient from
  white through `#9AA6C8` to a dark horizon band `#2B2F55`, then back up to `#E0E6FF`.
- **Surface:** `Tape` wraps ALL content: a seeded +-0.6 px sideways wobble each frame and an SVG bleed filter (red
  channel 1.6 px right, blue 1.6 px left, a soft horizontal smear). `CrtGlass` sits on top: tape noise (4 cached
  frames cycling), baked scanlines (a soft 2 px line every 4 px), a 5% warm cast, a vignette, a rounded CRT mask.
- **Type:** Monoton (neon tubes: titles, years), Russo One (chrome logos, ad copy, PRESS START), VT323 (VCR OSD, DOS
  text, labels).
- **Text reveals:** neon ignition (each letter flickers on after its own seeded delay, pattern 1,0,0,1,0,1,1,0,1,1,
  then hums with a FIXED glow; unlit tubes stay faintly visible; the exit flickers off); OSD text appears instantly,
  like a real VCR; chrome gets a glint sweep and one star twinkle; DOS text types at 16 characters a second.
- **Motion:** a synthwave camera glide (the grid scrolls at one constant speed through neon -> chrome -> tape, so
  those beats feel like one shot), stepped retro UI (tracking meter, loading bar), EASE_OUT slide-ins, 2.5D turns in
  CSS 3D.
- **Motion blur = VHS smear, never soft blur:** `Ghost` (two trailing copies at 0.3 / 0.35 opacity, offset along the
  motion, only while it is fast). Cuts use 6 frames of `Snow` (a channel change) or a tracking warp (`Tape warp`:
  horizontal slices bent by a travelling sine).

## Setup
1. `npx create-video@latest --blank` (or the user's Remotion project).
2. `npm i @remotion/google-fonts`.
3. Put the kit below in `src/vhs-retro/kit/` and scenes in `src/vhs-retro/scenes/`. Composition: 1920x1080, 50 fps,
   duration = the sum of the beats.

## The kit
#### `kit/theme.ts`
```ts
import {Easing} from 'remotion';
import {loadFont as loadMonoton} from '@remotion/google-fonts/Monoton';
import {loadFont as loadRusso} from '@remotion/google-fonts/RussoOne';
import {loadFont as loadVT} from '@remotion/google-fonts/VT323';

// Monoton = neon tube titles. Russo One = chrome logos. VT323 = VCR on-screen display and DOS text.
export const NEON = loadMonoton('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const RUSSO = loadRusso('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const VT = loadVT('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;

export const C = {
  night: '#12062B',
  purple: '#2B0F54',
  magenta: '#FF2E88',
  cyan: '#2DE2E6',
  orange: '#FF8A3D',
  yellow: '#FFD319',
  vcr: '#1C3CD8',
  osd: '#F4F6FF',
};
export const CHROME = 'linear-gradient(180deg, #FFFFFF 0%, #DCE3F5 28%, #9AA6C8 47%, #2B2F55 51%, #5E6A9E 66%, #E0E6FF 100%)';
/** Neon glow with a FIXED radius (never animate the blur, only the opacity). */
export const neonGlow = (c: string) => `0 0 2px #FFFFFF, 0 0 8px ${c}, 0 0 20px ${c}, 0 0 44px ${c}`;
/** VCR OSD text: white with a hard black drop. */
export const OSD_SHADOW = '3px 3px 0 rgba(0,0,0,0.85)';

export const EASE = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0);
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const prog = (t: number, from: number, len: number, ease: (x: number) => number = EASE_OUT) => ease(clamp01((t - from) / Math.max(1e-6, len)));
/** Stepped value: snaps to `steps` levels (retro UI animation). */
export const stepped = (p: number, steps: number) => Math.floor(clamp01(p) * steps) / steps;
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
// Tape noise and TV static, painted once into canvases and cached (a few frames that cycle).
const cache: Record<string, string> = {};
const mulberry = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const paint = (key: string, w: number, h: number, fn: (d: Uint8ClampedArray, r: () => number) => void, seed: number) => {
  if (cache[key]) return cache[key];
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(w, h);
  fn(img.data, mulberry(seed));
  ctx.putImageData(img, 0, 0);
  cache[key] = c.toDataURL();
  return cache[key];
};
/** Light tape noise: sparse coloured speckles + a few thin horizontal dropout lines. 4 frames, cycle with frame % 4. */
export const tapeNoise = (i: number) =>
  paint(`tape${i}`, 480, 270, (d, r) => {
    const lines = new Set<number>();
    for (let k = 0; k < 7; k++) lines.add(Math.floor(r() * 270));
    for (let y = 0; y < 270; y++) {
      const line = lines.has(y);
      for (let x = 0; x < 480; x++) {
        const k = (y * 480 + x) * 4;
        const sp = r();
        const v = line ? 200 + r() * 55 : sp > 0.985 ? 150 + r() * 105 : 0;
        d[k] = v * (0.8 + r() * 0.2);
        d[k + 1] = v * (0.8 + r() * 0.2);
        d[k + 2] = v;
        d[k + 3] = line ? Math.floor(60 + r() * 90) : v > 0 ? 200 : 0;
      }
    }
  }, 11 + i * 7);
/**
 * CRT scanlines baked into one 1920x1080 image: a soft 2 px dark line every 4 px. Never draw scanlines this fine with
 * a CSS repeating-linear-gradient: Chrome aliases it into moire bands and a diagonal seam (seen in QA).
 */
export const scanlines = () => {
  if (cache.scan) return cache.scan;
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = 1920;
  c.height = 1080;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const rows = [0.05, 0.26, 0.26, 0.05];
  for (let y = 0; y < 1080; y++) {
    ctx.fillStyle = `rgba(0,0,0,${rows[y % 4]})`;
    ctx.fillRect(0, y, 1920, 1);
  }
  cache.scan = c.toDataURL();
  return cache.scan;
};
/** Full TV static (snow). 4 frames. */
export const snow = (i: number) =>
  paint(`snow${i}`, 480, 270, (d, r) => {
    for (let y = 0; y < 270; y++) {
      const band = 0.75 + 0.25 * Math.sin(y * 0.21 + i);
      for (let x = 0; x < 480; x++) {
        const k = (y * 480 + x) * 4;
        const v = Math.floor(r() * 255 * band);
        d[k] = v;
        d[k + 1] = v;
        d[k + 2] = v;
        d[k + 3] = 255;
      }
    }
  }, 101 + i * 13);
```
#### `kit/Vhs.tsx`
```tsx
import React from 'react';
import {AbsoluteFill, Img, random} from 'remotion';
import {scanlines, snow, tapeNoise} from './textures';

/** SVG filter: VHS chroma bleed (red shifted right, blue shifted left) + a soft horizontal luma smear. */
export const BleedDefs: React.FC<{id: string; split?: number}> = ({id, split = 1.6}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="0.9 0.15" result="soft" />
        <feColorMatrix in="soft" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
        <feOffset in="r" dx={split} dy="0" result="ro" />
        <feColorMatrix in="soft" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
        <feColorMatrix in="soft" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
        <feOffset in="b" dx={-split} dy="0" result="bo" />
        <feBlend in="ro" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="bo" mode="screen" />
      </filter>
    </defs>
  </svg>
);

/**
 * The tape: everything inside wobbles a fraction of a pixel sideways (seeded per frame) and goes through the bleed
 * filter. `warp` adds the tracking wobble: horizontal slices bent by a travelling sine (0 = none).
 */
export const Tape: React.FC<{frame: number; warp?: number; children: React.ReactNode}> = ({frame, warp = 0, children}) => {
  const jx = (random(`wob${frame}`) - 0.5) * 1.2;
  const body =
    warp <= 0.01 ? (
      children
    ) : (
      <>
        {Array.from({length: 18}, (_, i) => {
          const y0 = i * 60;
          const dx = Math.sin(i * 0.9 + frame * 0.55) * warp * 22 + (random(`tw${i}-${frame}`) - 0.5) * warp * 10;
          return (
            <AbsoluteFill key={i} style={{clipPath: `inset(${y0}px 0px ${1080 - y0 - 60}px 0px)`, transform: `translateX(${dx.toFixed(1)}px)`}}>
              {children}
            </AbsoluteFill>
          );
        })}
      </>
    );
  return (
    <>
      <BleedDefs id="vhs-bleed" />
      <AbsoluteFill style={{filter: 'url(#vhs-bleed)', transform: `translateX(${jx.toFixed(2)}px)`}}>{body}</AbsoluteFill>
    </>
  );
};

/** A tracking band rolling down (p 0 -> 1): the picture inside it slips sideways and fills with noise. */
export const TrackingBand: React.FC<{p: number; frame: number; children: React.ReactNode; h?: number}> = ({p, frame, children, h = 90}) => {
  if (p <= 0 || p >= 1) return null;
  const y = -h + p * (1080 + h);
  return (
    <AbsoluteFill style={{clipPath: `inset(${y.toFixed(0)}px 0px ${(1080 - y - h).toFixed(0)}px 0px)`}}>
      <AbsoluteFill style={{transform: `translateX(${(18 + random(`tb${frame}`) * 14).toFixed(1)}px)`}}>{children}</AbsoluteFill>
      <Img src={tapeNoise(Math.floor(frame + 2) % 4)} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 0.9, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.18) 50%, rgba(255,255,255,0) 100%)', top: y, height: h}} />
    </AbsoluteFill>
  );
};

/** Full-screen TV static. */
export const Snow: React.FC<{frame: number; opacity?: number}> = ({frame, opacity = 1}) => (
  <Img src={snow(Math.floor(frame) % 4)} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity, imageRendering: 'pixelated'}} />
);

/** The CRT glass on top of everything: 2 px scanlines, light tape noise, a warm cast, a vignette and rounded corners. */
export const CrtGlass: React.FC<{frame: number}> = ({frame}) => (
  <>
    <Img src={tapeNoise(Math.floor(frame) % 4)} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 0.55, mixBlendMode: 'screen'}} />
    <Img src={scanlines()} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />
    <AbsoluteFill style={{background: 'rgba(255,138,61,0.05)', mixBlendMode: 'soft-light'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 78% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.6) 100%)'}} />
    <AbsoluteFill style={{borderRadius: 44, boxShadow: '0 0 0 80px #000, inset 0 0 70px rgba(0,0,0,0.65)'}} />
  </>
);
```
#### `kit/Neon.tsx`
```tsx
import React from 'react';
import {random} from 'remotion';
import {NEON, neonGlow} from './theme';

// Ignition: off/on over 10 frames, then steady. Run backwards to switch a letter off.
const PATTERN = [1, 0, 0, 1, 0, 1, 1, 0, 1, 1];
/**
 * Neon tube title. Unlit tubes stay faintly visible; each letter ignites after its own seeded delay (within `spread`
 * seconds) with a flicker, then hums steady with a fixed-radius glow. Before `outAt` the letters flicker off.
 * `core` = the near-white colour of a lit tube, `color` = its glow.
 */
export const NeonText: React.FC<{
  text: string;
  t: number;
  inAt: number;
  outAt?: number;
  color: string;
  core: string;
  size: number;
  seed: string;
  spread?: number;
  font?: string;
  style?: React.CSSProperties;
  fps?: number;
}> = ({text, t, inAt, outAt = Infinity, color, core, size, seed, spread = 0.5, font = NEON, style, fps = 50}) => {
  if (t < inAt || t >= outAt) return null;
  return (
    <div style={{fontFamily: font, fontSize: size, lineHeight: 1, whiteSpace: 'pre', transform: 'translateZ(0)', ...style}}>
      {text.split('').map((ch, i) => {
        if (ch === ' ') return <span key={i}> </span>;
        const k = Math.floor(t - (inAt + random(`${seed}${i}`) * spread * fps));
        let lit = k < 0 ? 0 : k < PATTERN.length ? PATTERN[k] : 1;
        if (Number.isFinite(outAt)) {
          const kd = Math.floor(t - (outAt - 12 - Math.floor(random(`${seed}o${i}`) * 8)));
          if (kd >= 0) lit = kd < PATTERN.length ? PATTERN[PATTERN.length - 1 - kd] : 0;
        }
        return (
          <span key={i} style={{color: lit ? core : color, opacity: lit ? 1 : 0.18, textShadow: lit ? neonGlow(color) : 'none'}}>
            {ch}
          </span>
        );
      })}
    </div>
  );
};
```
#### `kit/Chrome.tsx`
```tsx
import React from 'react';
import {CHROME, RUSSO} from './theme';

/** A four-point sparkle. */
export const Star: React.FC<{x: number; y: number; p: number; size?: number}> = ({x, y, p, size = 70}) => {
  if (p <= 0 || p >= 1) return null;
  const s = Math.sin(Math.PI * p);
  const r = size * s;
  const w = r * 0.16;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <g transform={`translate(${x} ${y}) rotate(${(p * 40).toFixed(1)})`} opacity={Math.min(0.999, s * 1.3)}>
        <circle r={r * 0.45} fill="#FFFFFF" opacity={0.35} />
        <path d={`M0 ${-r} L${w} ${-w} L${r} 0 L${w} ${w} L0 ${r} L${-w} ${w} L${-r} 0 L${-w} ${-w} Z`} fill="#FFFFFF" />
      </g>
    </svg>
  );
};

/**
 * 80s chrome logo: chrome gradient letters with a white edge, a deep purple extrusion behind them, a magenta rim glow
 * and a glint (a white band clipped to the letters) that sweeps across while `glint` goes 0 -> 1.
 */
export const ChromeText: React.FC<{text: string; size: number; glint: number; skew?: number; style?: React.CSSProperties}> = ({text, size, glint, skew = -8, style}) => {
  const depth = Math.round(size * 0.05);
  const ext = Array.from({length: depth}, (_, i) => `${i + 1}px ${i + 1}px 0 ${i < depth * 0.6 ? '#3A1670' : '#1E0A40'}`).join(', ');
  const g = -30 + glint * 160;
  const base: React.CSSProperties = {fontFamily: RUSSO, fontSize: size, lineHeight: 1, whiteSpace: 'pre', letterSpacing: '0.02em'};
  return (
    <div style={{position: 'relative', transform: `skewX(${skew}deg) translateZ(0)`, ...style}}>
      <div style={{...base, color: '#3A1670', textShadow: `${ext}, 0 0 40px rgba(255,46,136,0.55)`}}>{text}</div>
      <div style={{...base, position: 'absolute', left: 0, top: 0, background: CHROME, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextStroke: `${Math.max(1.5, size * 0.008)}px #F4F7FF`}}>
        {text}
      </div>
      {glint > 0 && glint < 1 ? (
        <div
          style={{
            ...base,
            position: 'absolute',
            left: 0,
            top: 0,
            background: `linear-gradient(115deg, rgba(255,255,255,0) ${g - 9}%, rgba(255,255,255,0.95) ${g}%, rgba(255,255,255,0) ${g + 9}%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          {text}
        </div>
      ) : null}
    </div>
  );
};
```
#### `kit/Synth.tsx`
```tsx
import React from 'react';
import {random} from 'remotion';
import {C} from './theme';

/**
 * The synthwave world: night sky with stars, a striped sunset sun, two mountain ranges and a glowing magenta grid
 * floor that glides toward the camera. `sec` drives the glide (keep it continuous across beats), `dim` darkens it.
 */
export const SynthWorld: React.FC<{sec: number; cx: number; horizon?: number; sun?: number; dim?: number}> = ({sec, cx, horizon = 640, sun = 1, dim = 0}) => {
  const H = horizon;
  const R = 230;
  const sx = cx;
  const sy = H - 40;
  // grid floor
  const phase = (sec * 1.1) % 1;
  const hLines: React.ReactNode[] = [];
  for (let i = 0; i < 40; i++) {
    const z = i + 1 - phase;
    if (z < 0.35) continue;
    const y = H + 440 / z;
    if (y > 1100) continue;
    hLines.push(<line key={`h${i}`} x1={-200} y1={y} x2={2120} y2={y} opacity={Math.min(1, 1.6 / Math.sqrt(z)) * 0.95} />);
  }
  const vLines: React.ReactNode[] = [];
  for (let k = -16; k <= 16; k++) vLines.push(<line key={`v${k}`} x1={cx + k * 10} y1={H} x2={cx + k * 230} y2={1080} />);
  // stripes cut out of the lower sun, drifting down
  const stripes: React.ReactNode[] = [];
  const sp = (sec * 0.55) % 1;
  for (let k = 0; k < 8; k++) {
    const pos = (k + sp) / 8;
    const y = sy - R * 0.05 + pos * R * 0.95;
    const h = 2 + pos * 22;
    stripes.push(<rect key={k} x={sx - R - 2} y={y} width={R * 2 + 4} height={h} fill="#000" />);
  }
  const range = (seed: string, x0: number, x1: number, base: number, amp: number) => {
    const pts: string[] = [`${x0},${base}`];
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const edge = Math.sin((Math.PI * i) / n);
      const y = base - (0.25 + 0.75 * random(`${seed}${i}`)) * amp * edge;
      pts.push(`${x.toFixed(0)},${y.toFixed(0)}`);
    }
    pts.push(`${x1},${base}`);
    return pts.join(' ');
  };
  const stars = Array.from({length: 150}, (_, i) => {
    const x = random(`sx${i}`) * 1920;
    const y = random(`sy${i}`) * (H - 220);
    const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(sec * (1 + random(`sw${i}`) * 2) + i));
    return <circle key={i} cx={x} cy={y} r={0.8 + random(`sr${i}`) * 1.4} fill="#FFFFFF" opacity={tw * (0.4 + 0.6 * random(`so${i}`))} />;
  });
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <linearGradient id="syn-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0A0320" />
          <stop offset="0.55" stopColor={C.night} />
          <stop offset="0.85" stopColor={C.purple} />
          <stop offset="1" stopColor="#5A1460" />
        </linearGradient>
        <linearGradient id="syn-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.yellow} />
          <stop offset="0.5" stopColor={C.orange} />
          <stop offset="1" stopColor={C.magenta} />
        </linearGradient>
        <radialGradient id="syn-sunglow">
          <stop offset="0.45" stopColor={C.magenta} stopOpacity={0.45} />
          <stop offset="1" stopColor={C.magenta} stopOpacity={0} />
        </radialGradient>
        <mask id="syn-sunmask">
          <rect x={0} y={0} width={1920} height={1080} fill="#FFF" />
          {stripes}
        </mask>
        <linearGradient id="syn-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A0A4A" />
          <stop offset="1" stopColor="#07021A" />
        </linearGradient>
        <linearGradient id="syn-mtn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3B1170" />
          <stop offset="1" stopColor="#14062E" />
        </linearGradient>
        <linearGradient id="syn-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.magenta} stopOpacity={0} />
          <stop offset="1" stopColor={C.magenta} stopOpacity={0.5} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1920} height={H} fill="url(#syn-sky)" />
      {stars}
      <g opacity={sun}>
        <circle cx={sx} cy={sy} r={R * 1.9} fill="url(#syn-sunglow)" />
        <circle cx={sx} cy={sy} r={R} fill="url(#syn-sun)" mask="url(#syn-sunmask)" />
      </g>
      <rect x={0} y={H - 140} width={1920} height={140} fill="url(#syn-haze)" />
      <polygon points={range('far', -40, 1960, H, 120)} fill="#1E0842" opacity={0.9} />
      <polygon points={range('l', -60, cx - 210, H, 210)} fill="url(#syn-mtn)" stroke={C.magenta} strokeOpacity={0.55} strokeWidth={2} />
      <polygon points={range('r', cx + 210, 1980, H, 230)} fill="url(#syn-mtn)" stroke={C.magenta} strokeOpacity={0.55} strokeWidth={2} />
      <rect x={0} y={H} width={1920} height={1080 - H} fill="url(#syn-floor)" />
      <g stroke={C.magenta} strokeWidth={7} opacity={0.16}>
        {hLines}
        {vLines}
      </g>
      <g stroke="#FF6FB0" strokeWidth={2}>
        {hLines}
        {vLines}
      </g>
      <line x1={0} y1={H} x2={1920} y2={H} stroke="#FFB3D6" strokeWidth={3} />
      {dim > 0 ? <rect x={0} y={0} width={1920} height={1080} fill="#07021A" opacity={dim} /> : null}
    </svg>
  );
};
```
#### `kit/Osd.tsx`
```tsx
import React from 'react';
import {C, OSD_SHADOW, VT} from './theme';

export type OsdIcon = 'play' | 'rew' | 'stop' | 'eject' | 'none';
/** VCR transport icons, drawn in code. */
export const Icon: React.FC<{kind: OsdIcon; size: number; color?: string}> = ({kind, size, color = C.osd}) => {
  if (kind === 'none') return null;
  const s = size;
  const sh = {filter: 'drop-shadow(3px 3px 0 rgba(0,0,0,0.85))'};
  return (
    <svg width={s * (kind === 'rew' ? 1.5 : 1)} height={s} viewBox={`0 0 ${kind === 'rew' ? 150 : 100} 100`} style={{...sh, display: 'block'}}>
      {kind === 'play' ? <path d="M18 10 L88 50 L18 90 Z" fill={color} /> : null}
      {kind === 'rew' ? (
        <>
          <path d="M72 12 L12 50 L72 88 Z" fill={color} />
          <path d="M138 12 L78 50 L138 88 Z" fill={color} />
        </>
      ) : null}
      {kind === 'stop' ? <rect x={18} y={18} width={64} height={64} fill={color} /> : null}
      {kind === 'eject' ? (
        <>
          <path d="M50 10 L90 58 L10 58 Z" fill={color} />
          <rect x={10} y={70} width={80} height={16} fill={color} />
        </>
      ) : null}
    </svg>
  );
};

/** The VCR tracking meter: TRACKING over a row of cells, the marker steps cell to cell (stepped retro UI). */
export const TrackingMeter: React.FC<{cx: number; y: number; idx: number; size?: number}> = ({cx, y, idx, size = 64}) => {
  const n = 11;
  const cell = Math.round(size * 0.42);
  return (
    <div style={{position: 'absolute', left: cx - 500, width: 1000, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: size * 0.28, fontFamily: VT, fontSize: size, lineHeight: 1, color: C.osd, textShadow: OSD_SHADOW, letterSpacing: '0.04em'}}>
      <div>TRACKING</div>
      <div style={{display: 'flex', alignItems: 'center', gap: cell * 0.36}}>
        <span style={{marginRight: cell * 0.3}}>-</span>
        {Array.from({length: n}, (_, i) => (
          <div key={i} style={{width: cell, height: i === idx ? cell * 1.7 : cell, background: i === idx ? C.osd : 'rgba(244,246,255,0.42)', boxShadow: '3px 3px 0 rgba(0,0,0,0.85)'}} />
        ))}
        <span style={{marginLeft: cell * 0.3}}>+</span>
      </div>
    </div>
  );
};

/** VCR on-screen display text: VT323, white, hard black drop, appears instantly. */
export const Osd: React.FC<{x: number; y: number; text: string; size?: number; icon?: OsdIcon; iconFirst?: boolean; color?: string; align?: 'left' | 'right'}> = ({
  x,
  y,
  text,
  size = 84,
  icon = 'none',
  iconFirst = false,
  color = C.osd,
  align = 'left',
}) => (
  <div
    style={{
      position: 'absolute',
      [align === 'left' ? 'left' : 'right']: align === 'left' ? x : 1920 - x,
      top: y,
      display: 'flex',
      alignItems: 'center',
      gap: size * 0.25,
      flexDirection: iconFirst ? 'row-reverse' : 'row',
      fontFamily: VT,
      fontSize: size,
      lineHeight: 1,
      color,
      textShadow: OSD_SHADOW,
      letterSpacing: '0.04em',
    }}
  >
    <span>{text}</span>
    <Icon kind={icon} size={size * 0.62} color={color} />
  </div>
);
```
#### `kit/Ghost.tsx`
```tsx
import React from 'react';
import {AbsoluteFill} from 'remotion';

/** VHS motion smear: a ghost copy trails the motion by (dx, dy) px, at low opacity. Off when the move is slow. */
export const Ghost: React.FC<{dx: number; dy: number; children: React.ReactNode}> = ({dx, dy, children}) => {
  const on = Math.hypot(dx, dy) > 0.8;
  return (
    <>
      {on ? <AbsoluteFill style={{transform: `translate(${(-dx).toFixed(1)}px, ${(-dy).toFixed(1)}px)`, opacity: 0.3}}>{children}</AbsoluteFill> : null}
      {on ? <AbsoluteFill style={{transform: `translate(${(-dx * 0.5).toFixed(1)}px, ${(-dy * 0.5).toFixed(1)}px)`, opacity: 0.35}}>{children}</AbsoluteFill> : null}
      <AbsoluteFill>{children}</AbsoluteFill>
    </>
  );
};
```
#### `kit/PixelArt.tsx`
```tsx
import React from 'react';
import {random} from 'remotion';
import {C} from './theme';

const W = 64;
const Hh = 36;
let ART: string[][] | null = null;
/** A 64 x 36 pixel-art synthwave scene, generated once (dithered sky bands, striped sun, mountains, grid floor). */
const art = () => {
  if (ART) return ART;
  const sky = ['#0A0320', C.night, C.purple, '#5A1460', '#8A1F6E'];
  const g: string[][] = [];
  const horizon = 22;
  const mtn = Array.from({length: W}, (_, x) => {
    const a = Math.sin(x * 0.35) * 2.2 + Math.sin(x * 0.13 + 1) * 3 + random(`m${x}`) * 1.5;
    return Math.round(horizon - 3 - Math.max(0, a + 2));
  });
  for (let y = 0; y < Hh; y++) {
    const row: string[] = [];
    for (let x = 0; x < W; x++) {
      let c: string;
      if (y < horizon) {
        const f = (y / horizon) * (sky.length - 1);
        const i = Math.floor(f);
        const frac = f - i;
        c = (x + y) % 2 === 0 && frac > 0.5 ? sky[Math.min(sky.length - 1, i + 1)] : sky[i];
        if (y < 12 && random(`st${x}-${y}`) > 0.97) c = '#FFFFFF';
        const dx = x - 32;
        const dy = y - 17;
        if (dx * dx + dy * dy <= 81) {
          const stripe = y >= 17 && (y === 17 || y === 19 || y === 21);
          if (!stripe) c = y < 13 ? C.yellow : y < 17 ? C.orange : C.magenta;
        }
        const m = mtn[x];
        if (y >= m && Math.abs(x - 32) > 9) c = y === m ? C.magenta : '#2B0F54';
      } else if (y === horizon) {
        c = '#FF6FB0';
      } else {
        c = '#14062E';
        const d = y - horizon;
        if ([1, 2, 4, 7, 11].includes(d)) c = C.magenta;
        for (let k = -7; k <= 7; k++) if (Math.round(32 + k * d * 0.9) === x) c = C.magenta;
      }
      row.push(c);
    }
    g.push(row);
  }
  ART = g;
  return g;
};

/** Draws the pixel art at `px` per pixel, revealing `rows` rows from the top (like an old image loading). */
export const PixelArt: React.FC<{x: number; y: number; px: number; rows: number}> = ({x, y, px, rows}) => {
  const g = art();
  const rects: React.ReactNode[] = [];
  for (let j = 0; j < Math.min(Hh, rows); j++) for (let i = 0; i < W; i++) rects.push(<rect key={`${i}-${j}`} x={i * px} y={j * px} width={px} height={px} fill={g[j][i]} />);
  return (
    <svg width={W * px} height={Hh * px} style={{position: 'absolute', left: x, top: y}} shapeRendering="crispEdges">
      {rects}
    </svg>
  );
};
export const PIXEL_W = W;
export const PIXEL_H = Hh;
```

## Example scenes
The VCR screen (frame 0 of the loop), a neon title over the synthwave world, and the 3D VHS box with the cassette
ejecting. Copy their patterns for new scenes.
#### `kit/../scenes/VcrScreen.tsx`
```tsx
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Osd, OsdIcon} from '../kit/Osd';
import {C, OSD_SHADOW, VT} from '../kit/theme';

/**
 * The blue VCR screen with its OSD, and the unset VCR clock blinking 12:00 in the middle.
 * Frame 0 of the loop and the end of the rewind use the same state; `clockOn` comes from one loop-continuous blink.
 */
export const VcrScreen: React.FC<{label: string; icon: OsdIcon; cx?: number; clockOn?: boolean}> = ({label, icon, cx = 960, clockOn = false}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, #2147E6 0%, ${C.vcr} 55%, #1632C2 100%)`}}>
    <Osd x={120} y={96} text={label} size={104} icon={icon} />
    {clockOn ? (
      <div
        style={{
          position: 'absolute',
          left: cx - 400,
          width: 800,
          top: 330,
          textAlign: 'center',
          fontFamily: VT,
          fontSize: 260,
          lineHeight: 1,
          color: C.osd,
          textShadow: OSD_SHADOW.replace(/3px 3px/, '6px 6px'),
          letterSpacing: '0.06em',
        }}
      >
        12:00
      </div>
    ) : null}
    <Osd x={120} y={930} text="SP" size={72} />
    <Osd x={1800} y={930} text="CH 03" size={72} align="right" />
  </AbsoluteFill>
);
```
#### `kit/../scenes/Neon.tsx`
```tsx
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {NeonText} from '../kit/Neon';
import {SynthWorld} from '../kit/Synth';
import {C} from '../kit/theme';
import {SceneProps} from '../kit/scene';

export const NeonNights: React.FC<SceneProps & {worldSec: number}> = ({t, dur, cx, webcam, fps, worldSec}) => {
  const s = (x: number) => x * fps;
  const k = webcam ? 0.84 : 1;
  return (
    <AbsoluteFill>
      <SynthWorld sec={worldSec} cx={cx} />
      <div style={{position: 'absolute', left: cx - 960, width: 1920, top: 150 + (1 - k) * 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 * k}}>
        <NeonText text="RETRO" t={t} inAt={s(0.35)} outAt={dur - 1} color={C.magenta} core="#FFC2E0" size={176 * k} seed="rn1" />
        <NeonText text="NIGHTS" t={t} inAt={s(0.9)} outAt={dur - 1} color={C.cyan} core="#D4FFFF" size={156 * k} seed="rn2" />
      </div>
    </AbsoluteFill>
  );
};
```
#### `kit/../scenes/TapeBox.tsx`
```tsx
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ghost} from '../kit/Ghost';
import {Osd} from '../kit/Osd';
import {SynthWorld} from '../kit/Synth';
import {C, EASE, EASE_OUT, NEON, RUSSO, VT, mix, prog} from '../kit/theme';
import {SceneProps} from '../kit/scene';

const Cover: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${C.night} 0%, ${C.purple} 55%, #6A1A6A 100%)`, overflow: 'hidden', border: '3px solid #0A0418'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 64, background: '#0A0418', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px'}}>
      <div style={{fontFamily: RUSSO, fontSize: 34, color: '#0A0418', background: C.osd, padding: '0 12px', borderRadius: 6, lineHeight: '42px'}}>VHS</div>
      <div style={{fontFamily: VT, fontSize: 32, color: C.osd}}>HI-FI STEREO</div>
    </div>
    <svg width={360} height={640} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <linearGradient id="cv-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.yellow} />
          <stop offset="1" stopColor={C.magenta} />
        </linearGradient>
      </defs>
      <circle cx={180} cy={330} r={92} fill="url(#cv-sun)" />
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} x={80} y={338 + k * 20} width={200} height={4 + k * 3} fill={C.purple} />
      ))}
      <rect x={0} y={400} width={360} height={240} fill="#14062E" />
      {Array.from({length: 9}, (_, k) => (
        <line key={k} x1={180 + (k - 4) * 6} y1={400} x2={180 + (k - 4) * 70} y2={640} stroke={C.magenta} strokeWidth={2} />
      ))}
      {[410, 425, 448, 480, 525, 590].map((yy) => (
        <line key={yy} x1={0} y1={yy} x2={360} y2={yy} stroke={C.magenta} strokeWidth={2} />
      ))}
    </svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 104, textAlign: 'center', fontFamily: NEON, fontSize: 50, color: '#D4FFFF', textShadow: `0 0 10px ${C.cyan}, 0 0 24px ${C.cyan}`, lineHeight: 1.1}}>
      NIGHT
      <br />
      DRIVE
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 16, textAlign: 'center', fontFamily: VT, fontSize: 32, color: C.osd}}>SP · 120 MIN</div>
    <div style={{position: 'absolute', left: 18, top: 446, width: 124, height: 124, borderRadius: 62, background: C.yellow, border: '4px solid #0A0418', transform: 'rotate(-14deg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: VT, fontSize: 32, lineHeight: 0.95, color: '#0A0418'}}>
      <span>BE KIND</span>
      <span>REWIND</span>
    </div>
  </div>
);

const Reel: React.FC<{x: number; r: number; a: number}> = ({x, r, a}) => (
  <g transform={`translate(${x} 112)`}>
    <circle r={r} fill="#2A2A2A" />
    <circle r={30} fill="#EDEDED" />
    <g transform={`rotate(${a.toFixed(1)})`}>
      {[0, 60, 120, 180, 240, 300].map((d) => (
        <rect key={d} x={-4} y={-30} width={8} height={14} fill="#3A3A3A" transform={`rotate(${d})`} />
      ))}
    </g>
    <circle r={9} fill="#3A3A3A" />
  </g>
);
const Cassette: React.FC<{spin: number}> = ({spin}) => (
  <svg width={528} height={324} viewBox="0 0 440 270" style={{display: 'block'}}>
    <rect x={2} y={2} width={436} height={266} rx={14} fill="#1A1820" stroke="#55506A" strokeWidth={3} />
    <rect x={8} y={6} width={424} height={10} rx={5} fill="#FFFFFF" opacity={0.08} />
    <rect x={30} y={22} width={380} height={60} rx={4} fill="#F2EBDD" />
    <text x={220} y={64} textAnchor="middle" fontFamily={VT} fontSize={40} fill="#2B0F54">NIGHT DRIVE</text>
    <rect x={92} y={92} width={256} height={96} rx={10} fill="#1E1C24" stroke="#3A3842" strokeWidth={2} />
    <Reel x={150} r={44} a={spin} />
    <Reel x={290} r={34} a={spin * 1.3} />
    <rect x={120} y={214} width={200} height={40} rx={6} fill="#1B1A20" />
  </svg>
);

export const TapeBox: React.FC<SceneProps & {worldSec: number}> = ({t, dur, cx, webcam, fps, worldSec}) => {
  const s = (x: number) => x * fps;
  const slide = (f: number) => prog(f, s(0.05), s(1.2), EASE_OUT);
  const ang = (f: number) => -76 + 56 * slide(f);
  const bx = (f: number) => cx - 220 - (1 - slide(f)) * 480;
  const ej = (f: number) => prog(f, s(2.3), s(1.0), EASE);
  const tx = (f: number) => cx - 220 + ej(f) * (webcam ? 420 : 470);
  const ty = (f: number) => 560 - Math.sin(Math.PI * ej(f)) * 60;
  const spin = t * 9;
  const boxDx = bx(t) - bx(t - 1);
  const tapeDx = tx(t) - tx(t - 1);
  const tapeDy = ty(t) - ty(t - 1);
  return (
    <AbsoluteFill>
      <SynthWorld sec={worldSec} cx={cx} sun={mix(1, 0, prog(t, 0, s(0.6), EASE))} dim={mix(0, 0.55, prog(t, 0, s(0.6), EASE))} />
      <Ghost dx={tapeDx * 1.4} dy={tapeDy}>
        <div style={{position: 'absolute', left: tx(t) - 264, top: ty(t) - 162, transform: `rotate(${(-6 + 6 * ej(t)).toFixed(2)}deg)`, opacity: ej(t) > 0.02 ? 1 : 0, filter: 'drop-shadow(0 0 16px rgba(45,226,230,0.4)) drop-shadow(0 26px 30px rgba(0,0,0,0.6))'}}>
          <Cassette spin={spin} />
        </div>
      </Ghost>
      <Ghost dx={boxDx * 1.4} dy={0}>
        <div style={{position: 'absolute', left: bx(t) - 180, top: 240, width: 360, height: 640, perspective: 1600}}>
          <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${ang(t).toFixed(2)}deg)`}}>
            <div style={{position: 'absolute', inset: 0, transform: 'translateZ(45px)', boxShadow: '0 30px 60px rgba(0,0,0,0.55)'}}>
              <Cover />
            </div>
            <div style={{position: 'absolute', left: -45, top: 0, width: 90, height: 640, transform: 'rotateY(-90deg)', background: '#0B0A10', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{transform: 'rotate(-90deg)', whiteSpace: 'pre', fontFamily: RUSSO, fontSize: 40, color: C.osd, letterSpacing: '0.08em'}}>NIGHT DRIVE</div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 40, height: 10, background: C.magenta}} />
            </div>
          </div>
        </div>
      </Ghost>
      {t >= s(2.25) && t < dur - 1 ? <Osd x={120} y={96} text="EJECT" size={96} icon="eject" /> : null}
    </AbsoluteFill>
  );
};
```

## Wiring a video (the skeleton)
```tsx
const BEATS = [{id: 'open', sec: 3.5}, {id: 'neon', sec: 4.5}, {id: 'tape', sec: 5}, {id: 'surf', sec: 3.5}, {id: 'timeline', sec: 5}];
export const MyVideo: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const {cx} = getLayout(webcam);
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const beat = BEATS.find((b) => frame >= T.start(b.id) && frame < T.end(b.id)) ?? BEATS[0];
  const t = frame - T.start(beat.id);
  const clockOn = frame % 60 < 40; // the 12:00 blink; for a looping video, count from the last blue screen instead
  const p: SceneProps = {t, dur: T.dur(beat.id), cx, webcam, frame, fps: 50};
  // one gliding world: pass the seconds since the first synthwave beat, not since this beat
  const worldSec = (T.start(beat.id) - T.start('neon') + t) / 50;
  let scene: React.ReactNode =
    beat.id === 'open' ? <VcrScreen label="PLAY" icon="play" cx={cx} clockOn={clockOn} />
    : beat.id === 'neon' ? <NeonNights {...p} worldSec={worldSec} />
    : beat.id === 'tape' ? <TapeBox {...p} worldSec={worldSec} />
    : beat.id === 'surf' ? <MySurfScene {...p} />
    : <MyTimeline {...p} />;
  if (beat.id === 'surf' && t < 6) scene = <Snow frame={frame} />;          // channel change
  const warp = beat.id === 'timeline' && t < 6 ? 0.8 * (1 - t / 6) : 0;     // tracking glitch
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Tape frame={frame} warp={warp}>{scene}</Tape>
      <CrtGlass frame={frame} />
    </AbsoluteFill>
  );
};
```
A scene receives `SceneProps` (`t` = frames since its beat began, `dur`, `cx`, `webcam`, `frame`, `fps`), draws in
plain 1920x1080 coordinates around `cx`, keys everything to `t`, and gives every element an exit before `dur`.

## Recipes
- **VCR open:** the blue VCR screen with "PLAY" + play icon at (120, 96) 104 px, "SP" bottom-left, "CH 03"
  bottom-right, and the unset VCR clock blinking a big 260 px "12:00" at the centre (`clockOn`: 0.8 s on, 0.4 s off).
  Drive that blink from ONE counter that starts at the STOP screen of the rewind and runs through the loop seam into
  the opening, so the last frame and frame 0 agree. A `TrackingBand` rolls down over 1.9 s while the `TrackingMeter`
  (cx, y 720) steps its marker (`idx = 5 + round(3.4 * sin(sec * 2.6))`) from 0.3 s until the static. End with 9
  frames of `Snow`. The screen is never empty for more than a beat: the clock or the meter is always there.
- **Neon title:** `SynthWorld` + two `NeonText` words (176 / 156 px; magenta with core `#FFC2E0`, cyan with core
  `#D4FFFF`), the second igniting 0.55 s after the first. Webcam mode: sizes x 0.84.
- **Chrome logo:** `ChromeText` (280 px webcam / 330 px full) glides up from below with `Ghost` (dy x 1.4), glint from
  1.25 s over 0.9 s, `Star` at 2.05 s on the top-right of the last glyph, a VT323 neon sub-line with 0.32 em tracking.
  Exits up and out in 0.4 s.
- **VHS box:** the example scene: the box slides in turning (rotateY -76 -> -20 deg) while the world dims
  (dim 0 -> 0.55), then the cassette ejects with spinning reels, a cyan rim light and an "EJECT" OSD.
- **Channel surf:** 6 frames of `Snow`, then a channel for ~1.1 s each with a green `#7CFF6B` channel-number OSD:
  colour bars, a 90s weather map (green land, sun and cloud icons, big temperatures with a hard drop shadow, a gradient
  "LOCAL FORECAST" bar), a "NEW!" ad (rotating rays, a starburst, chunky outlined Russo One copy). Invent the product.
- **Retro computer:** a beige monitor (CSS gradients + inset shadows) over the dimmed world; VT323 grey `#C9CCD6` with
  a faint glow; `C:\> LOAD GAME.EXE` typed, `LOADING ...`, a 16-cell stepped bar over 0.8 s, `PixelArt` loading row by
  row over 1.4 s, `READY.` with a blinking underscore, a green power LED.
- **Cartridge:** a grey cartridge with ridges and a label drops into a slot (clip it at the slot line), a 3-frame
  click; the power LED lights, the world brightens (dim 0.62 -> 0.3, sun 0.2 -> 0.75), and `PRESS START` in Russo One
  with a yellow neon glow blinks at 1 Hz.
- **Neon timeline:** a Monoton title, a cyan line drawn left to right with a white head, EVENLY spaced stops; each
  year ignites (`NeonText`, spread 0.15) as the head passes and its VT323 label appears 6 frames later. True dates only.
- **Rewind ending (the loop):** play the earlier beats backwards, newest first, 0.35-0.6 s each
  (`t = round(dur * (1 - u)) - 1`), with `Tape warp` 0.55-0.9 and a "REW" OSD; then 10 frames of `Snow`, "STOP" for
  0.45 s, and "PLAY", identical to frame 0, so the video loops seamlessly.

## Workflow
1. Split the script into beats (one idea, 2-6 s each) and write `BEATS` with what is on screen.
2. Pick a recipe per beat; keep ONE title per beat, max 3 words. Decide which cuts are channel changes (static),
   which are tracking glitches, and which beats share the gliding world.
3. Build scenes; check every title at its widest against the frame and the webcam zone.
4. QA with stills: every second, both sides of every cut, the first and last 3 frames (`npx remotion still`).
5. Render only when the user approves.

## Talking-head mode (`webcam: true`)
Webcam card top-right (x 1520-1880, y 40-490). Centre content on x = 760 (`getLayout(true).cx`); nothing important in
x > 1470 && y < 530. OSD stays top-left. Use the smaller sizes given in the recipes.

## Rules
- [ ] Every frame goes through `Tape` + `CrtGlass`. Never draw fine scanlines with a CSS `repeating-linear-gradient`:
      Chrome aliases it into moire bands and a diagonal seam. Use the baked `scanlines()` image.
- [ ] Neon glow radius is fixed; animate lit/unlit and opacity, never the blur size.
- [ ] No flashing faster than 3 times a second: PRESS START blinks at 1 Hz, static bursts last 6-10 frames.
- [ ] Text >= 44 px (labels >= 32 px), readable for >= 1.3 s. Keep the distortion light enough to read.
- [ ] No real brand logos or names (consoles, tape makers, TV channels, products). Invent titles like NIGHT DRIVE,
      STAR RUNNER, TURBO GUM. "VHS" as a plain format word is fine.
- [ ] Dates and facts must be true; sample content is obviously invented or says SAMPLE.
- [ ] Deterministic: `random(seed)` only; textures are painted once and cached.
