---
name: paper-desk
description: >-
  Cozy top-down paper desk motion graphics for educational YouTube videos, built in Remotion. A real wooden desk seen
  from above, textured paper with fibre and tooth (dot grid, graph paper, ruled notepad, index cards), a fountain pen
  that handwrites your text letter by letter, a highlighter swipe, pencil-drawn charts, sticky notes that slap down, a
  red pencil that circles and annotates, paper clips, washi tape, a polaroid that develops, a checklist ticked in pen,
  and one camera gliding across a single continuous desk with a slow, calm push-in. Every pen, pencil and object is
  drawn in code with gradients, specular highlights and soft contact shadows, never clip-art. Use it for explainers, study tips, science, history, finance or
  self-improvement lessons, "paper / notebook / stationery / handwritten / desk / flat lay / study-with-me / bullet
  journal / cozy educational style" edits, or to turn a script into calm, premium visuals, with or without a
  talking-head webcam.
---

# Paper Desk

A calm study desk seen from straight above. Warm daylight from the top-left, a real oak tabletop, cream paper you
can almost feel (fibre, tooth, soft unevenness, a curled corner), and tools that feel touchable: a navy-and-gold
fountain pen, a yellow chisel highlighter, pencils. Nothing is printed on screen: everything is written, drawn, inked,
stuck or slapped down by a tool that comes in from an off-frame hand. The camera never cuts. It glides across one big
desk from sheet to sheet, and while it rests it keeps breathing: a slow push-in with a tiny vertical drift.

## The look
- **Surface:** a real top-down oak photo (see Desk photo) under a 14% warm brown wash so paper and ink pop; without
  a photo the kit paints oak planks (`#A6764A`). Paper `#FBF8F1` with a seeded surface: tooth on every pixel, 3 px
  grain, 40 px formation clouds, pulp flecks, rare specks and fibres, plus warm blots that differ per sheet, soft
  shading inside the edge, an optional curled corner or crease, and a three-part shadow (tight contact, mid, soft).
  Dot grid `#E2DACB` every 36 px, graph paper (120 px + 24 px blue grid), ruled notepad (blue lines every 48 px, red
  margin), index cards. Warm top-left light plus a soft vignette, and a 9% film grain tile.
- **Palette:** navy ink `#1D2B4F` (printed headings), pen blue `#2350D8` (handwriting), highlighter `#FFE45C`, red
  pencil `#D9453B`, graphite `#4E5157`, sticky notes `#FFE58A` / `#FFC2D1` / `#BDE7FF`. Shadows are warm brown
  `rgba(74,48,22,a)` and always fall down-right.
- **Type:** Fraunces with SOFT 100 (headings, quotes: soft bookish serif), Kalam 700 (handwriting), small
  letter-spaced Fraunces labels.
- **Tools:** fountain pen, chisel highlighter, graphite pencil, red pencil, all SVG with multi-stop metal and lacquer
  gradients and specular strips. Their shadow has two layers and shears as the tool tilts, so it meets the tip where
  it touches the paper. Between actions a tool hovers with a slow drift, then leaves the frame or is laid down.
- **Text reveals:** headings ink in letter by letter (colour soaks in under a fixed 3 px bloom, never an animated
  blur). Handwriting is revealed by a soft edge that the pen nib rides at constant speed, looping inside letters and
  hopping between words. Quotes ink in word by word. The highlighter band grows under its chisel (multiply).
- **Motion:** smootherstep camera glides start 0.7 s before a beat and land 1 s into it, with directional motion
  blur only at peak speed (max 6 px). Between glides the camera breathes (`cameraLife`): a linear push-in from 1 to
  1.035 and a 14 px vertical drift per shot (up, then down, alternating), scaled down for shots under 6 s so the pace
  stays the same. Both reset inside the next glide, where the fast move hides it. Paper glides in lifted and slaps
  down: scale 1.06 to 1, the shadow tightens, the rotation settles.
- **Signature devices:** sticky notes slapping down, a red pencil circling a word with an arrow to a margin note, a
  pencil chart with handwritten labels, a polaroid that develops under washi tape, a spiral notepad ticked in pen,
  an index-card quote signed by hand, and the written page pulled away for a seamless loop. Around the edges sit a
  coffee mug, a succulent, a tape roll, an eraser and clips.

## Setup
```bash
npx create-video@latest --blank        # a new Remotion project (TypeScript), or use your existing one
npm i @remotion/google-fonts @remotion/layout-utils @remotion/paths @remotion/noise
```
Put the kit files below in `src/kit/` and a desk photo at `public/paper-desk/desk-oak.jpg` (next section; without it
the painted oak is used, so the project still renders). The kit loads its fonts at module level (Fraunces normal and
italic, Kalam 400/700 from `@remotion/google-fonts`). Mount text only after `useFontsReady()` returns true, because `measure()`
and `planWrite()` cache their sizes and would keep the fallback font's widths. Register the video at 1920x1080, 50
fps.

## Desk photo
The desk is the biggest surface on screen, so make it a real photo: one seamless, top-down wood texture saved as
`public/paper-desk/desk-oak.jpg`.
- Generate it once with any image model, 16:9 at 4K: "Top-down flat photograph of a warm medium-tone oak wooden desk
  top filling the entire frame. Three wide boards running horizontally edge to edge with thin straight seams, natural
  straight and gently waving grain, fine open pores, soft cathedral figure, satin matte oil finish, subtle natural
  colour variation between boards. Even soft diffuse daylight, no shadows, no vignette, no reflections, no glare.
  Completely empty surface: no objects, no paper, no text, no logos, no people. Orthographic straight-down view,
  sharp realistic texture detail across the whole frame." Or use the colour map of a CC0 wood-plank texture (for
  example from ambientCG or Poly Haven).
- Make it tile (a short Python/PIL script does it): flatten any left-to-right lighting ramp, crossfade the last
  ~300 px of columns into the first ones, let a board seam fall on the bottom edge so the vertical repeat reads as a
  joint, and take about 12% saturation out. 3000-4000 px wide keeps repeats out of view.
- Use it with its size: `<Desk ... photo={staticFile('paper-desk/desk-oak.jpg')} tile={[3520, 2160]} />`. `tone`
  (default 0.14) is the brown wash on top: raise it if the paper does not pop.

## The kit
- `theme.ts`: palette `C`, shadow colour `sh()`, fonts `heading()` `hand()` `label()`, `css()`, `useFontsReady()`.
- `motion.ts`: `seg`, easings `E`, keyframe `track`, beat `timeline` (with the stretchable `act` clock),
  `cameraAt` (the glides), `cameraLife` (the slow push-in and drift), `speedBlur`.
- `textures.ts`: seeded canvas tiles, painted once: paper surface, painted oak (the fallback), grain, graphite tooth.
- `desk.tsx`: `Desk` (photo or painted oak, `tone`), `useImage`, `Sheet` (plain, dots, graph, ruled, card; `curl`,
  `crease`, `lift`), `CameraRig` (pan, zoom, drift, blur), `Light`, `Grain`, `KitDefs` (mount once), and the webcam
  `LayoutCtx`.
- `ink.tsx`: `rough` / `roughEllipse` / `tick` (hand-drawn paths), `Stroke` (draw-on, `pencil` for graphite),
  `tipAt`, `measure`, `baselineOf`, `planWrite` + `nibAt` + `Handwrite`, `InkIn`, `InkWords`, `Highlight`.
- `tools.tsx`: `Tool` (pen, highlighter, pencil, redpencil) and `pose()` keyframes.
- `stationery.tsx`: `slap()`, `StickyNote`, `PaperClip`, `WashiTape`.

#### `kit/theme.ts`
```ts
// Paper Desk theme: palette, fonts and the font-ready gate.
import {loadVariableFont} from '@remotion/google-fonts/Fraunces';
import {loadFont as loadKalam} from '@remotion/google-fonts/Kalam';
import {useEffect, useState, type CSSProperties} from 'react';
import {continueRender, delayRender} from 'remotion';

const fraunces = loadVariableFont('normal', {subsets: ['latin']}); // variable: wght + SOFT + WONK + opsz
const frauncesItalic = loadVariableFont('italic', {subsets: ['latin']});
const kalam = loadKalam('normal', {weights: ['400', '700'], subsets: ['latin']});

export const FRAUNCES = fraunces.fontFamily;
export const KALAM = kalam.fontFamily;

export const C = {
  paper: '#FBF8F1', dot: '#E2DACB', oak: '#A6764A',
  navy: '#1D2B4F', pen: '#2350D8', marker: '#FFE45C', pink: '#FF8FB1', red: '#D9453B', graphite: '#4E5157',
  noteYellow: '#FFE58A', notePink: '#FFC2D1', noteBlue: '#BDE7FF',
};
/** warm brown shadow (light from the top-left, shadows fall bottom-right) */
export const sh = (a: number) => `rgba(74,48,22,${Math.max(0, a).toFixed(4)})`;

export type FontStyle = {fontFamily: string; fontSize: number; fontWeight: number; fontStyle?: 'normal' | 'italic'; fontVariationSettings?: string; letterSpacing?: string};
/** Fraunces with SOFT 100: soft, warm, bookish headings */
export const heading = (size: number, weight = 700, italic = false): FontStyle => ({
  fontFamily: FRAUNCES, fontSize: size, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', fontVariationSettings: "'SOFT' 100, 'WONK' 0",
});
/** Kalam handwriting */
export const hand = (size: number, weight = 400): FontStyle => ({fontFamily: KALAM, fontSize: size, fontWeight: weight});
/** small printed labels */
export const label = (size: number): FontStyle => ({...heading(size, 500), letterSpacing: '0.14em'});
export const css = (f: FontStyle): CSSProperties => ({...f, lineHeight: 1, whiteSpace: 'pre'});

let isReady = false;
const ready = Promise.all([fraunces.waitUntilDone(), frauncesItalic.waitUntilDone(), kalam.waitUntilDone()]).then(() => void (isReady = true));
/** Mount text only once the fonts are in: a measurement taken earlier is cached with the fallback font. */
export const useFontsReady = () => {
  const [handle] = useState(() => (isReady ? null : delayRender('paper-desk fonts')));
  const [ok, setOk] = useState(isReady);
  useEffect(() => void (ok || ready.then(() => setOk(true))), [ok]);
  useEffect(() => void (ok && handle !== null && continueRender(handle)), [ok, handle]); // only after the text has been committed
  return ok;
};
```

#### `kit/motion.ts`
```ts
// Motion helpers: easing, keyframe tracks, beat timeline, the desk camera.
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export const E = {
  inOut: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  out: (x: number) => 1 - Math.pow(1 - x, 3), // paper sliding with friction
  in: (x: number) => x * x,
  smooth: (x: number) => x * x * x * (x * (6 * x - 15) + 10), // camera: zero speed + zero acceleration at both ends
};
// Keyframe track. Every numeric field is eased between neighbouring keys (times in seconds).
type Num = Record<string, number>;
export type Key<T extends Num> = T & {t: number; e?: (x: number) => number};
export const track = <T extends Num>(t: number, keys: Key<T>[]): T => {
  const i = keys.findIndex((k) => t <= k.t);
  const a = keys[Math.max(0, i < 0 ? keys.length - 1 : i - 1)], b = i <= 0 ? a : keys[i];
  const p = b === a ? 1 : (b.e ?? E.inOut)((t - a.t) / Math.max(1e-6, b.t - a.t));
  const o: Num = {};
  for (const n of Object.keys(b)) if (n !== 't' && n !== 'e') o[n] = lerp(a[n] as number, b[n] as number, p);
  return o as T;
};
// Beat timeline. Every time in a scene is measured from a beat start, so changing one beat's `sec` re-times the rest.
export type BeatLike = {id: string; sec: number};
export const timeline = (beats: BeatLike[], fps: number) => {
  const startSec = (id: string) => {
    const i = beats.findIndex((b) => b.id === id);
    if (i < 0) throw new Error(`unknown beat ${id}`);
    return beats.slice(0, i).reduce((s, b) => s + b.sec, 0);
  };
  const sec = (id: string) => beats.find((b) => b.id === id)!.sec;
  return {
    startSec, sec,
    /** seconds since the beat started (negative before it) */
    t: (frame: number, id: string) => frame / fps - startSec(id),
    /** action clock: the beat's actions need `need` s; a shorter beat plays them faster, a longer one just holds longer */
    act: (frame: number, id: string, need: number) => (frame / fps - startSec(id)) * Math.max(1, need / Math.max(0.5, sec(id) - 0.4)),
  };
};
// The desk camera: one target per beat; each glide starts `lead` s before a beat and lands `lag` s into it.
export type Pt = {x: number; y: number};
export const cameraAt = (tSec: number, beats: BeatLike[], targets: Record<string, Pt>, lead = 0.7, lag = 1.0): Pt => {
  let s = 0, pos = targets[beats[0].id];
  beats.forEach((b, i) => {
    if (i > 0 && tSec >= s - lead) {
      const a = targets[beats[i - 1].id], c = targets[b.id];
      const p = E.smooth(seg(tSec, s - lead, s + lag));
      pos = {x: lerp(a.x, c.x, p), y: lerp(a.y, c.y, p)};
    }
    s += b.sec;
  });
  return pos;
};
/**
 * Camera life: a slow push-in (zoom 1 -> 1 + push) and a small vertical drift (drift px in total) through every shot.
 * A shot is the rest at one station; both reset inside the big glides between stations, where the fast move hides
 * them. The shot that holds across the end of the video continues into the start, so the loop stays seamless.
 */
export const cameraLife = (tSec: number, beats: BeatLike[], targets: Record<string, Pt>, push = 0.035, drift = 14, full = 6, lead = 0.7, lag = 1.0) => {
  const total = beats.reduce((a, b) => a + b.sec, 0);
  const glides: [number, number][] = [];
  beats.reduce((s, b, i) => {
    const a = targets[beats[Math.max(0, i - 1)].id], c = targets[b.id];
    if (i > 0 && Math.hypot(c.x - a.x, c.y - a.y) > 400) glides.push([s - lead, s + lag]);
    return s + b.sec;
  }, 0);
  const n = glides.length;
  if (!n) {
    const u = 0.5 - 0.5 * Math.cos((2 * Math.PI * tSec) / total);
    return {zoom: 1 + push * u, dy: drift * (u - 0.5)};
  }
  // shot k ends where glide k starts; shot 0 starts at the end of the last glide, one loop earlier. A shot shorter than
  // `full` seconds gets a smaller push and drift, so the camera keeps one calm pace. Drift: up, down, up, ...
  const shot = (k: number, t: number) => {
    const from = k ? glides[k - 1][1] : glides[n - 1][1] - total, len = Math.max(1e-3, glides[k][0] - from);
    const u = clamp01((t - from) / len), amt = Math.min(1, len / full);
    return {zoom: 1 + push * amt * u, dy: (k % 2 ? 1 : -1) * drift * amt * (u - 0.5)};
  };
  const g = glides.findIndex(([g0, g1]) => tSec >= g0 && tSec <= g1);
  if (g >= 0) {
    const p = E.smooth((tSec - glides[g][0]) / (glides[g][1] - glides[g][0]));
    const a = shot(g, glides[g][0]), b = g + 1 < n ? shot(g + 1, glides[g][1]) : shot(0, glides[g][1] - total);
    return {zoom: lerp(a.zoom, b.zoom, p), dy: lerp(a.dy, b.dy, p)};
  }
  const k = glides.findIndex(([g0]) => tSec < g0);
  return k >= 0 ? shot(k, tSec) : shot(0, tSec - total);
};
/** Directional blur (px) for a move of v px/frame: none when slow, capped at `max` at peak speed. */
export const speedBlur = (vx: number, vy: number, from = 12, k = 0.2, max = 6) => {
  const v = Math.hypot(vx, vy);
  const b = Math.min(max, Math.max(0, (v - from) * k));
  return b < 0.25 ? {x: 0, y: 0, on: false} : {x: (b * Math.abs(vx)) / v, y: (b * Math.abs(vy)) / v, on: true};
};
```

#### `kit/textures.ts`
```ts
// Textures painted ONCE on a canvas with a seeded generator, cached per tab, used as CSS / SVG images.
// Every tile wraps seamlessly, so it can repeat forever.
type G = CanvasRenderingContext2D;
const rng = (seed: number) => () => {
  let t = Math.imul((seed = (seed + 0x6d2b79f5) | 0) ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const cache: Record<string, string> = {};
const paint = (key: string, w: number, h: number, seed: number, draw: (g: G, r: () => number) => void) => {
  if (cache[key] || typeof document === 'undefined') return cache[key] ?? '';
  const cv = Object.assign(document.createElement('canvas'), {width: w, height: h});
  draw(cv.getContext('2d')!, rng(seed));
  return (cache[key] = cv.toDataURL('image/png'));
};
/** Fill every pixel: px(data, index) writes RGBA. */
const pixels = (g: G, w: number, h: number, px: (d: Uint8ClampedArray, i: number) => void) => {
  const im = g.getImageData(0, 0, w, h);
  for (let i = 0; i < im.data.length; i += 4) px(im.data, i);
  g.putImageData(im, 0, 0);
};
/** Periodic value noise in [-1, 1]: a random value every `cell` px, smoothly blended, wrapping at `size`. */
const valueNoise = (r: () => number, size: number, cell: number) => {
  const n = size / cell, v = Array.from({length: n * n}, () => r() * 2 - 1), at = (i: number, j: number) => v[((j + n) % n) * n + ((i + n) % n)];
  const s = (u: number) => u * u * (3 - 2 * u);
  return (x: number, y: number) => {
    const fx = x / cell, fy = y / cell, i = Math.floor(fx), j = Math.floor(fy), u = s(fx - i), w = s(fy - j);
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - w) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * w;
  };
};
const wrap = (S: number, f: (dx: number, dy: number) => void) => [-S, 0, S].forEach((dx) => [-S, 0, S].forEach((dy) => f(dx, dy)));
/**
 * Paper surface, transparent, for any paper colour. Signed per-pixel "relief": tooth (every pixel), grain (3 px) and
 * formation clouds (40 px) push each pixel a touch lighter or warmer-darker; then pulp flecks, rare specks and fibres.
 */
export const paperTile = () =>
  paint('paper', 640, 640, 11, (g, r) => {
    const S = 640, grain = valueNoise(r, S, 3), cloud = valueNoise(r, S, 40);
    pixels(g, S, S, (d, i) => {
      const x = (i / 4) % S, y = Math.floor(i / 4 / S), s = Math.max(-1, Math.min(1, (r() - 0.5) * 0.9 + grain(x, y) * 0.6 + cloud(x, y) * 0.45));
      [d[i], d[i + 1], d[i + 2], d[i + 3]] = s > 0 ? [255, 255, 255, s * 34] : [112, 86, 58, -s * 30];
    });
    for (let k = 0; k < 2600; k++) {
      const x = r() * S, y = r() * S, s = 0.6 + r() * 1.5, light = r() < 0.55, speck = r() < 0.012;
      g.fillStyle = speck ? `rgba(92,70,48,${0.2 + r() * 0.2})` : light ? `rgba(255,255,255,${0.1 + r() * 0.16})` : `rgba(132,100,66,${0.05 + r() * 0.07})`;
      wrap(S, (dx, dy) => (g.beginPath(), g.arc(x + dx, y + dy, speck ? 0.7 + r() * 0.5 : s, 0, 6.283), g.fill()));
    }
    for (let k = 0; k < 1100; k++) {
      const x = r() * S, y = r() * S, a = r() * Math.PI, light = r() < 0.55, l = light ? 6 + r() * 30 : 5 + r() * 20, bend = (r() - 0.5) * 8;
      g.strokeStyle = light ? `rgba(255,255,255,${0.14 + r() * 0.18})` : `rgba(136,106,72,${0.04 + r() * 0.05})`;
      g.lineWidth = 0.45 + r() * 0.85;
      const [cx, cy] = [Math.cos(a), Math.sin(a)];
      wrap(S, (dx, dy) => (g.beginPath(), g.moveTo(x + dx, y + dy), g.quadraticCurveTo(x + dx + cx * l * 0.5 - cy * bend, y + dy + cy * l * 0.5 + cx * bend, x + dx + cx * l, y + dy + cy * l), g.stroke()));
    }
  });
/** Painted oak tabletop (the fallback when no desk photo is given): 4 planks, waving grain, seams, butt joints. */
export const woodTile = () =>
  paint('wood', 1600, 1040, 23, (g, r) => {
    const W = 1600, P = 260, fill = (c: string | CanvasGradient, x: number, y: number, w: number, h: number) => ((g.fillStyle = c), g.fillRect(x, y, w, h));
    [[178, 128, 82], [168, 118, 74], [174, 124, 79], [162, 112, 68]].forEach(([cr, cg, cb], p) => {
      const y0 = p * P, grd = g.createLinearGradient(0, y0, 0, y0 + P);
      grd.addColorStop(0, `rgb(${cr + 5},${cg + 5},${cb + 4})`);
      grd.addColorStop(1, `rgb(${cr - 6},${cg - 6},${cb - 5})`);
      fill(grd, 0, y0, W, P);
      g.save();
      g.beginPath();
      g.rect(0, y0, W, P);
      g.clip(); // keep each plank's grain inside the plank
      for (let k = 0; k < 170; k++) {
        const yy = y0 - 20 + r() * (P + 40), a1 = 1 + r() * (r() < 0.15 ? 16 : 5), f1 = 1 + Math.floor(r() * 2), ph1 = r() * 6.283;
        const a2 = r() * 1.6, f2 = 3 + Math.floor(r() * 6), ph2 = r() * 6.283, dark = r() < 0.75;
        g.strokeStyle = dark ? `rgba(120,80,42,${0.04 + r() * 0.12})` : `rgba(255,238,210,${0.06 + r() * 0.12})`;
        g.lineWidth = 0.5 + r() * (dark ? 2.4 : 1.6);
        g.beginPath();
        for (let x = -10; x <= W + 10; x += 10) g.lineTo(x, yy + a1 * Math.sin((6.283 * f1 * x) / W + ph1) + a2 * Math.sin((6.283 * f2 * x) / W + ph2));
        g.stroke();
      }
      g.restore();
      fill('rgba(96,62,32,0.34)', 0, y0, W, 2); // plank seam (dark line + lit edge) and one butt joint per plank
      fill('rgba(255,240,214,0.24)', 0, y0 + 2, W, 1);
      fill('rgba(96,62,32,0.22)', Math.round(150 + r() * 1300), y0, 2, P);
    });
    pixels(g, W, 1040, (d, i) => { // speckle: every pixel a touch lighter or darker
      const v = r() - 0.5, k = (v > 0 ? v * 14 : -v * 16) / 255, c = v > 0 ? [255, 255, 255] : [110, 72, 38];
      for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * (1 - k) + c[j] * k;
    });
  });
/** Film grain tile: mid-grey noise for an overlay blend. */
export const grainTile = () =>
  paint('grain', 256, 256, 5, (g, r) => pixels(g, 256, 256, (d, i) => {
    d[i] = d[i + 1] = d[i + 2] = 128 + (r() - 0.5) * 96;
    d[i + 3] = 255;
  }));
/** Paper tooth for graphite: mostly white with dark pits (used as an SVG mask, so pencil lines go grainy). */
export const toothTile = () =>
  paint('tooth', 128, 128, 7, (g, r) => pixels(g, 128, 128, (d, i) => {
    const v = r();
    [d[i], d[i + 1], d[i + 2], d[i + 3]] = [255, 255, 255, v < 0.22 ? 70 + v * 300 : 205 + v * 50];
  }));
```

#### `kit/desk.tsx`
```tsx
// The desk world: layout, oak desk, paper sheets, the camera rig, light, grain and the shared SVG defs.
import React, {createContext, useContext, useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, random} from 'remotion';
import {speedBlur, type Pt} from './motion';
import {grainTile, paperTile, toothTile, woodTile} from './textures';
import {C, sh} from './theme';

// Layout: with a webcam in the top-right corner, centre everything on x = 760 instead of 960.
export type Layout = {cx: number; webcam: boolean};
export const layoutFor = (webcam: boolean): Layout => ({cx: webcam ? 760 : 960, webcam});
export const LayoutCtx = createContext<Layout>(layoutFor(true));
export const useLayout = () => useContext(LayoutCtx);
/** Holds the render until an image is downloaded AND decoded, so a CSS background never paints empty. False if it fails. */
export const useImage = (src?: string) => {
  const [handle] = useState(() => (src ? delayRender(`image ${src}`) : null));
  const [state, setState] = useState<'wait' | 'ok' | 'fail'>(src ? 'wait' : 'fail');
  useEffect(() => void (src && Object.assign(new Image(), {src}).decode().then(() => setState('ok'), () => setState('fail'))), [src]);
  useEffect(() => void (state !== 'wait' && handle !== null && continueRender(handle)), [state, handle]); // after React committed the state
  return state === 'ok';
};
/**
 * The tabletop (world space); make it larger than every camera view. `photo` = a seamless top-down wood photo
 * (e.g. staticFile('paper-desk/desk-oak.jpg')) tiled at `tile` px; without it (or if it fails) the painted oak is used.
 */
export const Desk: React.FC<{x: number; y: number; w: number; h: number; photo?: string; tile?: [number, number]; tone?: number}> = ({x, y, w, h, photo, tile = [3520, 2160], tone = 0.14}) => {
  const ok = useImage(photo), [img, size] = ok ? [`url(${photo})`, `${tile[0]}px ${tile[1]}px`] : [`url(${woodTile()})`, '1600px 1040px'];
  const shade = `linear-gradient(rgba(58,32,14,${tone}), rgba(58,32,14,${tone}))`; // deepens the wood so paper and ink pop
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h, backgroundColor: C.oak, backgroundImage: `${shade}, ${img}`, backgroundSize: `100% 100%, ${size}`}} />;
};

export type SheetKind = 'plain' | 'dots' | 'graph' | 'ruled' | 'card';
const PATTERN: Record<SheetKind, [string, string, string, string][]> = {
  // [image, size, position, repeat]
  plain: [],
  dots: [[`radial-gradient(circle, ${C.dot} 1.05px, rgba(226,218,203,0) 1.85px)`, '36px 36px', '0 0', 'repeat']],
  graph: [
    ['linear-gradient(to right, rgba(84,140,190,0.42) 1.5px, transparent 1.5px)', '120px 120px', '-1px 0', 'repeat'],
    ['linear-gradient(to bottom, rgba(84,140,190,0.42) 1.5px, transparent 1.5px)', '120px 120px', '0 -1px', 'repeat'],
    ['linear-gradient(to right, rgba(110,160,205,0.22) 1px, transparent 1px)', '24px 24px', '0 0', 'repeat'],
    ['linear-gradient(to bottom, rgba(110,160,205,0.22) 1px, transparent 1px)', '24px 24px', '0 0', 'repeat'],
  ],
  ruled: [
    ['linear-gradient(to right, transparent 118px, rgba(222,110,110,0.55) 118px, rgba(222,110,110,0.55) 120px, transparent 120px)', '100% 100%', '0 0', 'no-repeat'],
    ['repeating-linear-gradient(to bottom, transparent 0px, transparent 45px, rgba(110,150,215,0.42) 45px, rgba(110,150,215,0.42) 47px, transparent 47px, transparent 48px)', '100% calc(100% - 150px)', '0 150px', 'no-repeat'],
  ],
  card: [
    ['linear-gradient(to bottom, transparent 110px, rgba(222,98,98,0.6) 110px, rgba(222,98,98,0.6) 112px, transparent 112px)', '100% 100%', '0 0', 'no-repeat'],
    ['repeating-linear-gradient(to bottom, transparent 0px, transparent 51px, rgba(110,150,215,0.38) 51px, rgba(110,150,215,0.38) 53px, transparent 53px, transparent 54px)', '100% calc(100% - 112px)', '0 112px', 'no-repeat'],
  ],
};

export type Corner = 'tl' | 'tr' | 'bl' | 'br';
const CORNER: Record<Corner, [string, number]> = {tl: ['0% 0%', 135], tr: ['100% 0%', 225], bl: ['0% 100%', 45], br: ['100% 100%', 315]};
/** Per-sheet surface (seeded by the sheet's place, so no two sheets match): warm unevenness, an optional curl or crease. */
const surface = (seed: string, curl?: Corner, crease?: number): [string, string, string, string][] => {
  const r = (k: string) => random(`${seed}-${k}`);
  const blot = (i: number) => {
    const c = i === 2 ? '255,255,255' : '170,126,76', a = i === 2 ? 0.22 : 0.05 + 0.05 * r(`a${i}`);
    return `radial-gradient(ellipse ${45 + 35 * r(`w${i}`)}% ${35 + 30 * r(`h${i}`)}% at ${100 * r(`x${i}`)}% ${100 * r(`y${i}`)}%, rgba(${c},${a.toFixed(3)}), rgba(${c},0))`;
  };
  const out: [string, string, string, string][] = [0, 1, 2].map((i) => [blot(i), '100% 100%', '0 0', 'no-repeat']);
  if (curl) {
    const [at, deg] = CORNER[curl]; // the lifted corner catches light; a soft shadow line marks where it bends
    out.unshift([`radial-gradient(circle at ${at}, rgba(255,255,255,0.4), rgba(255,255,255,0) 150px)`, '100% 100%', '0 0', 'no-repeat'],
      [`linear-gradient(${deg}deg, rgba(120,86,48,0) 80px, rgba(120,86,48,0.075) 104px, rgba(120,86,48,0) 150px)`, '100% 100%', '0 0', 'no-repeat']);
  }
  if (crease !== undefined) out.unshift([`linear-gradient(${crease}deg, rgba(0,0,0,0) calc(50% - 2px), rgba(255,255,255,0.6) 50%, rgba(120,90,50,0.1) calc(50% + 2px), rgba(0,0,0,0) calc(50% + 8px))`, '100% 100%', '0 0', 'no-repeat']);
  return out;
};
/** A sheet of paper lying on the desk. (x, y) = centre; children are placed relative to that centre. */
export const Sheet: React.FC<{
  x: number; y: number; w: number; h: number; rot?: number; kind?: SheetKind; color?: string; curl?: Corner; crease?: number;
  dx?: number; dy?: number; lift?: number; style?: React.CSSProperties; children?: React.ReactNode;
}> = ({x, y, w, h, rot = 0, kind = 'plain', color = C.paper, curl, crease, dx = 0, dy = 0, lift = 0, style, children}) => {
  const layers = [...surface(`${x}|${y}|${w}`, curl, crease), [`url(${paperTile()})`, '640px 640px', '0 0', 'repeat'], ...PATTERN[kind]];
  const bg = (i: number) => layers.map((l) => l[i]).join(',');
  return (
    <div
      style={{
        position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`,
        backgroundColor: color, backgroundImage: bg(0), backgroundSize: bg(1), backgroundPosition: bg(2), backgroundRepeat: bg(3),
        // edge shading inside (lit top-left edge, darker rim), then contact, mid and soft shadows on the desk
        boxShadow: `inset 0 0 36px rgba(130,96,56,0.11), inset 1px 1px 0 rgba(255,255,255,0.6), inset -1px -1px 0 rgba(120,90,50,0.12), 0 0 0 0.5px ${sh(0.16)}, 0 1px 2px ${sh(0.36 - 0.2 * lift)}, ${2 + 10 * lift}px ${3 + 14 * lift}px ${7 + 8 * lift}px ${sh(0.18 + 0.04 * lift)}, ${10 + 18 * lift}px ${16 + 22 * lift}px 34px ${sh(0.2)}`,
        ...style,
      }}
    >
      <div style={{position: 'absolute', left: w / 2, top: h / 2}}>{children}</div>
    </div>
  );
};
/**
 * The camera: moves the world, adds the slow push-in of cameraLife(), and blurs along big moves at peak speed (max 6 px).
 * `tools` are drawn above the paper, in the same world coordinates, and blur with it.
 */
export const CameraRig: React.FC<{cam: Pt; vel: Pt; zoom?: number; dy?: number; children: React.ReactNode; tools?: React.ReactNode}> = ({cam, vel, zoom = 1, dy = 0, children, tools}) => {
  const {cx} = useLayout();
  // The camera point lands on (cx, 540 + dy) and the world scales about it (zoom from cameraLife).
  const tx = cx + 80 - zoom * cam.x, ty = 540 + 80 + dy - zoom * cam.y, b = speedBlur(vel.x, vel.y);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="pd-camblur" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation={`${b.x.toFixed(2)} ${b.y.toFixed(2)}`} /></filter>
      </svg>
      {/* oversized by 80 px so the blur's soft edge stays outside the frame */}
      <div style={{position: 'absolute', left: -80, top: -80, width: 2080, height: 1240, filter: b.on ? 'url(#pd-camblur)' : 'none'}}>
        {/* perspective + a 0.002 deg tilt (invisible: < 0.01 px) make Chrome draw text as true outlines. With a flat 2D
            matrix it snaps every glyph to whole pixels, so during the slow push text would tick 1 px at a time against
            the paper. Measured: steps of 0.99 px every ~10 frames before, a smooth 0.03-0.07 px a frame after. */}
        <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `perspective(20000px) translate(${tx}px, ${ty}px) scale(${zoom}) rotateX(0.002deg)`}}>
          {children}
          {tools}
        </div>
      </div>
    </AbsoluteFill>
  );
};
/** Soft daylight from the top-left and a gentle warm falloff to the corners (screen space). */
export const Light: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(85% 75% at 8% 0%, rgba(255,248,230,0.22) 0%, rgba(255,248,230,0) 70%), radial-gradient(130% 110% at 45% 40%, rgba(0,0,0,0) 55%, rgba(66,40,16,0.2) 100%)'}} />
);
/** Film grain: one tile painted once, moved to a seeded offset every 2 frames. */
export const Grain: React.FC<{frame: number; opacity?: number}> = ({frame, opacity = 0.09}) => {
  const f = Math.floor(frame / 2), o = (k: string) => -Math.floor(random(`pd-g${k}-${f}`) * 256);
  return (
    <AbsoluteFill style={{overflow: 'hidden', pointerEvents: 'none', mixBlendMode: 'overlay', opacity}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 2176, height: 1336, backgroundImage: `url(${grainTile()})`, transform: `translate(${o('x')}px, ${o('y')}px)`}} />
    </AbsoluteFill>
  );
};

const vg = (id: string, stops: [number, string][], diag = false) => (
  <linearGradient id={id} x1="0" y1="0" x2={diag ? 1 : 0} y2="1">{stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}</linearGradient>
);
/** Gradients, blurs and the graphite-tooth mask used by the tools and stationery. Mount ONCE. */
export const KitDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}} aria-hidden>
    <defs>
      {vg('pd-navy', [[0, '#0A1230'], [0.14, '#1B2B5E'], [0.29, '#4C67AC'], [0.4, '#2B4182'], [0.66, '#17255A'], [0.86, '#0E1738'], [0.94, '#26386F'], [1, '#0A1128']])}
      {vg('pd-gold', [[0, '#7E5A1C'], [0.18, '#D9AE55'], [0.33, '#FFF0C0'], [0.46, '#E3B65C'], [0.72, '#A57A2C'], [0.9, '#CFA65A'], [1, '#6E4C14']])}
      {vg('pd-black', [[0, '#000'], [0.2, '#2C2C30'], [0.33, '#80808A'], [0.45, '#1E1E22'], [0.85, '#060607'], [0.94, '#2A2A2E'], [1, '#000']])}
      {vg('pd-yellow', [[0, '#B98F00'], [0.14, '#F0C81C'], [0.3, '#FFF4AE'], [0.42, '#FFE33F'], [0.72, '#F1C710'], [0.9, '#E0B40A'], [1, '#A88200']])}
      {vg('pd-yellowcap', [[0, '#A98200'], [0.15, '#E9BD0E'], [0.3, '#FFEE8E'], [0.45, '#F7D21E'], [0.8, '#DDB000'], [1, '#9C7800']])}
      {vg('pd-collar', [[0, 'rgba(196,186,148,0.95)'], [0.3, 'rgba(255,252,236,0.97)'], [0.62, 'rgba(232,222,184,0.95)'], [1, 'rgba(168,158,120,0.95)']])}
      {vg('pd-wood', [[0, '#B88E5E'], [0.3, '#F2D7B0'], [0.55, '#E0BC8C'], [1, '#A97F50']])}
      {vg('pd-metal', [[0, '#6F7378'], [0.25, '#E9ECEF'], [0.4, '#B4B9BF'], [0.7, '#8C9197'], [0.88, '#D0D4D8'], [1, '#5E6267']])}
      {vg('pd-eraser', [[0, '#B85A5E'], [0.3, '#F3A6A4'], [0.6, '#E38485'], [1, '#A84E52']])}
      {vg('pd-clipmetal', [[0, '#8E979F'], [0.3, '#F4F7FA'], [0.5, '#9AA3AC'], [0.75, '#E6EAEE'], [1, '#7D8690']], true)}
      {vg('pd-sheen', [[0, 'rgba(255,255,255,0.32)'], [0.45, 'rgba(255,255,255,0.04)'], [1, 'rgba(255,255,255,0.18)']], true)}
      <filter id="pd-b1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2" /></filter>
      <filter id="pd-b3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" /></filter>
      <filter id="pd-b6" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6" /></filter>
      <filter id="pd-b14" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14" /></filter>
      <pattern id="pd-tooth-pat" width="128" height="128" patternUnits="userSpaceOnUse"><image href={toothTile()} width="128" height="128" /></pattern>
      <mask id="pd-tooth" maskUnits="userSpaceOnUse" x="-6000" y="-6000" width="12000" height="12000"><rect x="-6000" y="-6000" width="12000" height="12000" fill="url(#pd-tooth-pat)" /></mask>
    </defs>
  </svg>
);
```

#### `kit/ink.tsx`
```tsx
// Ink: hand-drawn paths, draw-on strokes, handwriting that follows a pen nib, headings that ink in, highlighter swipes.
import {measureText} from '@remotion/layout-utils';
import {noise2D} from '@remotion/noise';
import {evolvePath, getLength, getPointAtLength} from '@remotion/paths';
import React from 'react';
import {clamp01, E} from './motion';
import {css, type FontStyle} from './theme';

type P = [number, number];
const n2 = (v: number) => Math.round(v * 100) / 100;
/** Catmull-Rom through the points -> one smooth cubic path. */
export const smooth = (pts: P[]) => {
  let d = `M${n2(pts[0][0])},${n2(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    d += ` C${n2(p1[0] + (p2[0] - p0[0]) / 6)},${n2(p1[1] + (p2[1] - p0[1]) / 6)} ${n2(p2[0] - (p3[0] - p1[0]) / 6)},${n2(p2[1] - (p3[1] - p1[1]) / 6)} ${n2(p2[0])},${n2(p2[1])}`;
  }
  return d;
};
/** A hand-drawn line through the points: resampled at FIXED steps, every sample nudged by seeded smooth noise. */
export const rough = (pts: P[], seed: string, amp = 2.2, step = 16) => {
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  out.push(pts[pts.length - 1]);
  return smooth(out.map(([x, y], i) => [x + amp * noise2D(seed, i * 0.31, 0.5), y + amp * noise2D(seed, 0.5, i * 0.31)]));
};
/** A hand-drawn loop (a circle around something): a bit more than one turn, slightly spiralling, never closing exactly. */
export const roughEllipse = (cx: number, cy: number, rx: number, ry: number, seed: string, turns = 1.1, start = -2.3) => {
  const n = Math.round(56 * turns);
  return smooth(Array.from({length: n + 1}, (_, i): P => {
    const a = start + (i / n) * turns * Math.PI * 2, w = 1 + 0.035 * noise2D(seed, i * 0.16, 2) + 0.06 * (i / n);
    return [cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w];
  }));
};
/** A tick: a short stroke down, then a long one up. */
export const tick = (x: number, y: number, s: number, seed: string) => rough([[x, y], [x + 0.32 * s, y + 0.36 * s], [x + s, y - 0.55 * s]], seed, 1.2, 8);

const lengths = new Map<string, number>();
const lengthOf = (d: string) => lengths.get(d) ?? lengths.set(d, getLength(d)).get(d)!;
/** Where the drawing tool's tip is when `p` of the path has been drawn. */
export const tipAt = (d: string, p: number): {x: number; y: number} => getPointAtLength(d, lengthOf(d) * clamp01(p)) ?? {x: 0, y: 0};
/** A stroke that draws on along its path. `pencil` = grainy graphite, otherwise wet ink. */
export const Stroke: React.FC<{d: string; p: number; color: string; width: number; pencil?: boolean; opacity?: number}> = ({d, p, color, width, pencil, opacity = 1}) => {
  const ev = evolvePath(p <= 0 ? 0 : Math.min(1, p), d);
  return (
    <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={p <= 0 ? 0 : opacity}
      strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} mask={pencil ? 'url(#pd-tooth)' : undefined} />
  );
};
// ---------- text ----------
export const measure = (text: string, f: FontStyle) =>
  measureText({text, fontFamily: f.fontFamily, fontSize: f.fontSize, fontWeight: f.fontWeight, letterSpacing: f.letterSpacing,
    additionalStyles: {fontStyle: f.fontStyle ?? 'normal', fontVariationSettings: f.fontVariationSettings ?? 'normal'}});

const bases = new Map<string, number>();
/** Distance from the top of a line-height:1 box to the baseline (measured in the DOM, cached). */
export const baselineOf = (f: FontStyle) => {
  const key = JSON.stringify(f);
  if (!bases.has(key)) {
    const d = Object.assign(document.createElement('div'), {textContent: 'Hg'}), m = document.createElement('span');
    Object.assign(d.style, {position: 'absolute', top: '-10000px', lineHeight: '1', whiteSpace: 'pre', fontFamily: f.fontFamily, fontSize: `${f.fontSize}px`,
      fontWeight: String(f.fontWeight), fontStyle: f.fontStyle ?? 'normal', fontVariationSettings: f.fontVariationSettings ?? 'normal'});
    Object.assign(m.style, {display: 'inline-block', width: '1px', height: '0px', verticalAlign: 'baseline'});
    document.body.appendChild(d).appendChild(m);
    bases.set(key, m.getBoundingClientRect().bottom - d.getBoundingClientRect().top);
    d.remove();
  }
  return bases.get(key)!;
};

export type WritePlan = {text: string; font: FontStyle; widths: number[]; total: number; base: number};
/** Measure every prefix of the line once, so the pen can ride the letters. */
export const planWrite = (text: string, font: FontStyle): WritePlan => {
  const widths = [0];
  for (let i = 1; i <= text.length; i++) widths.push(measure(text.slice(0, i), font).width);
  return {text, font, widths, total: widths[text.length], base: baselineOf(font)};
};
/** At progress p: the ink edge (px from the left) and the nib, relative to the line's left baseline point. */
export const nibAt = (w: WritePlan, p: number) => {
  const x = w.total * clamp01(p), s = w.font.fontSize; // constant speed along the line
  let i = 0;
  while (i < w.text.length - 1 && w.widths[i + 1] <= x) i++;
  const u = (x - w.widths[i]) / Math.max(1, w.widths[i + 1] - w.widths[i]), space = w.text[i] === ' ';
  // small loops inside each letter, a bob through the x-height, a hop between words
  return {reveal: x, x: x + 0.045 * s * Math.sin(u * Math.PI * 2), y: -s * (space ? 0.4 : 0.16 + 0.22 * (0.5 - 0.5 * Math.cos(u * Math.PI * 2))), lift: space ? 0.22 : 0};
};
/** Handwriting revealed left to right by a soft ink edge. Place the pen with nibAt() so the nib rides that edge. */
export const Handwrite: React.FC<{plan: WritePlan; x: number; y: number; p: number; color: string; rot?: number}> = ({plan, x, y, p, color, rot = 0}) => {
  const pad = Math.round(plan.font.fontSize * 0.6), soft = Math.round(plan.font.fontSize * 0.2);
  const r = p <= 0 ? -soft - 4 : p >= 1 ? 99999 : pad + plan.total * p;
  const mask = `linear-gradient(to right, #000 ${r - soft}px, transparent ${r + 2}px)`;
  return (
    <div style={{position: 'absolute', left: x - pad, top: y - plan.base - pad, padding: pad, color, ...css(plan.font), transform: rot ? `rotate(${rot}deg)` : undefined, transformOrigin: `${pad}px ${pad + plan.base}px`,
      WebkitMaskImage: mask, maskImage: mask, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskSize: '100% 100%', maskSize: '100% 100%'}}>
      {plan.text}
    </div>
  );
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',');
/** One glyph group inking in: a soft 3 px copy blooms first, the sharp letter soaks in over it. Fixed blur radius. */
const inkStyle = (color: string, p: number): React.CSSProperties => {
  const a = E.inOut(clamp01(p)), soft = 0.8 * Math.min(1, clamp01(p) * 3) * (1 - a), c = rgb(color);
  return {color: `rgba(${c},${a.toFixed(4)})`, textShadow: `0 0 3px rgba(${c},${soft.toFixed(4)}), 0 0 1px rgba(${c},${(soft * 0.6).toFixed(4)})`};
};
type InkProps = {text: string; font: FontStyle; color: string; t: number; dur?: number; stagger?: number};
const ink = (parts: string[], {font, color, t}: InkProps, dur: number, stagger: number) => (
  <span style={css(font)}>{parts.map((ch, i) => <span key={i} style={inkStyle(color, (t - i * stagger) / dur)}>{ch}</span>)}</span>
);
/** Heading that inks in letter by letter (t in seconds since the reveal started). */
export const InkIn: React.FC<InkProps> = ({dur = 0.42, stagger = 0.05, ...o}) => ink([...o.text], o, dur, stagger);
/** Same ink, word by word (quotes); each word keeps its trailing space. */
export const InkWords: React.FC<InkProps> = ({dur = 0.55, stagger = 0.16, ...o}) => ink(o.text.split(/(?<= )/), o, dur, stagger);
/** Highlighter swipe: rough-edged band, multiply, grows left to right (p already eased in-out), darker where the marker paused. */
export const Highlight: React.FC<{id: string; x: number; y: number; w: number; h: number; p: number; color?: string; rot?: number}> = ({id, x, y, w, h, p, color = '#FFE45C', rot = -1.5}) => {
  const edge = (y: number, z: number) => Array.from({length: 13}, (_, i): P => [(i / 12) * w, y + 1.6 * noise2D(id, i * 0.7, z)]);
  const top = edge(-h / 2, 1), bot = edge(h / 2, 9), lean = h * 0.18; // chisel tip: slanted ends
  const d = `M${-lean},${-h / 2} ${top.map(([a, b]) => `L${n2(a)},${n2(b)}`).join(' ')} L${w + lean},${-h / 2 + 2} L${w - lean},${h / 2} ${[...bot].reverse().map(([a, b]) => `L${n2(a)},${n2(b)}`).join(' ')} L${-lean * 2},${h / 2 - 1} Z`;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: x, top: y, overflow: 'visible', mixBlendMode: 'multiply'}}>
      <defs>
        <clipPath id={`${id}-c`}><rect x={-h} y={-h} width={(w + 2 * h) * clamp01(p)} height={2 * h} /></clipPath>
        <clipPath id={`${id}-b`}><path d={d} /></clipPath>
      </defs>
      <g transform={`rotate(${rot})`} clipPath={`url(#${id}-c)`} opacity={p <= 0 ? 0 : 1}>
        <path d={d} fill={color} opacity={0.82} />
        <g clipPath={`url(#${id}-b)`}>
          <rect x={-h} y={-h} width={h * 0.9} height={2 * h} fill={color} opacity={0.4} />
          <rect x={w - h * 0.4} y={-h} width={h * 1.4} height={2 * h} fill={color} opacity={0.4} />
          <path d={`M${-h},${-h * 0.18} L${w + h},${-h * 0.15}`} stroke="#fff" strokeOpacity={0.22} strokeWidth={2} />
          <path d={`M${-h},${h * 0.22} L${w + h},${h * 0.2}`} stroke="#fff" strokeOpacity={0.15} strokeWidth={1.5} />
        </g>
      </g>
    </svg>
  );
};
```

#### `kit/tools.tsx`
```tsx
// Writing tools drawn in code: fountain pen, highlighter, graphite pencil, red pencil.
// Each is drawn lying along +x with its tip at (0, 0). Needs <KitDefs/> mounted once.
import React from 'react';
import {track, type Key} from './motion';

export type ToolKind = 'pen' | 'highlighter' | 'pencil' | 'redpencil';
/** x, y = tip position; rot = direction from tip to back (deg); lift 0 = touching, 1 = carried; tilt 0 = lying flat, 1 = held to write */
export type ToolPose = {x: number; y: number; rot: number; lift: number; tilt: number};
/** Keyframed tool motion: every field eases between keys (add e: E.out etc. to a key for its segment). */
export const pose = (t: number, keys: Key<ToolPose>[]) => track<ToolPose>(t, keys);

const hl = (x: number, y: number, w: number, h: number, o: number) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="#fff" opacity={o} />;

const PEN = (
  <g>
    <path d="M30,-8.5 L72,-14 L72,14 L30,8.5 Z" fill="#141416" />
    <path d="M0,0 C10,-2.6 30,-10 66,-13.5 L66,13.5 C30,10 10,2.6 0,0 Z" fill="url(#pd-gold)" />
    <path d="M2.5,0 L38,0" stroke="#4A3210" strokeWidth={1.3} />
    <circle cx={40} cy={0} r={2.7} fill="#3A270C" />
    <path d="M49,-9 Q57,0 49,9" fill="none" stroke="rgba(90,60,20,0.55)" strokeWidth={1.1} />
    <path d="M64,-15 L142,-18.5 L142,18.5 L64,15 Z" fill="url(#pd-black)" />
    <rect x={140} y={-20} width={8} height={40} rx={1.5} fill="url(#pd-gold)" />
    <path d="M147,-20.5 L392,-21.5 L392,21.5 L147,20.5 Z" fill="url(#pd-navy)" />
    <path d="M384,-24 L556,-24 Q580,-24 580,0 Q580,24 556,24 L384,24 Z" fill="url(#pd-navy)" />
    <rect x={384} y={-24.5} width={10} height={49} rx={2} fill="url(#pd-gold)" />
    <path d="M424,-5.5 L558,-5.5 Q567,-5.5 567,0 Q567,5.5 558,5.5 L424,5.5 Q417,5.5 417,0 Q417,-5.5 424,-5.5 Z" fill="url(#pd-gold)" />
    <circle cx={424} cy={0} r={6.5} fill="url(#pd-gold)" />
    {hl(152, -14.5, 230, 5, 0.3)}
    {hl(398, -17, 152, 5, 0.26)}
    {hl(70, -10.5, 66, 3, 0.35)}
    {hl(160, 10.5, 220, 2, 0.08)}
  </g>
);
// Chisel tip: its contact edge runs through (0,0) at 45 deg, so held at rot 45 the edge stands vertical (a 62 px band).
const HIGHLIGHTER = (
  <g>
    <path d="M-22,-22 L40,-30 L40,30 L22,22 Z" fill="#EDC50E" />
    <path d="M-22,-22 L40,-30 L40,-4 L2,2 Z" fill="#FBE35A" />
    <path d="M-22,-22 L22,22" stroke="rgba(176,136,0,0.7)" strokeWidth={2.2} strokeLinecap="round" />
    <path d="M38,-31 L66,-34 L66,34 L38,31 Z" fill="url(#pd-collar)" />
    <path d="M64,-36 Q64,-38 68,-38 L340,-38 L340,38 L68,38 Q64,38 64,36 Z" fill="url(#pd-yellow)" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={92 + i * 13} y={-37} width={4.5} height={74} fill="rgba(160,120,0,0.15)" />)}
    <path d="M300,-41 L414,-41 Q432,-41 432,-20 L432,20 Q432,41 414,41 L300,41 Z" fill="url(#pd-yellowcap)" />
    <path d="M318,-10 L424,-10 Q431,-10 431,-2 L431,2 Q431,10 424,10 L318,10 Z" fill="url(#pd-yellowcap)" stroke="rgba(140,100,0,0.35)" strokeWidth={1} />
    {hl(72, -27, 222, 8, 0.4)}
    {hl(306, -29, 110, 6, 0.32)}
    {hl(80, 24, 210, 3, 0.1)}
  </g>
);

const pencil = (top: string, mid: string, bot: string, core: string, eraser: boolean) => (
  <g>
    <path d="M14,-4.2 L84,-15 L84,15 L14,4.2 Z" fill="url(#pd-wood)" />
    <path d="M30,-6 L80,-13 M34,4 L80,9" stroke="rgba(140,96,50,0.25)" strokeWidth={1} />
    <path d="M0,0 L16,-4.2 L16,4.2 Z" fill={core} />
    <path d="M0,0 L16,-4.2 L16,-1.2 Z" fill="rgba(255,255,255,0.28)" />
    <path d="M84,-15 Q75,-10 80,-5 L470,-5 L470,-15 Z" fill={top} />
    <path d="M80,-5 Q68,0 80,5 L470,5 L470,-5 Z" fill={mid} />
    <path d="M80,5 Q75,10 84,15 L470,15 L470,5 Z" fill={bot} />
    {hl(86, -4, 380, 2.5, 0.3)}
    {hl(90, -13.5, 376, 1.5, 0.12)}
    {eraser ? (
      <g>
        <rect x={468} y={-16} width={46} height={32} fill="url(#pd-metal)" />
        {[476, 484, 498, 506].map((x) => <rect key={x} x={x} y={-16} width={2} height={32} fill="rgba(60,60,64,0.35)" />)}
        <path d="M512,-15 L540,-15 Q554,-15 554,0 Q554,15 540,15 L512,15 Z" fill="url(#pd-eraser)" />
      </g>
    ) : (
      <rect x={466} y={-15} width={9} height={30} fill={bot} />
    )}
  </g>
);

const ART: Record<ToolKind, React.ReactNode> = {
  pen: PEN,
  highlighter: HIGHLIGHTER,
  pencil: pencil('#3F6B57', '#55856D', '#2A4A3C', '#3B3C40', true),
  redpencil: pencil('#D44A3E', '#E4655A', '#A8302A', '#C2302A', false),
};
/** Outlines for the shadows. */
const SIL: Record<ToolKind, string> = {
  pen: 'M0,0 C10,-3 30,-10 66,-14 L142,-19 L384,-22 L384,-24 L556,-24 Q580,-24 580,0 Q580,24 556,24 L384,24 L142,19 L66,14 C30,10 10,3 0,0 Z',
  highlighter: 'M-22,-22 L40,-30 L66,-34 L68,-38 L300,-38 L300,-41 L414,-41 Q432,-41 432,-20 L432,20 Q432,41 414,41 L300,41 L300,38 L68,38 L66,34 L40,30 L22,22 Z',
  pencil: 'M0,0 L16,-4.2 L84,-15 L540,-15 Q554,-15 554,0 Q554,15 540,15 L84,15 L16,4.2 Z',
  redpencil: 'M0,0 L16,-4.2 L84,-15 L475,-15 L475,15 L84,15 L16,4.2 Z',
};
/**
 * A tool with a physical shadow. Light comes from the top-left. Held to write (tilt 1), the back end rises,
 * so the shadow is sheared away from the body and meets the tip where it touches the paper.
 */
export const Tool: React.FC<{kind: ToolKind} & ToolPose> = ({kind, x, y, rot, lift, tilt}) => {
  const s = 1 + 0.045 * lift, r = (rot * Math.PI) / 180, ux = Math.cos(r), uy = Math.sin(r), sx = 0.552, sy = 0.834; // (sx, sy) = light direction
  const k = 0.17 * tilt + 0.05 * lift, off = 2.5 + 32 * lift;
  const m = `matrix(${(1 + k * sx * ux).toFixed(4)} ${(k * sy * ux).toFixed(4)} ${(k * sx * uy).toFixed(4)} ${(1 + k * sy * uy).toFixed(4)} 0 0)`;
  const shadow = (filter: string, o: number) => (
    <g filter={`url(#${filter})`} opacity={Math.max(0, o)}>
      <path d={SIL[kind]} fill="rgb(74,48,22)" transform={`translate(${x + off * sx} ${y + off * sy}) ${m} rotate(${rot}) scale(${s})`} />
    </g>
  );
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {shadow('pd-b3', 0.34 * (1 - lift) * (1 - 0.35 * tilt))}
      {shadow('pd-b14', 0.07 + 0.16 * Math.max(lift, 0.55 * tilt))}
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>{ART[kind]}</g>
    </svg>
  );
};
```

#### `kit/stationery.tsx`
```tsx
// Stationery: sticky notes, paper clips, washi tape. Needs <KitDefs/> mounted once.
import {noise2D} from '@remotion/noise';
import React from 'react';
import {clamp01, E, seg} from './motion';
import {paperTile} from './textures';
import {sh} from './theme';

/**
 * Slap-down for anything that lands on the desk (t = seconds since it started flying in).
 * It glides in lifted, then slaps: scale 1.06 -> 1, the shadow tightens, the rotation settles.
 */
export const slap = (t: number, from: {dx: number; dy: number; rot: number}, rot: number, fly = 0.42, press = 0.14) => {
  const g = E.out(seg(t, 0, fly)), down = E.inOut(seg(t, fly - 0.06, fly - 0.06 + press));
  return {dx: from.dx * (1 - g), dy: from.dy * (1 - g), rot: from.rot + (rot - from.rot) * g, lift: 1 - down, on: t > 0};
};
/** A sticky note: (x, y) = centre at rest; dx/dy/rot/lift come from slap(). The bottom edge curls up a little. */
export const StickyNote: React.FC<{x: number; y: number; size?: number; color: string; dx?: number; dy?: number; rot: number; lift: number; children?: React.ReactNode}> = ({
  x, y, size = 330, color, dx = 0, dy = 0, rot, lift, children,
}) => (
  <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${1 + 0.06 * lift})`}}>
    {/* the curled bottom throws a softer, longer shadow */}
    <div style={{position: 'absolute', left: size * 0.05, right: size * 0.03, bottom: 2, height: size * 0.45, borderRadius: `0 0 ${size * 0.5}px ${size * 0.5}px / 0 0 ${size * 0.06}px ${size * 0.06}px`,
      boxShadow: `${5 + 16 * lift}px ${12 + 18 * lift}px 16px ${sh(0.2 - 0.06 * lift)}`}} />
    <div style={{position: 'absolute', inset: 0, backgroundColor: color, overflow: 'hidden',
      backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.035) 0%, rgba(0,0,0,0) 22%, rgba(255,255,255,0) 62%, rgba(255,255,255,0.2) 92%, rgba(0,0,0,0.04) 100%), url(${paperTile()})`,
      boxShadow: `inset 0 0 24px rgba(120,90,40,0.07), inset 1px 1px 0 rgba(255,255,255,0.5), 0 0 0 0.5px ${sh(0.14)}, 0 1px 2px ${sh(0.34 * (1 - lift))}, ${4 + 18 * lift}px ${6 + 22 * lift}px 22px ${sh(0.16 + 0.1 * lift)}`}}>
      {children}
    </div>
  </div>
);

const CLIP = 'M20,34 L20,86 A6,6 0 0 1 8,86 L8,16 A10,10 0 0 1 28,16 L28,92 A14,14 0 0 1 0,92 L0,22';
/** A steel paper clip (about 150 px long at scale 1.4). (x, y) = its centre. */
export const PaperClip: React.FC<{x: number; y: number; rot: number; scale?: number}> = ({x, y, rot, scale = 1.4}) => (
  <svg width={1} height={1} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <g transform={`rotate(${rot}) scale(${scale}) translate(-14 -53)`} fill="none" strokeLinecap="round">
      {/* the shadow offset is turned back by the clip's rotation, so it always falls down-right */}
      <path d={CLIP} stroke={sh(0.4)} strokeWidth={3.4} transform={`rotate(${-rot} 14 53) translate(2.4 3.2) rotate(${rot} 14 53)`} filter="url(#pd-b1)" />
      <path d={CLIP} stroke="url(#pd-clipmetal)" strokeWidth={3} />
      <path d={CLIP} stroke="rgba(255,255,255,0.7)" strokeWidth={0.9} transform="translate(-0.5 -0.6)" />
    </g>
  </svg>
);
/** A strip of washi tape with torn ends. p = how much of it has been laid down (it is applied from one end). */
export const WashiTape: React.FC<{id: string; x: number; y: number; rot: number; w?: number; h?: number; colors?: [string, string]; p?: number}> = ({
  id, x, y, rot, w = 230, h = 58, colors = ['#F6B3C6', '#FCE6EC'], p = 1,
}) => {
  const edge = (x0: number, dir: number) => Array.from({length: 9}, (_, i) => `L${(x0 + dir * (i % 2 ? 4 : 0) + 2 * noise2D(id, i, dir)).toFixed(1)},${(-h / 2 + (i / 8) * h).toFixed(1)}`);
  const d = `M${-w / 2},${-h / 2} L${w / 2},${-h / 2} ${edge(w / 2, 1).join(' ')} L${-w / 2},${h / 2} ${edge(-w / 2, -1).reverse().join(' ')} Z`;
  const q = E.inOut(clamp01(p)), lift = 1 - E.out(clamp01((p - 0.45) / 0.55)); // laid down slightly lifted, smoothed flat as it finishes
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
      <defs>
        <pattern id={`${id}-st`} width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={18} height={18} fill={colors[1]} /><rect width={9} height={18} fill={colors[0]} /></pattern>
        <clipPath id={`${id}-c`}><rect x={-w / 2 - 8} y={-h} width={(w + 16) * q} height={2 * h} /></clipPath>
      </defs>
      <g transform={`rotate(${rot}) scale(${1 + 0.025 * lift})`} clipPath={`url(#${id}-c)`} opacity={q <= 0 ? 0 : 1}>
        {/* shadow offset turned back by the rotation, so it falls down-right like every other shadow */}
        <path d={d} fill={sh(0.16 + 0.06 * lift)} transform={`rotate(${-rot}) translate(${1.5 + 3.5 * lift} ${2.5 + 5.5 * lift}) rotate(${rot})`} filter="url(#pd-b1)" />
        <path d={d} fill={`url(#${id}-st)`} opacity={0.82} />
        <path d={d} fill="url(#pd-sheen)" />
        <path d={`M${-w / 2},${-h / 2 + 1} L${w / 2},${-h / 2 + 1}`} stroke="rgba(255,255,255,0.45)" strokeWidth={1} />
      </g>
    </svg>
  );
};
```

## Wiring a video (the skeleton)
Each sheet lies at its own world position on one big desk, and the camera target for each beat is a world point.
Every scene exports a `...Paper` part (drawn on the desk) and a `...Tools` part (drawn above all paper, in the same
world coordinates, inside the camera blur).

```tsx
// src/config.ts: ALL timing comes from BEATS. Change one beat's sec and everything after it re-times.
import {timeline, type Pt} from './kit/motion';
export const FPS = 50;
export const BEATS = [
  {id: 'title', sec: 4},
  {id: 'list', sec: 4.5},
];
export const TOTAL_FRAMES = Math.round(BEATS.reduce((a, b) => a + b.sec, 0) * FPS);
export const T = timeline(BEATS, FPS);
export const TITLE: Pt = {x: 0, y: 0}; // sheet positions on the desk
export const LIST: Pt = {x: 2000, y: 40};
export const CAM: Record<string, Pt> = {title: TITLE, list: LIST}; // the world point the camera centres in each beat
export const park = (cam: Pt): Pt => ({x: cam.x + 640, y: cam.y + 900}); // the off-frame hand tools come from
```

```tsx
// src/Video.tsx
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {BEATS, CAM, FPS} from './config';
import {CameraRig, Desk, Grain, KitDefs, LayoutCtx, layoutFor, Light} from './kit/desk';
import {cameraAt, cameraLife} from './kit/motion';
import {C, useFontsReady} from './kit/theme';
import {ListPaper} from './scenes/List';
import {TitlePaper, TitleTools} from './scenes/Title';

export const Video: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const ready = useFontsReady();
  const t = frame / FPS;
  const cam = cameraAt(t, BEATS, CAM);
  const a = cameraAt(t - 0.5 / FPS, BEATS, CAM), b = cameraAt(t + 0.5 / FPS, BEATS, CAM); // velocity -> motion blur
  const life = cameraLife(t, BEATS, CAM); // the slow push-in and drift while the camera rests
  return (
    <LayoutCtx.Provider value={layoutFor(webcam)}>
      <AbsoluteFill style={{backgroundColor: C.oak}}>
        <KitDefs />
        <CameraRig cam={cam} vel={{x: b.x - a.x, y: b.y - a.y}} zoom={life.zoom} dy={life.dy} tools={ready && <TitleTools frame={frame} />}>
          <Desk x={-1600} y={-1100} w={6000} h={3400} photo={staticFile('paper-desk/desk-oak.jpg')} />
          {/* desk objects (mug, plant, clips) go here, BEFORE the paper, so paper passes over them */}
          {ready && (
            <>
              <TitlePaper frame={frame} />
              <ListPaper frame={frame} />
            </>
          )}
        </CameraRig>
        <Light />
        <Grain frame={frame} />
      </AbsoluteFill>
    </LayoutCtx.Provider>
  );
};
// Root.tsx: <Composition id="PaperDesk" component={Video} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
```

```tsx
// src/scenes/Title.tsx: the heading inks in, the pen comes in from the hand, writes the subtitle, leaves.
import React from 'react';
import {CAM, park, T, TITLE} from '../config';
import {Sheet} from '../kit/desk';
import {baselineOf, Handwrite, InkIn, nibAt, planWrite, type WritePlan} from '../kit/ink';
import {E, seg} from '../kit/motion';
import {C, css, hand, heading} from '../kit/theme';
import {pose, Tool, type ToolPose} from '../kit/tools';

const HEAD = heading(124, 700);
const SUB = hand(70, 400);
const SY = 70; // the sheet centre sits 70 px below TITLE
const HEAD_Y = -194, SUB_Y = -86; // baselines (sheet space), on dot rows
const W: [number, number] = [1.62, 2.72]; // when the pen writes, on the action clock
const clock = (frame: number) => T.act(frame, 'title', 3.6); // the beat's actions need 3.6 s
let plan: WritePlan | null = null;
const SUBP = () => (plan ??= planWrite("a beginner's guide", SUB)); // measure lazily, after the fonts are in

export const TitlePaper: React.FC<{frame: number}> = ({frame}) => {
  const c = clock(frame), s = SUBP();
  return (
    <Sheet x={TITLE.x} y={TITLE.y + SY} w={1440} h={1140} kind="dots">
      <div style={{position: 'absolute', left: -1000, width: 2000, top: HEAD_Y - baselineOf(HEAD), textAlign: 'center', ...css(HEAD)}}>
        <InkIn text="How Memory Works" font={HEAD} color={C.navy} t={c - 0.3} />
      </div>
      <Handwrite plan={s} x={-s.total / 2} y={SUB_Y} p={seg(c, W[0], W[1])} color={C.pen} />
    </Sheet>
  );
};

export const TitleTools: React.FC<{frame: number}> = ({frame}) => {
  const c = clock(frame), s = SUBP(), away = park(CAM.title);
  if (c < 1.1 || c > 3.6) return null; // off-frame
  const at = (p: number): ToolPose => {
    const n = nibAt(s, p); // the nib rides the ink edge
    return {x: TITLE.x - s.total / 2 + n.x, y: TITLE.y + SY + SUB_Y + n.y, rot: 37, lift: n.lift, tilt: 1};
  };
  let pen: ToolPose;
  if (c < W[0]) pen = pose(c, [{t: 1.1, ...away, rot: 50, lift: 1, tilt: 0.8}, {t: 1.52, ...at(0), lift: 0.4, e: E.out}, {t: W[0], ...at(0)}]);
  else if (c <= W[1]) pen = at(seg(c, W[0], W[1]));
  else pen = pose(c, [{t: W[1], ...at(1)}, {t: 3.1, ...at(1), lift: 1}, {t: 3.6, ...away, rot: 52, lift: 1, tilt: 1, e: E.in}]);
  return <Tool kind="pen" {...pen} />;
};
```

```tsx
// src/scenes/List.tsx: three sticky notes slap down one after another.
import React from 'react';
import {LIST, T} from '../config';
import {slap, StickyNote} from '../kit/stationery';
import {C, css, hand} from '../kit/theme';

const NOTES = [
  {x: -390, y: 0, rot: -3, color: C.noteYellow, n: '1', word: 'Review'},
  {x: 0, y: -20, rot: 2.2, color: C.notePink, n: '2', word: 'Space'},
  {x: 390, y: 10, rot: -2.4, color: C.noteBlue, n: '3', word: 'Teach'},
];
const clock = (frame: number) => T.act(frame, 'list', 2.9);

export const ListPaper: React.FC<{frame: number}> = ({frame}) => {
  const c = clock(frame);
  return (
    <>
      {NOTES.map((it, i) => {
        const {on, ...s} = slap(c - 0.55 - 0.55 * i, {dx: 160 + 70 * i, dy: 1050, rot: it.rot - 12}, it.rot);
        if (!on) return null;
        return (
          <StickyNote key={i} x={LIST.x + it.x} y={LIST.y + it.y} color={it.color} {...s}>
            <div style={{position: 'absolute', left: 34, top: 26, color: C.pen, ...css(hand(92, 700))}}>{it.n}</div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', color: C.navy, ...css(hand(60, 700))}}>{it.word}</div>
          </StickyNote>
        );
      })}
    </>
  );
};
```

## Recipes
Times are on the beat's action clock `T.act(frame, id, need)`: it runs in seconds, and only speeds up when a beat
is set shorter than `need`. A longer beat just holds longer. Every beat has three parts: the entrance in the first
0.4-1.2 s, a living hold (a hovering tool, a detail arriving), then the exit or hand-over in the last 0.3-0.8 s.

- **Title:** a dot-grid sheet. The heading (Fraunces 110-130, 700, navy) inks in from 0.3 s. The pen arrives from
  `park()` at about 1.1 s and writes a Kalam subtitle (`Handwrite` plus `nibAt`), then leaves or rests beside the
  sheet. Put baselines on dot rows.
- **Key phrase (highlight):** the pen writes the line, then the highlighter (`rot` 45, `tilt` 1) lands at the
  phrase's left end and swipes across in about 0.45 s with `E.inOut`. Drive `<Highlight p>` with the same eased value
  and put the chisel where the band's clip edge is (`-h + (w + 2h) * p` along the band). Find the phrase with
  `measure('New information ', font).width`.
- **List:** sticky notes `slap()` in 0.55 s apart (the skeleton above), or a spiral notepad (`Sheet kind="ruled"`
  plus wire coils) whose boxes are ticked in pen with `tick()` plus `Stroke`, about 0.3 s per tick, with the pen
  riding `tipAt()`.
- **Comparison:** two index cards or two sticky notes side by side, the "winner" circled in red pencil. Or one ruled
  sheet with two handwritten columns and a hand-drawn `rough()` line between them.
- **Chart:** graph paper (`kind="graph"`). The axes are already drawn when the camera arrives (`Stroke pencil`). The
  pencil draws the first curve along `tipAt()`, then the labels are handwritten at the curve ends, and the pen draws
  the comparison curve in blue. Ink the chart title in while the camera lands. Strokes live in an
  `<svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>` inside the `Sheet`.
- **Diagram:** boxes and arrows drawn with `rough()` (for an arrowhead, two short strokes), labels handwritten, one
  element after another, with the pen following `tipAt()`.
- **Annotate (signature):** the red pencil, lying on the sheet, is picked up and hovers. It circles a word
  (`roughEllipse`, about 0.8 s), draws an arrow (shaft, then head), writes a short margin note in red Kalam, and is
  laid down again, never swooshed away across the frame.
- **Photo:** a polaroid (`Sheet` with a 470 px photo window and a thick bottom). It drops in with `slap()` from above
  the frame, two `WashiTape` strips lay down at the corners, and the photo develops from dark green-grey through a
  milky haze. The pen writes a caption.
- **Quote:** an index card (`kind="card"`) on a small stack, with a `PaperClip`. `InkWords` with Fraunces italic,
  stagger 0.16 s; then the pen signs it in Kalam, right-aligned.
- **Outro / loop:** glide back to the first sheet and pull the written page away (`translate` plus a little
  `rotate`, `lift` rising), revealing an identical blank page. Tools return to the same rest poses as frame 0, so
  the last frame matches the first.
- **Camera:** lay the sheets out on a rectangle around the desk (right, down, left, up), about 2000 px apart, so
  every glide reads as one move. Hide stations outside the view (cull boxes) and make each box cover its moving
  parts. Keep `cameraLife` on: it is what makes a still beat feel alive. At the end of a shot the frame is 3.5%
  tighter, so text that sits 110 px inside the edges at zoom 1 still keeps its 96 px.
- **Paper surface:** every `Sheet` gets the paper surface and its own warm blots. Give a sheet that sits alone a
  `curl` (`'br'`: a lifted corner catches light and casts a soft line) or a `crease` (a fold line at that angle in
  degrees), at most one per sheet. Sticky notes, the polaroid and desk pads use `paperTile()` as well.

## Workflow
1. Script to beats: one idea per beat, 3-6 s each. Write each beat's `onScreen` sentence first.
2. Fill `BEATS`, choose a station per beat (reuse a sheet for two beats when the idea continues), and set `CAM`.
3. Build each scene from the recipes: paper first, then the tool choreography with `pose()` keys.
4. QA with stills. Render the frames you need at half size:
   `npx remotion still PaperDesk out/f0120.png --frame=120 --scale=0.5`.
   Check every second, each beat's first and last 0.5 s, and every camera glide (every 2-3 frames). Check text
   crispness at `--scale=1`, and the margins on the frame just before each glide (the peak of the push-in). Look for pops, jumps, shaking text, tools passing under paper and missing or wrong
   blur. Check the loop: the last frame against frame 0.
5. Fix, re-check, repeat. Render the video (`npx remotion render PaperDesk out/video.mp4`) only when the user asks
   for it.

## Talking-head mode
For a video with the presenter's webcam in a card at the top-right (x 1520-1880, y 40-490):
- Pass `webcam: true`. `layoutFor(true)` centres the camera on x = 760 instead of 960.
- Keep everything meaningful out of the zone x > 1470 and y < 530, at the peak of the push-in too (things right of
  x = 760 move out by 3.5%). Desk objects may sit there, but text may not.
- Build sheets about 1440 px wide or narrower so they fit left of the card. Check both layouts.

## Rules
- [ ] Designed text is at least 44 px (secondary at least 32), stays on screen at least 1.3 s, and sits at least
      96 px from the frame edges. Measure with `measure()`, never guess.
- [ ] Facts are true and sourced. Charts without data stay unlabelled shapes. No rolling number counters.
- [ ] Move things with transforms only. The camera's only zoom is `cameraLife`'s slow push (at most 1.035): keep it
      linear and small, and let the glides hide its resets.
- [ ] Any layer whose opacity changes gets `willChange: 'opacity'` and a maximum of 0.999. Never put a will-change
      layer inside the camera: it scales, and Chrome would stretch the layer, then redraw it sharp in one frame.
- [ ] Keep `perspective(20000px) ... rotateX(0.002deg)` in `CameraRig`. It is invisible, but it makes Chrome draw
      text as outlines. With a flat matrix every glyph snaps to whole pixels, and during the slow push text ticks
      1 px at a time against the paper.
- [ ] A `mix-blend-mode` element (the `Highlight`) changes how the whole camera layer is drawn. Keep it mounted for
      the life of its sheet (`p = 0` hides it), and build the loop's fresh page from the same elements as frame 0's
      page, just blank.
- [ ] Grain is one tile translated per frame. Blooms and glows use a fixed blur radius: never animate a blur.
- [ ] Motion blur only on camera glides at peak speed, at most 6 px (`CameraRig` does this).
- [ ] Deterministic: `random('seed')` and `noise2D(seed, ...)` only, no `Math.random()`, no dates.
- [ ] Fonts load at module level, and text mounts after `useFontsReady()`. SVG text, if any, uses
      `textRendering="geometricPrecision"`. Prefer HTML text.
- [ ] One light, top-left: every shadow falls down-right in WORLD space. Inside a rotated group, turn the offset
      back: `rotate(-rot) translate(dx dy) rotate(rot)`.
- [ ] Layering: desk objects, then paper, then tools. A tool resting on the desk is drawn under paper that lands on
      it, and moves to the tool layer when it is picked up.
- [ ] Objects keep the same size when they hand over between beats. No object pops in or out inside the frame.
- [ ] A writing tool's tip always sits on the ink edge (`nibAt`, `tipAt`). Tools enter and leave off-frame, or are
      laid down.
- [ ] Every object has a gradient, a specular highlight and a soft contact shadow. Never clip-art, never flat
      fills.
- [ ] Ruled and card lines must not sit on a background tile's edge (start the pattern below the top margin), or a
      seam line flickers on rotated sheets.
- [ ] Keep it calm: one sheet in focus per beat, one or two desk objects at the edges, no pure white paper, no pure
      black ink.
- [ ] The loop is seamless: the last frame equals the first.
