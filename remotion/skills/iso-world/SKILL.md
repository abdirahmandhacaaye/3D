---
name: iso-world
description: >-
  Bright isometric diorama explainers for YouTube, built in Remotion with plain SVG (no 3D engine): one little world on
  a floating block of water that explains itself. An island rises out of the water, houses and buildings drop in with a
  squash and a dust puff, roads lay themselves tile by tile, tiny trucks with turning wheels follow real roads,
  chimneys smoke, a wind turbine turns and gulls circle, isometric towers grow into a bar chart, a building's front
  wall slides away to show every floor, the camera dives through a lit window into a room, and the whole world turns
  to dusk with windows lighting up one by one. Use it for
  economics, "how X works", systems, supply chains, business, geography, city / climate / energy topics and kids'
  education channels, "isometric / diorama / tiny world / low-poly city / SimCity look" edits, or to turn a script into
  a world the camera travels through, with or without a talking-head webcam.
---

# Iso World

A toy-like world seen at a true isometric angle, lit from the top left, sitting on a block of turquoise water over
warm cream paper. ONE camera that never cuts: it glides, follows a truck, rises to a chart, dives into a window and
pulls back out, and between its moves it holds perfectly still. Every label is a clean white pill on a leader line
anchored to the thing it names. Friendly, precise, expensive-looking, never cartoon-messy: it should look like a
premium isometric illustration, with real materials, small details and quiet life everywhere.

## The look
- **Palette:** built on four swatches: cream `#FFF4E6`, coral `#FF6F59`, teal `#2EC4B6`, navy ink `#2B2D6E` (all
  text, outlines, shadows: never black; darker tones of any colour lean toward navy, `shade()`). Around them: grass
  `#86D66C` (lit `#A6E489`, deep `#5CBD63`), soil `#D0905F`, sand `#F8DDA9`, water `#3EC4DC` (shallows `#88E4E0`,
  side `#1E96C4`), warm white walls `#FFF6EC`, window yellow `#FFC93C`, glass `#A9DDF0`, road `#5F6791` with cream
  curbs, lilac and leaf green for variety. Backdrop: radial cream `#FFFAF2` -> `#FFDCCB` with a paper tile; at dusk it
  eases to peach `#F9B9A2` and lavender `#9C8BD4`.
- **Solid shapes:** every object is a `Prism` (a footprint polygon extruded from z0 to z1) with three tones: a light
  top, a lit side and a shade side (computed from the face normal, so rounded corners shade smoothly). Each face also
  gets a soft gradient that FOLLOWS the slanted face: `FaceFill` maps a 0..1 unit square onto the face (top-left,
  top-right, bottom-left corners) so an objectBoundingBox gradient runs along the wall, not the screen. Ambient
  occlusion is a short dark band where a wall meets the ground, eaves cast a soft band (`iw-eave`) on the wall under
  every roof edge, canopy and sill, and a thin white rim catches the top front edges. Seams use
  `vector-effect: non-scaling-stroke` so they stay crisp at any zoom.
- **Details make it expensive:** windows with frames, mullions, sills and flower boxes; doors with a step and a canopy;
  roofs with an overhang, fascia, barge boards, tile rows and a ridge cap; corrugated walls on the warehouse; fences,
  lamp posts, hay bales, crates; fields with soil, furrows and crop rows; trees with layered canopies (a dark base,
  a mid lobe, a light highlight) and pines in tiers; a beach shelf, foam and a little jetty.
- **Shadows:** one blurred group for the whole world (`Shadows`): a long soft shadow (the footprint pushed away from
  the light by the object's height, opacity 0.17) plus a small, tight contact shadow right under every footprint
  (opacity 0.3), so things sit ON the ground. One light for everything: sun upper-left, shadows fall right. Fixed blur
  radii.
- **Creatures (`Blobby`):** round gradient bodies with big white eyes, pupils that look somewhere, catchlights,
  blush, feet that lift when they walk, an optional arm; they blink and can sleep. They walk the promenade, wave the
  crates onto the truck and live in the buildings: they make the world feel alive. No faces on buildings.
- **Type:** Fredoka 700 (rounded, friendly) for titles and labels, Lexend 600 for years and captions. Titles 74-92 px,
  labels 44 px, small badges 32 px.
- **Text reveals:** `PopTitle` (each word rises out of its own mask on a soft spring, 4 px navy drop shadow, one
  accent word in coral; exits by dropping back), `Leader` (a dot appears on the object, a line draws along the 30°
  iso axis, then a white pill unfolds from the line), `Caption` (fades up on an optional cream pill).
- **Motion:** a damped spring (`soft`, damping 0.74: overshoot under 4%), cubic in-out for travel, drops that fall in
  0.36 s and land with an 8% squash and a dust puff, things that grow from the ground. Camera focus eases in-out and
  zoom moves in log space, so a 30x dive feels as even as a 1.1x push.
- **Life (secondary motion):** chimney smoke and vent steam (soft puffs that rise, grow and fade), exhaust puffs
  behind moving trucks, wheels that turn with the distance driven, a wind turbine with a blinking red light, a beacon
  on the warehouse, three gulls circling high over the island, a moored boat bobbing, lapping foam and ripples on the
  water. Every period divides the loop length (2, 2.5, 4, 5, 8, 20 s for a 40 s loop), so the loop stays exact.
- **No motion blur:** fast zooms and moves stay sharp. Camera holds are completely still: no slow drift, no bob.
- **Finish:** fine static film grain over everything (`FilmGrain`), the paper tile under the backdrop.

## Setup
1. `npx create-video@latest --blank` (or the user's Remotion project). `npm i @remotion/google-fonts`.
2. Put the kit below in `src/iso-world/kit/`. Composition: 1920x1080, 50 fps, duration = sum of the beats.
3. One `<svg width=1920 height=1080>` holds the world: `<IsoDefs/>` and `<BlobDefs/>` once at the top, then the world
   inside `<g transform={camT(cam)}>`. Text is HTML on top, positioned with `toScreen(cam, iso(x, y, z))` and moved
  with `transform: translate(...)` (never `left` / `top`, which snap to whole pixels and make text shake).

## The kit
#### `kit/theme.ts`
```ts
import {loadFont as loadFredoka} from '@remotion/google-fonts/Fredoka';
import {loadFont as loadLexend} from '@remotion/google-fonts/Lexend';

// Fredoka (rounded, friendly) for headlines, Lexend for labels. Only the weights we use.
export const HEAD = loadFredoka('normal', {weights: ['600', '700'], subsets: ['latin']}).fontFamily;
export const BODY = loadLexend('normal', {weights: ['400', '600'], subsets: ['latin']}).fontFamily;

/**
 * One cohesive vivid palette built on four swatches: cream #FFF4E6, coral #FF6F59, teal #2EC4B6, navy #2B2D6E.
 * Greens lean a little to teal, the water sits between teal and sky blue, every dark leans to navy (never grey/black).
 * Side faces are derived from these with shade().
 */
export const C = {
  bg0: '#FFF4E6', bg1: '#FFE0D1', navy: '#2B2D6E', ink: '#3A3D80',
  grass: '#86D66C', grassLit: '#A6E489', grassDeep: '#5CBD63', grassDark: '#3F9D5C',
  soil: '#D0905F', soilDark: '#A3663F', rock: '#8C6A55', sand: '#F8DDA9', sandDark: '#E5BC80',
  water: '#3EC4DC', waterShallow: '#88E4E0', waterSide: '#1E96C4', waterDeep: '#146B9C', foam: '#FFFFFF',
  roof: '#FF6F59', wall: '#FFF6EC', window: '#FFC93C', glass: '#A9DDF0',
  teal: '#2EC4B6', green: '#4CAF6A', coral: '#FF6F59', yellow: '#FFC93C', lilac: '#9B8CFF', leaf: '#3FB37A',
  road: '#5F6791', line: '#FFF6EC', curb: '#F1E5D5', walk: '#F6EADB', crate: '#E2A867', wood: '#B97A4E', plaza: '#F4E3C8',
  stone: '#DCCDB9', metal: '#DCE4EE', straw: '#F2C46A', shadow: '#2B2D6E',
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0..1 progress of x between a and b (seconds or frames, as long as both match). */
export const prog = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));
export const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const out3 = (t: number) => 1 - Math.pow(1 - t, 3);
export const in2 = (t: number) => t * t;
/** Smootherstep: zero speed AND zero acceleration at both ends (the calmest slow-in slow-out). */
export const smoother = (t: number) => {
  const u = clamp01(t);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
/** A soft damped spring, 0 -> 1, overshoot 3% (the style never bounces more than 4%). t in seconds. */
export const soft = (t: number, w = 13) => {
  if (t <= 0) return 0;
  const z = 0.74, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
};
/** Seeded random 0..1 (same seed -> same number on every frame and every machine). */
export const rand = (seed: number) => {
  let t = (seed * 0x6d2b79f5 + 0x9e3779b9) | 0;
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** A smooth blink 0..1..0 (never a hard on/off): `period` seconds, lit for `duty` of it. */
export const blink = (sec: number, period: number, phase = 0, duty = 0.22) => {
  const u = (((sec / period + phase) % 1) + 1) % 1;
  return u < duty ? Math.sin((u / duty) * Math.PI) ** 2 : 0;
};

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c: number[]) => '#' + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
/** Mix two hex colours. */
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return toHex(A.map((v, i) => v + (B[i] - v) * t));
};
/** Darken (f < 1) or lighten (f > 1) a hex colour, keeping it warm: darker sides lean towards navy, not grey. */
export const shade = (c: string, f: number) => (f < 1 ? mix(c, '#2B2D6E', (1 - f) * 0.9) : mix(c, '#FFFFFF', f - 1));
```
#### `kit/layout.ts`
```ts
// Talking-head mode: the webcam card sits top-right (x 1520-1880, y 40-490).
// Content is centred on x = 760 and nothing important goes in x > 1470 && y < 530.
export type Layout = {cx: number; cy: number; webcam: boolean};
export const getLayout = (webcam: boolean): Layout => ({cx: webcam ? 760 : 960, cy: 540, webcam});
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
#### `kit/iso.ts`
```ts
// True isometric projection (30 degree axes) and the geometry every object is built from.
// World: x runs down-right, y runs down-left, z is up. 1 world unit = S px at zoom 1.
import {in2, inOut, lerp, out3} from './theme';

export const S = 56;
const CX = Math.cos(Math.PI / 6);
export type V2 = [number, number];
export type V3 = [number, number, number];

/** World point -> iso pixel (before the camera). */
export const iso = (x: number, y: number, z = 0): V2 => [(x - y) * CX * S, (x + y) * 0.5 * S - z * S];
export const pts = (p: V2[]) => p.map(([a, b]) => `${a.toFixed(2)},${b.toFixed(2)}`).join(' ');
export const pathD = (p: V2[]) => 'M' + p.map(([a, b]) => `${a.toFixed(2)} ${b.toFixed(2)}`).join('L') + 'Z';

/** Rounded rectangle footprint, counter-clockwise (x towards y). r = 0 gives a plain rectangle. */
export const roundRect = (x0: number, y0: number, x1: number, y1: number, r = 0, n = 6): V2[] => {
  if (r <= 0) return [[x1, y1], [x0, y1], [x0, y0], [x1, y0]];
  const out: V2[] = [];
  const arc = (cx: number, cy: number, a0: number) => {
    for (let i = 0; i <= n; i++) {
      const a = a0 + (i / n) * (Math.PI / 2);
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  };
  arc(x1 - r, y1 - r, 0);
  arc(x0 + r, y1 - r, Math.PI / 2);
  arc(x0 + r, y0 + r, Math.PI);
  arc(x1 - r, y0 + r, Math.PI * 1.5);
  return out;
};
/** A w x d rectangle centred on (cx, cy), turned by `a` radians (vehicles, doors). */
export const turnedRect = (cx: number, cy: number, w: number, d: number, a = 0): V2[] => {
  const c = Math.cos(a), s = Math.sin(a);
  return ([[w / 2, d / 2], [-w / 2, d / 2], [-w / 2, -d / 2], [w / 2, -d / 2]] as V2[]).map(([u, v]) => [cx + u * c - v * s, cy + u * s + v * c]);
};
export const circlePoly = (cx: number, cy: number, r: number, n = 20): V2[] =>
  Array.from({length: n}, (_, i) => [cx + r * Math.cos((i / n) * Math.PI * 2), cy + r * Math.sin((i / n) * Math.PI * 2)] as V2);

/** A point on a vertical wall: face 'y' = the plane y = at (u runs along x), face 'x' = the plane x = at (u runs along y). */
export const wallPt = (face: 'x' | 'y', at: number, u: number, z: number): V2 => (face === 'y' ? iso(u, at, z) : iso(at, u, z));
/** A rectangle painted on a vertical wall (u0..u1 along it, z0..z1 up), as iso points. */
export const wallQuad = (face: 'x' | 'y', at: number, u0: number, u1: number, z0: number, z1: number): V2[] => [
  wallPt(face, at, u0, z0),
  wallPt(face, at, u1, z0),
  wallPt(face, at, u1, z1),
  wallPt(face, at, u0, z1),
];
/** A circle of radius r standing upright at c, in the plane of the horizontal unit vector (ux, uy) and z (wheels, rotors). */
export const discPts = (c: V3, ux: number, uy: number, r: number, n = 18): V2[] =>
  Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return iso(c[0] + ux * Math.cos(a) * r, c[1] + uy * Math.cos(a) * r, c[2] + Math.sin(a) * r);
  });

export type Face = {p: V2[]; f: number};
/**
 * The visible side faces of a prism (footprint polygon, counter-clockwise) between z0 and z1.
 * f = 1 for a face looking down-left (lit), 0 for down-right (shade). Faces looking away are skipped.
 */
export const sideFaces = (poly: V2[], z0: number, z1: number): Face[] => {
  const faces: Face[] = [];
  for (let i = 0; i < poly.length; i++) {
    const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
    const nx = dy / len, ny = -dx / len;
    if (nx + ny <= 1e-4) continue;
    faces.push({p: [iso(ax, ay, z0), iso(bx, by, z0), iso(bx, by, z1), iso(ax, ay, z1)], f: Math.min(1, Math.max(0, (ny - nx + 1) / 2))});
  }
  return faces;
};
export const topFace = (poly: V2[], z: number): V2[] => poly.map(([x, y]) => iso(x, y, z));

/** Convex hull (for long shadows: footprint + footprint pushed along the light). */
export const hull = (p: V2[]): V2[] => {
  const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: V2, a: V2, b: V2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: V2[] = [], hi: V2[] = [];
  for (const q of s) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  for (const q of [...s].reverse()) {
    while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop();
    hi.push(q);
  }
  return [...lo.slice(0, -1), ...hi.slice(0, -1)];
};
/** Sun from the upper left: shadows fall to the right. World offset per unit of height. */
export const LIGHT: V2 = [0.95, -0.5];
/** Long shadow of a prism standing on the plane z = base: returns iso points. */
export const shadowOf = (poly: V2[], h: number, base = 0): V2[] =>
  hull([...poly, ...poly.map(([x, y]) => [x + LIGHT[0] * h, y + LIGHT[1] * h] as V2)]).map(([x, y]) => iso(x, y, base));

// ---- camera --------------------------------------------------------------------------------------------------
export type Cam = {fx: number; fy: number; k: number; sx: number; sy: number};
/** SVG transform for the world group. */
export const camT = (c: Cam) => `translate(${c.sx.toFixed(2)} ${c.sy.toFixed(2)}) scale(${c.k.toFixed(5)}) translate(${(-c.fx).toFixed(2)} ${(-c.fy).toFixed(2)})`;
export const toScreen = (c: Cam, p: V2): V2 => [c.sx + (p[0] - c.fx) * c.k, c.sy + (p[1] - c.fy) * c.k];
export type CamKey = {f: number; at: V3; k: number; ease?: 'in' | 'out' | 'inOut'};
/** Smooth camera through keys (frames): focus eases in-out, zoom moves in log space so dives feel even. */
export const camAt = (keys: CamKey[], frame: number, sx: number, sy: number): Cam => {
  let i = 0;
  while (i < keys.length - 2 && frame >= keys[i + 1].f) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const e = b.ease === 'in' ? (u: number) => in2(u) * u : b.ease === 'out' ? out3 : inOut;
  const t = b.f === a.f ? 1 : e(Math.min(1, Math.max(0, (frame - a.f) / (b.f - a.f))));
  const pa = iso(...a.at), pb = iso(...b.at);
  return {fx: lerp(pa[0], pb[0], t), fy: lerp(pa[1], pb[1], t), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), t)), sx, sy};
};
```
#### `kit/route.ts`
```ts
// Routes for vehicles and walkers: a polyline with rounded corners, sampled at fixed steps.
import {V2} from './iso';

export type Route = {pts: V2[]; len: number[]; total: number};
/** Round every inner corner with radius r (quarter arcs for right angles), sample every `step` world units. */
export const makeRoute = (corners: V2[], r = 0.5, step = 0.05): Route => {
  const raw: V2[] = [corners[0]];
  for (let i = 1; i < corners.length - 1; i++) {
    const [ax, ay] = corners[i - 1], [bx, by] = corners[i], [cx, cy] = corners[i + 1];
    const d1 = Math.hypot(bx - ax, by - ay), d2 = Math.hypot(cx - bx, cy - by);
    const u1: V2 = [(bx - ax) / d1, (by - ay) / d1], u2: V2 = [(cx - bx) / d2, (cy - by) / d2];
    const p1: V2 = [bx - u1[0] * r, by - u1[1] * r], p2: V2 = [bx + u2[0] * r, by + u2[1] * r];
    raw.push(p1);
    for (let k = 1; k < 10; k++) {
      const t = k / 10;
      // quadratic bezier p1 -> corner -> p2 (a smooth, near-circular turn)
      raw.push([(1 - t) * (1 - t) * p1[0] + 2 * (1 - t) * t * bx + t * t * p2[0], (1 - t) * (1 - t) * p1[1] + 2 * (1 - t) * t * by + t * t * p2[1]]);
    }
    raw.push(p2);
  }
  raw.push(corners[corners.length - 1]);
  const pts: V2[] = [raw[0]];
  for (let i = 1; i < raw.length; i++) {
    const [ax, ay] = pts[pts.length - 1], [bx, by] = raw[i];
    const d = Math.hypot(bx - ax, by - ay);
    const n = Math.max(1, Math.ceil(d / step));
    for (let k = 1; k <= n; k++) pts.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  }
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return {pts, len, total: len[len.length - 1]};
};
/** Position and heading (radians) at distance s along the route. Heading is smoothed over a short window. */
export const along = (r: Route, s: number): {p: V2; a: number} => {
  const at = (d: number): V2 => {
    const dd = Math.min(r.total, Math.max(0, d));
    let lo = 0, hi = r.len.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (r.len[m] <= dd) lo = m;
      else hi = m;
    }
    const t = (dd - r.len[lo]) / Math.max(1e-6, r.len[hi] - r.len[lo]);
    return [r.pts[lo][0] + (r.pts[hi][0] - r.pts[lo][0]) * t, r.pts[lo][1] + (r.pts[hi][1] - r.pts[lo][1]) * t];
  };
  const p = at(s), b = at(s - 0.12), f = at(s + 0.12);
  return {p, a: Math.atan2(f[1] - b[1], f[0] - b[0])};
};
```
#### `kit/Prism.tsx`
```tsx
import React from 'react';
import {C, mix, shade} from './theme';
import {pathD, sideFaces, shadowOf, topFace, V2} from './iso';

/** Put once inside every world <svg>: shadow blurs, face gradients (light from the upper left), patterns. */
export const IsoDefs: React.FC = () => (
  <defs>
    <filter id="iw-soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="5" />
    </filter>
    <filter id="iw-contact" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="1.8" />
    </filter>
    <filter id="iw-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="7" />
    </filter>
    <radialGradient id="iw-floor" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor={C.navy} stopOpacity="0.2" />
      <stop offset="0.6" stopColor={C.navy} stopOpacity="0.08" />
      <stop offset="1" stopColor={C.navy} stopOpacity="0" />
    </radialGradient>
    <pattern id="iw-stripes" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <rect width="4" height="9" fill="#FFFFFF" fillOpacity="0.42" />
    </pattern>
    {/* walls: a touch of sky light at the top, a touch of navy at the foot (drawn on the face's own unit square) */}
    <linearGradient id="iw-wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.16" />
      <stop offset="0.42" stopColor="#FFFFFF" stopOpacity="0" />
      <stop offset="1" stopColor={C.navy} stopOpacity="0.1" />
    </linearGradient>
    {/* ambient occlusion: a fixed-height band where a wall meets the ground */}
    <linearGradient id="iw-ao" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={C.navy} stopOpacity="0" />
      <stop offset="0.55" stopColor={C.navy} stopOpacity="0.07" />
      <stop offset="1" stopColor={C.navy} stopOpacity="0.3" />
    </linearGradient>
    <linearGradient id="iw-cyl" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.1" />
      <stop offset="0.3" stopColor="#FFFFFF" stopOpacity="0.3" />
      <stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0" />
      <stop offset="1" stopColor={C.navy} stopOpacity="0.36" />
    </linearGradient>
    <linearGradient id="iw-toplight" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.24" />
      <stop offset="0.7" stopColor="#FFFFFF" stopOpacity="0" />
    </linearGradient>
    {/* window glass: sky reflection at the top, deeper at the bottom, one diagonal glint band */}
    <linearGradient id="iw-glass" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" stopColor="#E9F8FF" />
      <stop offset="0.28" stopColor="#B4E3F4" />
      <stop offset="0.3" stopColor="#D6F2FC" />
      <stop offset="0.42" stopColor="#D6F2FC" />
      <stop offset="0.44" stopColor="#9FD3EC" />
      <stop offset="1" stopColor="#6FA9D6" />
    </linearGradient>
    <linearGradient id="iw-glass-lit" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFF3C2" />
      <stop offset="1" stopColor="#FFC24A" />
    </linearGradient>
    {/* the shadow eaves and canopies throw on the wall right under them */}
    <linearGradient id="iw-eave" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={C.navy} stopOpacity="0.3" />
      <stop offset="1" stopColor={C.navy} stopOpacity="0" />
    </linearGradient>
    {/* water: lighter near the island, deeper towards the rim of the tray (an iso circle: y squashed by 0.577) */}
    <radialGradient id="iw-water" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="660" gradientTransform="scale(1 0.5774)">
      <stop offset="0.42" stopColor="#7CE0E7" />
      <stop offset="0.66" stopColor="#4DCBE1" />
      <stop offset="1" stopColor="#2FAEDA" />
    </radialGradient>
    {/* the tray's water walls: a bright skin just under the surface, darker towards the bottom */}
    <linearGradient id="iw-wside" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.34" />
      <stop offset="0.1" stopColor="#FFFFFF" stopOpacity="0.08" />
      <stop offset="1" stopColor={C.navy} stopOpacity="0.3" />
    </linearGradient>
    {/* the island's soil cliff: shaded under the grass lip and towards the water */}
    <linearGradient id="iw-cliff" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={C.navy} stopOpacity="0.2" />
      <stop offset="0.22" stopColor={C.navy} stopOpacity="0" />
      <stop offset="1" stopColor={C.navy} stopOpacity="0.24" />
    </linearGradient>
  </defs>
);

const f2 = (v: number) => v.toFixed(2);
/** SVG matrix that maps the unit square onto a parallelogram: (0,0) -> a, (1,0) -> b, (0,1) -> c. */
export const unitTo = (a: V2, b: V2, c: V2) => `matrix(${f2(b[0] - a[0])} ${f2(b[1] - a[1])} ${f2(c[0] - a[0])} ${f2(c[1] - a[1])} ${f2(a[0])} ${f2(a[1])})`;
/**
 * Fill a parallelogram (a = top-left, b = top-right, c = bottom-left) with a bounding-box gradient that FOLLOWS the
 * face: drawn as a unit rect under unitTo(), so 'top -> bottom' means up the wall, even on a slanted iso face.
 */
export const FaceFill: React.FC<{a: V2; b: V2; c: V2; fill: string; opacity?: number}> = ({a, b, c, fill, opacity}) => (
  <rect x={0} y={0} width={1} height={1} fill={fill} opacity={opacity} transform={unitTo(a, b, c)} />
);
const lerp2 = (p: V2, q: V2, t: number): V2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

export type PrismProps = {
  poly: V2[];
  z0: number;
  z1: number;
  top: string;
  /** Base colour of the walls (defaults to the top colour). The lit side is a touch darker, the shade side darker. */
  side?: string;
  ao?: boolean;
  rim?: boolean;
  /** face gradients (sky light at the top of each wall) */
  soft?: boolean;
  opacity?: number;
};
/**
 * A shaded prism, three tones: the top lightest, the wall facing the light (down-left) a little darker, the wall in
 * shade (down-right) darkest. Every wall gets a gradient that follows the face (light at the top), a fixed-height
 * occlusion band at its foot, the top a soft top-light, and the near edges a thin highlight (rim + front corner).
 */
export const Prism: React.FC<PrismProps> = ({poly, z0, z1, top, side, ao = true, rim = true, soft = true, opacity = 1}) => {
  const h = z1 - z0;
  if (h < 1e-3) return null;
  const base = side ?? top;
  const lit = shade(base, 0.93), dark = shade(base, 0.72);
  const faces = sideFaces(poly, z0, z1);
  const t = topFace(poly, z1);
  const band = Math.min(0.2, h * 0.6) / h;
  // the front corner(s): where a lit face meets a shaded one
  const corners: V2[][] = [];
  for (let i = 0; i + 1 < faces.length; i++) {
    if (faces[i].f - faces[i + 1].f > 0.5 && Math.hypot(faces[i].p[1][0] - faces[i + 1].p[0][0], faces[i].p[1][1] - faces[i + 1].p[0][1]) < 0.01) corners.push([faces[i].p[1], faces[i].p[2]]);
  }
  return (
    <g opacity={opacity < 0.999 ? opacity : undefined}>
      {faces.map((fc, i) => {
        const col = mix(dark, lit, fc.f);
        return <path key={i} d={pathD(fc.p)} fill={col} stroke={col} strokeWidth={0.9} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />;
      })}
      {soft && h > 0.04 ? faces.map((fc, i) => <FaceFill key={'w' + i} a={fc.p[3]} b={fc.p[2]} c={fc.p[0]} fill="url(#iw-wall)" />) : null}
      {ao && h > 0.04
        ? faces.map((fc, i) => <FaceFill key={'a' + i} a={lerp2(fc.p[0], fc.p[3], band)} b={lerp2(fc.p[1], fc.p[2], band)} c={fc.p[0]} fill="url(#iw-ao)" />)
        : null}
      <path d={pathD(t)} fill={top} />
      <path d={pathD(t)} fill="url(#iw-toplight)" />
      {rim ? (
        <path
          d={faces.map((fc) => `M${f2(fc.p[3][0])} ${f2(fc.p[3][1])}L${f2(fc.p[2][0])} ${f2(fc.p[2][1])}`).join('') + corners.map(([a, b]) => `M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}`).join('')}
          stroke="#FFFFFF"
          strokeOpacity={0.5}
          strokeWidth={1.3}
          strokeLinecap="round"
          fill="none"
        />
      ) : null}
    </g>
  );
};

export type ShadowItem = {poly: V2[]; h: number; base: number; a?: number; contact?: boolean};
/** Grow a footprint outwards by e (about its centre): the contact shadow is a hair larger than the object. */
const grow = (p: V2[], e: number): V2[] => {
  const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length;
  return p.map(([x, y]) => {
    const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1;
    return [x + (dx / l) * e, y + (dy / l) * e] as V2;
  });
};
/**
 * Shadows of many objects, each drawn ONCE per kind inside one blurred layer (overlaps never double up):
 * long soft shadows pushed away from the sun, plus a tight dark contact shadow hugging every footprint.
 */
export const Shadows: React.FC<{items: ShadowItem[]; opacity?: number}> = ({items, opacity = 0.17}) => {
  const live = items.filter((s) => (s.a ?? 1) > 0.01 && s.h > 0.001);
  return (
    <>
      <g filter="url(#iw-soft)" opacity={opacity}>
        {live.map((s, i) => <path key={i} d={pathD(shadowOf(s.poly, s.h, s.base))} fill={C.shadow} fillOpacity={s.a ?? 1} />)}
      </g>
      <g filter="url(#iw-contact)" opacity={0.3}>
        {live.filter((s) => s.contact !== false).map((s, i) => <path key={i} d={pathD(topFace(grow(s.poly, 0.05), s.base))} fill={C.shadow} fillOpacity={s.a ?? 1} />)}
      </g>
    </>
  );
};
```
#### `kit/Blobby.tsx`
```tsx
import React from 'react';
import {C, shade} from './theme';
import {iso, S, V2, V3} from './iso';

/** Body gradients for the creatures and tree crowns (light from the upper left). Put inside <IsoDefs>' svg once. */
export const BLOB_COLORS = {teal: C.teal, coral: C.coral, yellow: C.yellow, lilac: C.lilac, green: C.green, leaf: '#3FB37A'};
export const BlobDefs: React.FC = () => (
  <defs>
    {Object.entries(BLOB_COLORS).map(([k, c]) => (
      <radialGradient key={k} id={`iw-b-${k}`} cx="0.36" cy="0.3" r="0.78">
        <stop offset="0" stopColor={shade(c, 1.22)} />
        <stop offset="0.5" stopColor={c} />
        <stop offset="1" stopColor={shade(c, 0.78)} />
      </radialGradient>
    ))}
  </defs>
);
export type BlobColor = keyof typeof BLOB_COLORS;

export type BlobbyProps = {
  at: V3;
  color: BlobColor;
  r?: number; // body radius in world units
  look?: V2; // pupils, -1..1
  blink?: number; // 0 open .. 1 shut
  walk?: number; // walk phase in radians (undefined = standing)
  sleep?: boolean;
  mouth?: 'smile' | 'o' | 'flat';
  arm?: number; // -1 none, else arm angle in radians (stirring, waving, typing)
  shadow?: boolean;
};
/** An original little round creature: big white eyes, tiny feet, soft gradient body. Feet stand on `at`. */
export const Blobby: React.FC<BlobbyProps> = ({at, color, r = 0.3, look = [0, 0], blink = 0, walk, sleep = false, mouth = 'smile', arm = -1, shadow = true}) => {
  const [x, y] = iso(...at);
  const R = r * S;
  const c = BLOB_COLORS[color];
  const step = walk === undefined ? 0 : Math.sin(walk);
  const bob = walk === undefined ? 0 : Math.abs(Math.cos(walk)) * R * 0.08;
  const eyeY = -R * 1.12 - bob;
  const sh = blink > 0.5 || sleep;
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})${sleep ? ' rotate(-82)' : ''}`}>
      {shadow && !sleep ? <ellipse cx={R * 0.08} cy={0} rx={R * 0.95} ry={R * 0.34} fill={C.navy} opacity={0.16} /> : null}
      {[-1, 1].map((sd) => (
        <ellipse key={sd} cx={sd * R * 0.38} cy={-R * 0.08 - Math.max(0, sd * step) * R * 0.16} rx={R * 0.21} ry={R * 0.13} fill={shade(c, 0.62)} />
      ))}
      {arm >= 0 ? (
        <path d={`M${R * 0.82} ${-R * 0.95 - bob} l${Math.cos(arm) * R * 0.55} ${-Math.sin(arm) * R * 0.55}`} stroke={shade(c, 0.62)} strokeWidth={R * 0.16} strokeLinecap="round" />
      ) : null}
      <ellipse cx={0} cy={-R * 1.02 - bob} rx={R} ry={R * 0.96} fill={`url(#iw-b-${color})`} />
      <ellipse cx={-R * 0.62} cy={-R * 0.78 - bob} rx={R * 0.15} ry={R * 0.09} fill="#FF8FA3" opacity={0.45} />
      <ellipse cx={R * 0.62} cy={-R * 0.78 - bob} rx={R * 0.15} ry={R * 0.09} fill="#FF8FA3" opacity={0.45} />
      {[-1, 1].map((sd) => {
        const ex = sd * R * 0.33 + look[0] * R * 0.07;
        return sh ? (
          <path key={sd} d={`M${ex - R * 0.2} ${eyeY} q${R * 0.2} ${R * 0.16} ${R * 0.4} 0`} stroke={C.navy} strokeWidth={R * 0.08} fill="none" strokeLinecap="round" />
        ) : (
          <g key={sd}>
            <ellipse cx={ex} cy={eyeY} rx={R * 0.27} ry={R * 0.31 * (1 - blink * 0.9)} fill="#FFFFFF" />
            <circle cx={ex + look[0] * R * 0.1} cy={eyeY + look[1] * R * 0.1} r={R * 0.14 * (1 - blink * 0.6)} fill={C.navy} />
            <circle cx={ex + look[0] * R * 0.1 - R * 0.05} cy={eyeY + look[1] * R * 0.1 - R * 0.06} r={R * 0.05} fill="#FFFFFF" />
          </g>
        );
      })}
      {mouth === 'o' ? (
        <ellipse cx={look[0] * R * 0.06} cy={-R * 0.7 - bob} rx={R * 0.09} ry={R * 0.11} fill={C.navy} />
      ) : (
        <path d={`M${-R * 0.13 + look[0] * R * 0.06} ${-R * 0.74 - bob} q${R * 0.13} ${mouth === 'smile' ? R * 0.12 : 0} ${R * 0.26} 0`} stroke={C.navy} strokeWidth={R * 0.07} fill="none" strokeLinecap="round" />
      )}
    </g>
  );
};
```
#### `kit/props.tsx`
```tsx
import React from 'react';
import {C, mix, shade} from './theme';
import {discPts, iso, pathD, roundRect, S, sideFaces, topFace, turnedRect, V2, V3, wallPt, wallQuad} from './iso';
import {FaceFill, Prism} from './Prism';

const q = pathD;
const f2 = (v: number) => v.toFixed(2);
const seg = (a: V2, b: V2) => `M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}`;
const lerp2 = (p: V2, r: V2, t: number): V2 => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t];
/** Window frames, trims, fascia boards: one warm white. */
export const FRAME = '#FFFDF7';

/** Scale a group about an iso anchor point (grow, squash). */
export const about = (p: V2, sx: number, sy = sx) => `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${(-p[0]).toFixed(2)} ${(-p[1]).toFixed(2)})`;

// ---- windows + doors -----------------------------------------------------------------------------------------
export type WinSpec = {face: 'y' | 'x'; plane: number; u0: number; u1: number; z0: number; z1: number};
/** Where a house's windows go (shared by the house and the dusk glow layer). */
export const winSpecs = ({x, y, z, w, d, h, wins = 2, door = true}: {x: number; y: number; z: number; w: number; d: number; h: number; wins?: number; door?: boolean}): WinSpec[] => {
  const x0 = x - w / 2, x1 = x + w / 2, y0 = y - d / 2;
  const ww = Math.min(0.2, (w - 0.3) / (wins + 0.8));
  const z0 = z + h * 0.36, z1 = z0 + Math.min(0.24, h * 0.36);
  const out: WinSpec[] = [];
  for (let i = 0; i < wins; i++) {
    if (door && i === 0) continue;
    const u = x0 + ((i + 1) / (wins + 1)) * w;
    out.push({face: 'y', plane: y + d / 2, u0: u - ww / 2, u1: u + ww / 2, z0, z1});
  }
  const n = Math.max(1, Math.round(d / 0.55));
  const ws = Math.min(ww, d / (n + 1) - 0.09);
  for (let i = 0; i < n; i++) {
    const u = y0 + ((i + 1) / (n + 1)) * d;
    out.push({face: 'x', plane: x1, u0: u - ws / 2, u1: u + ws / 2, z0, z1});
  }
  return out;
};
export const winPoly = (sp: WinSpec): V2[] => wallQuad(sp.face, sp.plane + 0.004, sp.u0, sp.u1, sp.z0, sp.z1);

/**
 * A window on the lit (+y) or shaded (+x) wall: white frame, glass with a sky reflection (a gradient that follows the
 * wall), a cross mullion and a sill (or a flower box) that sticks out of the wall. Glass turns warm gold as lit -> 1.
 */
export const Win: React.FC<{sp: WinSpec; lit?: number; flowers?: boolean; frame?: string}> = ({sp, lit = 0, flowers = false, frame = FRAME}) => {
  const {face, u0, u1, z0, z1} = sp;
  const at = sp.plane + 0.004;
  const P = (u: number, zz: number) => wallPt(face, at, u, zz);
  const litFace = face === 'y';
  const fc = litFace ? frame : shade(frame, 0.8);
  const fr = 0.026, um = (u0 + u1) / 2, zm = z0 + (z1 - z0) * 0.55;
  const ledge = (e: number, dep: number) => (face === 'y' ? roundRect(u0 - e, sp.plane, u1 + e, sp.plane + dep) : roundRect(sp.plane, u0 - e, sp.plane + dep, u1 + e));
  const onLedge = (t: number, zz: number) => (face === 'y' ? iso(u0 + (u1 - u0) * t, sp.plane + 0.03, zz) : iso(sp.plane + 0.03, u0 + (u1 - u0) * t, zz));
  return (
    <g>
      <path d={q(wallQuad(face, at, u0 - fr, u1 + fr, z0 - fr, z1 + fr))} fill={fc} />
      <FaceFill a={P(u0, z1)} b={P(u1, z1)} c={P(u0, z0)} fill="url(#iw-glass)" />
      {!litFace ? <path d={q(wallQuad(face, at, u0, u1, z0, z1))} fill={C.navy} opacity={0.2} /> : null}
      {lit > 0.005 ? <FaceFill a={P(u0, z1)} b={P(u1, z1)} c={P(u0, z0)} fill="url(#iw-glass-lit)" opacity={Math.min(1, lit)} /> : null}
      <path d={seg(P(um, z0), P(um, z1)) + seg(P(u0, zm), P(u1, zm))} stroke={fc} strokeWidth={1.8} />
      {flowers ? (
        <>
          <Prism poly={ledge(0.012, 0.06)} z0={z0 - fr - 0.055} z1={z0 - fr} top={shade(C.wood, 1.12)} side={C.wood} rim={false} ao={false} soft={false} />
          {[0.12, 0.38, 0.62, 0.88].map((t, i) => {
            const c = onLedge(t, z0 - fr + 0.01);
            return <circle key={'l' + i} cx={c[0]} cy={c[1]} r={2.6} fill={i % 2 ? C.leaf : shade(C.leaf, 0.85)} />;
          })}
          {[0.24, 0.5, 0.76].map((t, i) => {
            const c = onLedge(t, z0 - fr + 0.03);
            return <circle key={'f' + i} cx={c[0]} cy={c[1]} r={2.2} fill={[C.coral, C.yellow, '#FFFFFF'][i]} />;
          })}
        </>
      ) : (
        <Prism poly={ledge(fr * 1.6, 0.045)} z0={z0 - fr - 0.028} z1={z0 - fr} top={shade(fc, 0.98)} side={fc} rim={false} ao={false} soft={false} />
      )}
    </g>
  );
};

/** A front door: frame, panel with a small glass light, a knob, a stone step and a little canopy (with its shadow). */
export const Door: React.FC<{face: 'y' | 'x'; plane: number; u: number; zg: number; z: number; h: number; color: string; canopy: string; dw?: number}> = ({face, plane, u, zg, z, h, color, canopy, dw = 0.1}) => {
  const at = plane + 0.004, fr = 0.03;
  const P = (uu: number, zz: number) => wallPt(face, at, uu, zz);
  const lf = face === 'y';
  const fc = lf ? FRAME : shade(FRAME, 0.8);
  const col = lf ? color : shade(color, 0.8);
  const pad = (e: number, dep: number) => (lf ? roundRect(u - e, plane, u + e, plane + dep) : roundRect(plane, u - e, plane + dep, u + e));
  const knob = P(u + dw * 0.62, z + h * 0.44);
  return (
    <g>
      <path d={q(wallQuad(face, at, u - dw - fr, u + dw + fr, z, z + h + fr))} fill={fc} />
      <path d={q(wallQuad(face, at, u - dw, u + dw, z, z + h))} fill={col} />
      <FaceFill a={P(u - dw, z + h)} b={P(u + dw, z + h)} c={P(u - dw, z)} fill="url(#iw-wall)" />
      <FaceFill a={P(u - dw * 0.55, z + h * 0.88)} b={P(u + dw * 0.55, z + h * 0.88)} c={P(u - dw * 0.55, z + h * 0.6)} fill="url(#iw-glass)" />
      <circle cx={knob[0]} cy={knob[1]} r={1.9} fill={FRAME} />
      <FaceFill a={P(u - dw - fr, z + h + fr)} b={P(u + dw + fr, z + h + fr)} c={P(u - dw - fr, z + h - 0.08)} fill="url(#iw-eave)" />
      {z - zg > 0.004 ? <Prism poly={pad(dw + 0.05, 0.1)} z0={zg} z1={z} top={shade(C.stone, 1.06)} side={C.stone} rim={false} ao={false} soft={false} /> : null}
      <Prism poly={pad(dw + 0.065, 0.12)} z0={z + h + fr + 0.005} z1={z + h + fr + 0.04} top={shade(canopy, 1.06)} side={canopy} rim={false} ao={false} soft={false} />
    </g>
  );
};

/** Round attic window on a gable (a disc standing in the wall plane). */
const GableWin: React.FC<{c: V3; ux: number; uy: number; r: number; lit: number; dark?: boolean}> = ({c, ux, uy, r, lit, dark}) => {
  const fc = dark ? shade(FRAME, 0.8) : FRAME;
  const g = mix(dark ? shade(C.glass, 0.78) : C.glass, C.window, lit);
  const P = (a: number, rr: number) => iso(c[0] + ux * Math.cos(a) * rr, c[1] + uy * Math.cos(a) * rr, c[2] + Math.sin(a) * rr);
  return (
    <g>
      <path d={q(discPts(c, ux, uy, r * 1.34, 20))} fill={fc} />
      <path d={q(discPts(c, ux, uy, r, 20))} fill={g} />
      <path d={seg(P(0, r), P(Math.PI, r)) + seg(P(Math.PI / 2, r), P(-Math.PI / 2, r))} stroke={fc} strokeWidth={1.6} />
    </g>
  );
};

// ---- roofs ---------------------------------------------------------------------------------------------------
/** Gable roof geometry: ridge height, ridge z, slope, eave z (the eaves continue the slope past the walls). */
export const roofGeom = (x0: number, y0: number, x1: number, y1: number, zh: number, ridge: 'x' | 'y', pitch = 0.42, o = 0.1) => {
  const span = ridge === 'x' ? y1 - y0 : x1 - x0;
  const rh = span * pitch, sl = rh / (span / 2);
  return {rh, zr: zh + rh, sl, ze: zh - o * sl};
};
const chimneyBox = (x0: number, y0: number, x1: number, y1: number, zh: number, pitch = 0.42) => {
  const {zr, sl} = roofGeom(x0, y0, x1, y1, zh, 'x', pitch);
  const ym = (y0 + y1) / 2, cx0 = x0 + (x1 - x0) * 0.2, cx1 = cx0 + 0.15, cy0 = ym - 0.27, cy1 = ym - 0.12;
  return {cx0, cx1, cy0, cy1, zb: zr - (ym - (cy0 + cy1) / 2) * sl, zc: zr + 0.15};
};
/** Where a house chimney's top is (for the smoke). Chimneys sit on the back slope of an 'x'-ridge roof. */
export const chimneyTop = (x0: number, y0: number, x1: number, y1: number, zh: number): V3 => {
  const b = chimneyBox(x0, y0, x1, y1, zh);
  return [(b.cx0 + b.cx1) / 2, (b.cy0 + b.cy1) / 2, b.zc + 0.05];
};

type RoofP = {x0: number; y0: number; x1: number; y1: number; zh: number; ridge: 'x' | 'y'; roof: string; wall: string; trim?: string; pitch?: number; lit?: number; chimney?: boolean; gableWin?: boolean; hayloft?: boolean};
/**
 * A gable roof with real thickness: overhanging eaves that continue the slope, white fascia and barge boards, tile
 * rows, a ridge cap, the gable wall under it (with a round attic window or a hayloft door) and an optional chimney.
 */
export const Roof: React.FC<RoofP> = ({x0, y0, x1, y1, zh, ridge, roof, wall, trim = FRAME, pitch = 0.42, lit = 0, chimney = false, gableWin = false, hayloft = false}) => {
  const o = 0.1, t = 0.065;
  const {rh, zr, ze} = roofGeom(x0, y0, x1, y1, zh, ridge, pitch, o);
  const X0 = x0 - o, X1 = x1 + o, Y0 = y0 - o, Y1 = y1 + o;
  const cap = (a: V2, b: V2) => (
    <>
      <path d={seg(a, b)} stroke={shade(roof, 0.72)} strokeWidth={3.4} strokeLinecap="round" />
      <path d={seg([a[0], a[1] - 1], [b[0], b[1] - 1])} stroke={shade(roof, 1.32)} strokeWidth={1.2} strokeLinecap="round" />
    </>
  );
  if (ridge === 'x') {
    const ym = (y0 + y1) / 2;
    const back = shade(roof, 0.86), front = shade(roof, 1.03);
    const rows = (fs: number[], yE: number) => fs.map((f) => seg(iso(X0, ym + f * (yE - ym), zr + f * (ze - zr)), iso(X1, ym + f * (yE - ym), zr + f * (ze - zr)))).join('');
    const frontQ: V2[] = [iso(X0, ym, zr), iso(X1, ym, zr), iso(X1, Y1, ze), iso(X0, Y1, ze)];
    const ch = chimney ? chimneyBox(x0, y0, x1, y1, zh, pitch) : null;
    return (
      <g>
        <path d={q([iso(x1, y0, zh), iso(x1, y1, zh), iso(x1, ym, zr)])} fill={mix(shade(wall, 0.72), '#FFFFFF', 0.12)} />
        {gableWin ? <GableWin c={[x1 + 0.004, ym, zh + rh * 0.4]} ux={0} uy={1} r={rh * 0.2} lit={lit} dark /> : null}
        <path d={q([iso(X0, Y0, ze), iso(X1, Y0, ze), iso(X1, ym, zr), iso(X0, ym, zr)])} fill={back} />
        <path d={rows([0.36, 0.7], Y0)} stroke={shade(back, 0.9)} strokeWidth={1.4} />
        {ch ? (
          <g>
            <Prism poly={roundRect(ch.cx0, ch.cy0, ch.cx1, ch.cy1)} z0={ch.zb} z1={ch.zc} top={C.navy} side="#D9785A" rim={false} ao={false} />
            <Prism poly={roundRect(ch.cx0 - 0.022, ch.cy0 - 0.022, ch.cx1 + 0.022, ch.cy1 + 0.022)} z0={ch.zc} z1={ch.zc + 0.035} top={shade(C.stone, 1.05)} side={C.stone} rim={false} ao={false} soft={false} />
            <path d={q(topFace(roundRect(ch.cx0 + 0.025, ch.cy0 + 0.025, ch.cx1 - 0.025, ch.cy1 - 0.025), ch.zc + 0.036))} fill="#3A3D80" />
          </g>
        ) : null}
        <path d={q(frontQ)} fill={front} />
        <FaceFill a={frontQ[0]} b={frontQ[1]} c={frontQ[3]} fill="url(#iw-wall)" />
        <path d={rows([0.2, 0.4, 0.6, 0.8], Y1)} stroke={shade(front, 0.86)} strokeWidth={1.6} />
        <path d={q([iso(X0, Y1, ze), iso(X1, Y1, ze), iso(X1, Y1, ze - t), iso(X0, Y1, ze - t)])} fill={trim} />
        <path d={q([iso(X1, Y0, ze), iso(X1, ym, zr), iso(X1, Y1, ze), iso(X1, Y1, ze - t), iso(X1, ym, zr - t), iso(X1, Y0, ze - t)])} fill={shade(trim, 0.8)} />
        {cap(iso(X0, ym, zr), iso(X1, ym, zr))}
      </g>
    );
  }
  const xm = (x0 + x1) / 2;
  const left = shade(roof, 1.07), right = shade(roof, 0.8);
  const rows = (fs: number[], xE: number) => fs.map((f) => seg(iso(xm + f * (xE - xm), Y0, zr + f * (ze - zr)), iso(xm + f * (xE - xm), Y1, zr + f * (ze - zr)))).join('');
  const hx0 = xm - 0.13, hx1 = xm + 0.13, hz0 = zh + 0.035, hz1 = zh + Math.min(0.25, rh * 0.58);
  const HP = (u: number, zz: number) => wallPt('y', y1 + 0.006, u, zz);
  return (
    <g>
      <path d={q([iso(x0, y1, zh), iso(x1, y1, zh), iso(xm, y1, zr)])} fill={mix(shade(wall, 0.93), '#FFFFFF', 0.12)} />
      {gableWin ? <GableWin c={[xm, y1 + 0.004, zh + rh * 0.4]} ux={1} uy={0} r={rh * 0.2} lit={lit} /> : null}
      {hayloft ? (
        <g>
          <path d={q(wallQuad('y', y1 + 0.005, hx0 - 0.03, hx1 + 0.03, hz0 - 0.03, hz1 + 0.03))} fill={FRAME} />
          <path d={q(wallQuad('y', y1 + 0.006, hx0, hx1, hz0, hz1))} fill={shade(wall, 0.6)} />
          <path d={seg(HP(hx0, hz0), HP(hx1, hz1)) + seg(HP(hx0, hz1), HP(hx1, hz0))} stroke={FRAME} strokeWidth={2.4} strokeLinecap="round" />
        </g>
      ) : null}
      <path d={q([iso(xm, Y0, zr), iso(xm, Y1, zr), iso(X0, Y1, ze), iso(X0, Y0, ze)])} fill={left} />
      <FaceFill a={iso(xm, Y0, zr)} b={iso(xm, Y1, zr)} c={iso(X0, Y0, ze)} fill="url(#iw-wall)" />
      <path d={rows([0.3, 0.6], X0)} stroke={shade(left, 0.9)} strokeWidth={1.4} />
      <path d={q([iso(xm, Y0, zr), iso(X1, Y0, ze), iso(X1, Y1, ze), iso(xm, Y1, zr)])} fill={right} />
      <FaceFill a={iso(xm, Y0, zr)} b={iso(xm, Y1, zr)} c={iso(X1, Y0, ze)} fill="url(#iw-wall)" />
      <path d={rows([0.2, 0.4, 0.6, 0.8], X1)} stroke={shade(right, 0.86)} strokeWidth={1.6} />
      <path d={q([iso(X1, Y0, ze), iso(X1, Y1, ze), iso(X1, Y1, ze - t), iso(X1, Y0, ze - t)])} fill={shade(trim, 0.8)} />
      <path d={q([iso(X0, Y1, ze), iso(xm, Y1, zr), iso(X1, Y1, ze), iso(X1, Y1, ze - t), iso(xm, Y1, zr - t), iso(X0, Y1, ze - t)])} fill={trim} />
      {cap(iso(xm, Y0, zr), iso(xm, Y1, zr))}
    </g>
  );
};

// ---- buildings -------------------------------------------------------------------------------------------------
export type HouseProps = {x: number; y: number; z: number; w: number; d: number; h: number; roof?: string; wall?: string; ridge?: 'x' | 'y'; lit?: number; door?: boolean; wins?: number; chimney?: boolean; doorColor?: string};
/**
 * A little house: stone plinth, walls (three tones + face gradient + occlusion), framed windows with flower boxes,
 * a door with a canopy and a step, the shadow of the eaves on the wall, and a gable roof. Footprint centred on (x, y).
 */
export const House: React.FC<HouseProps> = ({x, y, z, w, d, h, roof = C.roof, wall = C.wall, ridge = 'x', lit = 0, door = true, wins = 2, chimney = false, doorColor}) => {
  const x0 = x - w / 2, x1 = x + w / 2, y0 = y - d / 2, y1 = y + d / 2, zh = z + h, pz = z + 0.06;
  const eave =
    ridge === 'x' ? (
      <FaceFill a={iso(x0, y1 + 0.004, zh)} b={iso(x1, y1 + 0.004, zh)} c={iso(x0, y1 + 0.004, zh - 0.17)} fill="url(#iw-eave)" />
    ) : (
      <FaceFill a={iso(x1 + 0.004, y0, zh)} b={iso(x1 + 0.004, y1, zh)} c={iso(x1 + 0.004, y0, zh - 0.17)} fill="url(#iw-eave)" />
    );
  return (
    <g>
      <Prism poly={roundRect(x0 - 0.035, y0 - 0.035, x1 + 0.035, y1 + 0.035)} z0={z} z1={pz} top={shade(C.stone, 1.04)} side={C.stone} rim={false} soft={false} />
      <Prism poly={roundRect(x0, y0, x1, y1)} z0={pz} z1={zh} top={wall} rim={false} />
      {winSpecs({x, y, z, w, d, h, wins, door}).map((sp, i) => (
        <Win key={i} sp={sp} lit={lit} flowers={sp.face === 'y'} />
      ))}
      {door ? <Door face="y" plane={y1} u={x0 + w / (wins + 1)} zg={z} z={pz} h={Math.min(0.36, h * 0.58)} color={doorColor ?? mix(C.teal, C.navy, 0.3)} canopy={roof} /> : null}
      {eave}
      <Roof x0={x0} y0={y0} x1={x1} y1={y1} zh={zh} ridge={ridge} roof={roof} wall={wall} lit={lit} chimney={chimney && ridge === 'x'} gableWin />
    </g>
  );
};

const BARN_RED = '#E4553F';
const BARN_ROOF = '#5C6496';
/** The barn's two windows on its shaded side (shared with the dusk glow). */
export const barnWins = (x: number, y: number, z: number, w: number, d: number, h: number): WinSpec[] =>
  [1, 2].map((k) => {
    const u = y - d / 2 + (k / 3) * d;
    return {face: 'x' as const, plane: x + w / 2, u0: u - 0.09, u1: u + 0.09, z0: z + h * 0.46, z1: z + h * 0.46 + 0.2};
  });
/** A red barn: board siding, white corner trims, a big double door with X braces under the gable, a hayloft door. */
export const Barn: React.FC<{x: number; y: number; z: number; w: number; d: number; h: number; lit?: number}> = ({x, y, z, w, d, h, lit = 0}) => {
  const x0 = x - w / 2, x1 = x + w / 2, y0 = y - d / 2, y1 = y + d / 2, zh = z + h, pz = z + 0.06;
  const ny = (n: number, a: number, b: number) => Array.from({length: n}, (_, i) => a + ((i + 1) / (n + 1)) * (b - a));
  const boardsY = ny(Math.round(w / 0.09), x0, x1).map((u) => seg(iso(u, y1 + 0.003, pz), iso(u, y1 + 0.003, zh))).join('');
  const boardsX = ny(Math.round(d / 0.09), y0, y1).map((u) => seg(iso(x1 + 0.003, u, pz), iso(x1 + 0.003, u, zh))).join('');
  const dx0 = x - 0.25, dx1 = x + 0.25, dz1 = pz + Math.min(0.5, h * 0.62);
  const D = (u: number, zz: number) => wallPt('y', y1 + 0.007, u, zz);
  return (
    <g>
      <Prism poly={roundRect(x0 - 0.035, y0 - 0.035, x1 + 0.035, y1 + 0.035)} z0={z} z1={pz} top={shade(C.stone, 1.04)} side={C.stone} rim={false} soft={false} />
      <Prism poly={roundRect(x0, y0, x1, y1)} z0={pz} z1={zh} top={BARN_RED} rim={false} />
      <path d={boardsY} stroke={shade(BARN_RED, 0.84)} strokeWidth={1.2} />
      <path d={boardsX} stroke={shade(BARN_RED, 0.62)} strokeWidth={1.2} />
      {[wallQuad('y', y1 + 0.004, x0, x0 + 0.05, pz, zh), wallQuad('y', y1 + 0.004, x1 - 0.05, x1, pz, zh)].map((p, i) => <path key={'ty' + i} d={q(p)} fill={FRAME} />)}
      {[wallQuad('x', x1 + 0.004, y0, y0 + 0.05, pz, zh), wallQuad('x', x1 + 0.004, y1 - 0.05, y1, pz, zh)].map((p, i) => <path key={'tx' + i} d={q(p)} fill={shade(FRAME, 0.8)} />)}
      <path d={q(wallQuad('y', y1 + 0.005, dx0 - 0.035, dx1 + 0.035, pz, dz1 + 0.035))} fill={FRAME} />
      <path d={q(wallQuad('y', y1 + 0.006, dx0, dx1, pz, dz1))} fill={shade(BARN_RED, 0.8)} />
      <path
        d={seg(D(dx0, pz), D(x, dz1)) + seg(D(dx0, dz1), D(x, pz)) + seg(D(x, pz), D(dx1, dz1)) + seg(D(x, dz1), D(dx1, pz)) + seg(D(x, pz), D(x, dz1))}
        stroke={FRAME}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      {barnWins(x, y, z, w, d, h).map((sp, i) => <Win key={i} sp={sp} lit={lit} />)}
      <FaceFill a={iso(x1 + 0.004, y0, zh)} b={iso(x1 + 0.004, y1, zh)} c={iso(x1 + 0.004, y0, zh - 0.17)} fill="url(#iw-eave)" />
      <Roof x0={x0} y0={y0} x1={x1} y1={y1} zh={zh} ridge="y" roof={BARN_ROOF} wall={BARN_RED} lit={lit} hayloft />
    </g>
  );
};

/** Vertical cylinder (silo, tank). Side shading comes from a gradient overlay; a dome gets a soft highlight. */
export const Cylinder: React.FC<{x: number; y: number; z: number; r: number; h: number; color: string; dome?: string}> = ({x, y, z, r, h, color, dome}) => {
  const top = iso(x, y, z + h), bot = iso(x, y, z), rx = r * S * 1.2247, ry = r * S * 0.7071;
  const body = `M${bot[0] - rx} ${bot[1]}L${top[0] - rx} ${top[1]}L${top[0] + rx} ${top[1]}L${bot[0] + rx} ${bot[1]}A${rx} ${ry} 0 0 1 ${bot[0] - rx} ${bot[1]}Z`;
  const domeD = `M${top[0] - rx} ${top[1]}A${rx} ${rx * 0.9} 0 0 1 ${top[0] + rx} ${top[1]}A${rx} ${ry} 0 0 1 ${top[0] - rx} ${top[1]}Z`;
  return (
    <g>
      <path d={body} fill={color} />
      <path d={body} fill="url(#iw-cyl)" />
      {dome ? (
        <>
          <path d={domeD} fill={dome} />
          <path d={domeD} fill="url(#iw-cyl)" />
          <ellipse cx={top[0] - rx * 0.36} cy={top[1] - rx * 0.5} rx={rx * 0.26} ry={rx * 0.16} fill="#FFFFFF" opacity={0.38} />
        </>
      ) : (
        <ellipse cx={top[0]} cy={top[1]} rx={rx} ry={ry} fill={shade(color, 1.1)} />
      )}
    </g>
  );
};

/** A grain silo: banded cylinder, domed cap, a ladder up its lit side. */
export const Silo: React.FC<{x: number; y: number; z: number; r: number; h: number; color?: string; dome?: string}> = ({x, y, z, r, h, color = '#F2E6D6', dome = C.coral}) => {
  const rx = r * S * 1.2247, ry = r * S * 0.7071;
  const rings = [0.18, 0.36, 0.54, 0.72, 0.9]
    .map((t) => {
      const c = iso(x, y, z + h * t);
      return `M${f2(c[0] - rx)} ${f2(c[1])}A${f2(rx)} ${f2(ry)} 0 0 0 ${f2(c[0] + rx)} ${f2(c[1])}`;
    })
    .join('');
  const nx = -0.35, ny = 0.937, tx = 0.937, ty = 0.35;
  const L = (off: number, zz: number) => iso(x + (r + 0.01) * nx + tx * off, y + (r + 0.01) * ny + ty * off, zz);
  let ladder = seg(L(-0.045, z + 0.08), L(-0.045, z + h)) + seg(L(0.045, z + 0.08), L(0.045, z + h));
  for (let zz = z + 0.14; zz < z + h - 0.02; zz += 0.085) ladder += seg(L(-0.045, zz), L(0.045, zz));
  return (
    <g>
      <Cylinder x={x} y={y} z={z} r={r} h={h} color={color} dome={dome} />
      <path d={rings} stroke={shade(color, 0.8)} strokeWidth={1.7} fill="none" />
      <path d={ladder} stroke={shade(color, 0.5)} strokeWidth={1.7} strokeLinecap="round" />
    </g>
  );
};

// ---- plants ----------------------------------------------------------------------------------------------------
/** Canopy palettes: shade, body, light. */
export const TREE_COL = {
  leaf: ['#2A8A5C', '#3DB077', '#7AD69A'],
  green: ['#38894F', '#4DAE62', '#8BD27A'],
  teal: ['#1C978E', '#2CC0B2', '#7EE0D4'],
  yellow: ['#DE942A', '#FDBE3B', '#FFE28A'],
};
export type TreeColor = keyof typeof TREE_COL;
/**
 * A round tree with a layered canopy: a shaded silhouette, a body offset towards the light (so a dark rim stays on the
 * bottom right) and highlight clusters on the top left. Trunk is a little prism; a tight contact shadow at the foot.
 */
export const Tree: React.FC<{x: number; y: number; z: number; s?: number; color?: TreeColor; grow?: number; sway?: number}> = ({x, y, z, s = 1, color = 'leaf', grow = 1, sway = 0}) => {
  if (grow <= 0.001) return null;
  const [dk, md, lt] = TREE_COL[color];
  const foot = iso(x, y, z), th = 0.3 * s, R = 0.34 * s * S;
  const c = iso(x, y, z + th + 0.34 * s * 0.85);
  const tt = iso(x, y, z + th);
  const lobes: [number, number, number][] = [[0, 0, 1], [-0.52, 0.22, 0.66], [0.52, 0.18, 0.64], [0.02, -0.46, 0.72]];
  return (
    <g transform={about(foot, grow)}>
      <ellipse cx={foot[0] + R * 0.1} cy={foot[1] + 0.5} rx={R * 0.5} ry={R * 0.2} fill={C.navy} opacity={0.24} />
      <Prism poly={roundRect(x - 0.045 * s, y - 0.045 * s, x + 0.045 * s, y + 0.045 * s)} z0={z} z1={z + th + 0.12} top={C.wood} rim={false} ao={false} soft={false} />
      <g transform={`rotate(${sway.toFixed(2)} ${tt[0].toFixed(2)} ${tt[1].toFixed(2)})`}>
        {lobes.map(([dx, dy, rr], i) => <circle key={'d' + i} cx={c[0] + dx * R} cy={c[1] + dy * R} r={rr * R} fill={dk} />)}
        {lobes.map(([dx, dy, rr], i) => <circle key={'m' + i} cx={c[0] + dx * R * 0.92 - R * 0.11} cy={c[1] + dy * R * 0.92 - R * 0.13} r={rr * R * 0.84} fill={md} />)}
        <circle cx={c[0] - R * 0.3} cy={c[1] - R * 0.56} r={R * 0.4} fill={lt} />
        <circle cx={c[0] - R * 0.66} cy={c[1] - R * 0.02} r={R * 0.27} fill={lt} />
        <circle cx={c[0] - R * 0.42} cy={c[1] - R * 0.7} r={R * 0.13} fill="#FFFFFF" opacity={0.35} />
      </g>
    </g>
  );
};

/** Pine: three stacked cones with rounded skirts, each split into a lit and a shaded half. */
export const Pine: React.FC<{x: number; y: number; z: number; s?: number; grow?: number}> = ({x, y, z, s = 1, grow = 1}) => {
  if (grow <= 0.001) return null;
  const foot = iso(x, y, z), W = 0.3 * s * S, H = 0.46 * s * S, cx = foot[0];
  const lit = '#4FAE63', dark = '#2E7C4B';
  const tier = (by: number, w: number, h: number, k: number) => (
    <g key={k}>
      <path d={`M${f2(cx - w)} ${f2(by)}Q${f2(cx - w * 0.45)} ${f2(by + w * 0.34)} ${f2(cx)} ${f2(by + w * 0.36)}L${f2(cx)} ${f2(by - h)}Z`} fill={lit} />
      <path d={`M${f2(cx + w)} ${f2(by)}Q${f2(cx + w * 0.45)} ${f2(by + w * 0.34)} ${f2(cx)} ${f2(by + w * 0.36)}L${f2(cx)} ${f2(by - h)}Z`} fill={dark} />
      <path d={`M${f2(cx - w * 0.62)} ${f2(by - h * 0.28)}L${f2(cx - w * 0.12)} ${f2(by - h * 0.8)}`} stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={2} strokeLinecap="round" />
    </g>
  );
  const b0 = foot[1] - 0.13 * S * s;
  return (
    <g transform={about(foot, grow)}>
      <ellipse cx={foot[0] + W * 0.12} cy={foot[1] + 0.5} rx={W * 0.55} ry={W * 0.22} fill={C.navy} opacity={0.24} />
      <rect x={cx - 2.6 * s} y={foot[1] - 0.16 * S * s} width={5.2 * s} height={0.16 * S * s} fill={shade(C.wood, 0.9)} />
      {tier(b0, W, H, 0)}
      {tier(b0 - H * 0.42, W * 0.78, H * 0.88, 1)}
      {tier(b0 - H * 0.8, W * 0.56, H * 0.78, 2)}
    </g>
  );
};

/** A small round bush (three lobes, lit from the top left). */
export const Bush: React.FC<{x: number; y: number; z: number; s?: number; color?: TreeColor; grow?: number}> = ({x, y, z, s = 1, color = 'leaf', grow = 1}) => {
  if (grow <= 0.001) return null;
  const [dk, md, lt] = TREE_COL[color];
  const foot = iso(x, y, z), R = 0.13 * s * S, c: V2 = [foot[0], foot[1] - R * 0.7];
  return (
    <g transform={about(foot, grow)}>
      <ellipse cx={foot[0] + R * 0.15} cy={foot[1] + 0.5} rx={R * 1.2} ry={R * 0.45} fill={C.navy} opacity={0.2} />
      <circle cx={c[0] - R * 0.55} cy={c[1] + R * 0.12} r={R * 0.72} fill={dk} />
      <circle cx={c[0] + R * 0.55} cy={c[1] + R * 0.12} r={R * 0.72} fill={dk} />
      <circle cx={c[0]} cy={c[1] - R * 0.2} r={R * 0.9} fill={dk} />
      <circle cx={c[0] - R * 0.62} cy={c[1] - R * 0.02} r={R * 0.58} fill={md} />
      <circle cx={c[0] - R * 0.1} cy={c[1] - R * 0.34} r={R * 0.72} fill={md} />
      <circle cx={c[0] - R * 0.36} cy={c[1] - R * 0.62} r={R * 0.32} fill={lt} />
    </g>
  );
};

// ---- street furniture --------------------------------------------------------------------------------------------
/** Where a street lamp's bulb hangs: its arm reaches over the road, towards -y ('y') or towards +x ('x'). */
export const lampHead = (x: number, y: number, z: number, g = 1, dir: 'x' | 'y' = 'y'): V3 => (dir === 'y' ? [x, y - 0.15 * g, z + 0.66 * g] : [x + 0.15 * g, y, z + 0.66 * g]);
/** Street lamp: base, pole, curved arm, hood and bulb (the bulb warms up as lit -> 1). */
export const Lamp: React.FC<{x: number; y: number; z: number; g?: number; lit?: number; dir?: 'x' | 'y'}> = ({x, y, z, g = 1, lit = 0, dir = 'y'}) => {
  const b = iso(x, y, z), top = iso(x, y, z + 0.7 * g), H = iso(...lampHead(x, y, z, g, dir)), pole = '#464A84';
  const mid = dir === 'y' ? iso(x, y - 0.06 * g, z + 0.74 * g) : iso(x + 0.06 * g, y, z + 0.74 * g);
  return (
    <g>
      <ellipse cx={b[0] + 1.5} cy={b[1] + 0.5} rx={5} ry={2.2} fill={C.navy} opacity={0.26} />
      <path d={seg(b, iso(x, y, z + 0.06 * g))} stroke={pole} strokeWidth={5} strokeLinecap="round" />
      <path d={seg(b, top)} stroke={pole} strokeWidth={2.8} strokeLinecap="round" />
      <path d={`M${f2(top[0])} ${f2(top[1])}Q${f2(mid[0])} ${f2(mid[1])} ${f2(H[0])} ${f2(H[1] - 2.5 * g)}`} stroke={pole} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d={`M${f2(H[0] - 5.5 * g)} ${f2(H[1])}Q${f2(H[0])} ${f2(H[1] - 7 * g)} ${f2(H[0] + 5.5 * g)} ${f2(H[1])}Z`} fill={pole} />
      <ellipse cx={H[0]} cy={H[1] + 0.6 * g} rx={3.6 * g} ry={1.9 * g} fill={mix('#FFF3DA', '#FFE7A0', lit)} />
    </g>
  );
};

/** A picket or rail fence from a to b (same z): posts every `step`, two rails. Strokes scale with the world. */
export const Fence: React.FC<{a: V3; b: V3; h?: number; color?: string; step?: number}> = ({a, b, h = 0.17, color = FRAME, step = 0.1}) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.round(len / step));
  const z = a[2];
  const posts = Array.from({length: n + 1}, (_, i) => {
    const px = a[0] + ((b[0] - a[0]) * i) / n, py = a[1] + ((b[1] - a[1]) * i) / n;
    return seg(iso(px, py, z), iso(px, py, z + h));
  }).join('');
  const rail = (zz: number) => seg(iso(a[0], a[1], z + zz), iso(b[0], b[1], z + zz));
  return (
    <g>
      <path d={rail(h * 0.38) + rail(h * 0.8)} stroke={shade(color, 0.76)} strokeWidth={1.9} strokeLinecap="round" />
      <path d={posts} stroke={color} strokeWidth={2.7} strokeLinecap="round" />
    </g>
  );
};

/** A wooden crate: planked box with a framed face and a diagonal brace on every visible side. */
export const Crate: React.FC<{x: number; y: number; z: number; s?: number; a?: number; color?: string}> = ({x, y, z, s = 0.22, a = 0, color = C.crate}) => {
  const poly = turnedRect(x, y, s, s, a);
  const ink = shade(color, 0.66);
  const inset = (p: V2[], k: number) => {
    const cx = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4, cy = (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4;
    return p.map((pt) => lerp2(pt, [cx, cy], k));
  };
  const lines = sideFaces(poly, z, z + s)
    .map((fc) => {
      const r = inset(fc.p, 0.17);
      return q(r) + seg(r[0], r[2]);
    })
    .join('');
  return (
    <g>
      <Prism poly={poly} z0={z} z1={z + s} top={shade(color, 1.1)} side={color} ao={false} soft={false} />
      <path d={lines} stroke={ink} strokeWidth={1.3} strokeLinejoin="round" fill="none" />
      <path d={q(inset(topFace(poly, z + s), 0.17))} stroke={ink} strokeWidth={1.2} fill="none" opacity={0.7} />
    </g>
  );
};

// ---- vehicles ----------------------------------------------------------------------------------------------------
/** Where a truck's exhaust pipe is (behind it, on its left side), for the puffs. */
export const exhaustAt = (x: number, y: number, a: number): V2 => [x + Math.cos(a) * -0.5 - Math.sin(a) * -0.12, y + Math.sin(a) * -0.5 + Math.cos(a) * -0.12];
/**
 * A little truck along heading `a` (radians, 0 = +x): chassis, a cab with windscreen, side window, grille and
 * headlights, and either a wooden flatbed with crates ('flat') or a box body with a stripe ('box'). Wheels are discs
 * standing in the truck's plane with a bolt that turns as it rolls (roll = distance / radius).
 */
export const Truck: React.FC<{x: number; y: number; z: number; a: number; cab?: string; kind?: 'flat' | 'box'; crates?: number; roll?: number; box?: string; stripe?: string}> = ({
  x, y, z, a, cab = C.yellow, kind = 'flat', crates = 2, roll = 0, box = '#FFF8F0', stripe = C.coral,
}) => {
  const ux = Math.cos(a), uy = Math.sin(a);
  const W = (u: number, v: number): V2 => [x + ux * u - uy * v, y + uy * u + ux * v];
  const P = (u: number, v: number, zz: number) => iso(...W(u, v), z + zz);
  const rect = (u0: number, u1: number, v0: number, v1: number): V2[] => [W(u1, v1), W(u0, v1), W(u0, v0), W(u1, v0)];
  const frontVis = ux + uy > 0;
  const near = ux - uy > 0 ? 1 : -1;
  const fFront = (uy - ux + 1) / 2, fSide = near > 0 ? (ux + uy + 1) / 2 : (-ux - uy + 1) / 2;
  const R = 0.085;
  const wheel = (u: number, side: number, k: string) => {
    const vo = side * 0.215, vi = side * 0.155;
    const hc: V3 = [...W(u, vo + side * 0.004), z + R];
    const th = Math.PI / 2 - roll;
    const bolt = iso(hc[0] + ux * Math.cos(th) * R * 0.3, hc[1] + uy * Math.cos(th) * R * 0.3, hc[2] + Math.sin(th) * R * 0.3);
    return (
      <g key={k}>
        <path d={q(discPts([...W(u, vi), z + R], ux, uy, R, 16))} fill="#25275A" />
        <path d={q(discPts([...W(u, vo), z + R], ux, uy, R, 16))} fill="#33366E" />
        <path d={q(discPts(hc, ux, uy, R * 0.52, 12))} fill="#DCE4EE" />
        <circle cx={bolt[0]} cy={bolt[1]} r={1.9} fill="#33366E" />
      </g>
    );
  };
  const glass = (pts: V2[], f: number, k: string) => (
    <g key={k}>
      <FaceFill a={pts[3]} b={pts[2]} c={pts[0]} fill="url(#iw-glass)" />
      {f < 0.98 ? <path d={q(pts)} fill={C.navy} opacity={(1 - f) * 0.24} /> : null}
    </g>
  );
  const uF = 0.47, uB = -0.47;
  // cab + its face details
  const cabEl = (
    <g key="cab">
      <Prism poly={rect(0.13, uF, -0.21, 0.21)} z0={z + 0.135} z1={z + 0.42} top={shade(cab, 1.08)} side={cab} />
      {frontVis ? (
        <>
          {glass([P(uF + 0.004, -0.16, 0.27), P(uF + 0.004, 0.16, 0.27), P(uF + 0.004, 0.16, 0.385), P(uF + 0.004, -0.16, 0.385)], fFront, 'ws')}
          <path d={q([P(uF + 0.005, -0.08, 0.16), P(uF + 0.005, 0.08, 0.16), P(uF + 0.005, 0.08, 0.235), P(uF + 0.005, -0.08, 0.235)])} fill={shade(cab, 0.62)} />
          {[-1, 1].map((sd) => (
            <path key={sd} d={q([P(uF + 0.005, sd * 0.125, 0.175), P(uF + 0.005, sd * 0.185, 0.175), P(uF + 0.005, sd * 0.185, 0.225), P(uF + 0.005, sd * 0.125, 0.225)])} fill="#FFF6D2" />
          ))}
          <path d={q([P(uF + 0.006, -0.21, 0.135), P(uF + 0.006, 0.21, 0.135), P(uF + 0.006, 0.21, 0.165), P(uF + 0.006, -0.21, 0.165)])} fill="#3A3D80" />
        </>
      ) : null}
      {glass([P(0.2, near * 0.214, 0.27), P(0.4, near * 0.214, 0.27), P(0.4, near * 0.214, 0.385), P(0.2, near * 0.214, 0.385)], fSide, 'sw')}
      <path d={seg(P(0.165, near * 0.214, 0.16), P(0.165, near * 0.214, 0.39))} stroke={shade(cab, 0.7)} strokeWidth={1.2} />
    </g>
  );
  const cargo: React.ReactNode[] = [];
  if (kind === 'box') {
    cargo.push(<Prism key="box" poly={rect(uB, 0.1, -0.22, 0.22)} z0={z + 0.135} z1={z + 0.5} top={shade(box, 1.02)} side={box} />);
    cargo.push(<path key="st" d={q([P(uB + 0.02, near * 0.224, 0.29), P(0.08, near * 0.224, 0.29), P(0.08, near * 0.224, 0.35), P(uB + 0.02, near * 0.224, 0.35)])} fill={near > 0 ? stripe : shade(stripe, 0.8)} />);
    if (!frontVis) {
      cargo.push(<path key="rd" d={seg(P(uB - 0.004, 0, 0.16), P(uB - 0.004, 0, 0.48))} stroke={shade(box, 0.7)} strokeWidth={1.4} />);
    }
  } else {
    const railV = (side: number): [number, number] => (side > 0 ? [0.185, 0.215] : [-0.215, -0.185]);
    const rail = (side: number, k: string) => {
      const [v0, v1] = railV(side);
      return <Prism key={k} poly={rect(uB, 0.12, v0, v1)} z0={z + 0.19} z1={z + 0.27} top={shade(C.wood, 1.12)} side={C.wood} rim={false} ao={false} soft={false} />;
    };
    cargo.push(<Prism key="bed" poly={rect(uB, 0.12, -0.215, 0.215)} z0={z + 0.135} z1={z + 0.19} top={shade(C.wood, 1.16)} side={shade(C.wood, 0.92)} rim={false} ao={false} />);
    cargo.push(rail(-near, 'rf'));
    const cr = Array.from({length: crates}, (_, i) => {
      const [cx, cy] = W(-0.3 + i * 0.24, 0);
      return {d: cx + cy, el: <Crate key={'c' + i} x={cx} y={cy} z={z + 0.19} s={0.2} a={a} />};
    }).sort((p1, p2) => p1.d - p2.d);
    cr.forEach((c) => cargo.push(c.el));
    cargo.push(rail(near, 'rn'));
    cargo.push(<Prism key="rb" poly={rect(uB, uB + 0.03, -0.215, 0.215)} z0={z + 0.19} z1={z + 0.27} top={shade(C.wood, 1.12)} side={C.wood} rim={false} ao={false} soft={false} />);
  }
  const cargoEl = <g key="cargo">{cargo}</g>;
  return (
    <g>
      {wheel(-0.27, -near, 'w0')}
      {wheel(0.3, -near, 'w1')}
      <Prism poly={rect(-0.47, 0.47, -0.19, 0.19)} z0={z + 0.075} z1={z + 0.14} top="#4A4E86" side="#3A3D80" rim={false} ao={false} soft={false} />
      {wheel(-0.27, near, 'w2')}
      {wheel(0.3, near, 'w3')}
      {frontVis ? [cargoEl, cabEl] : [cabEl, cargoEl]}
    </g>
  );
};

/** Dust puff when something lands: soft cream puffs roll outward and fade. p 0..1. */
export const Dust: React.FC<{x: number; y: number; z: number; w: number; d: number; p: number}> = ({x, y, z, w, d, p}) => {
  if (p <= 0 || p >= 1) return null;
  const n = 8;
  return (
    <g opacity={(1 - p) * 0.95}>
      {Array.from({length: n}, (_, i) => {
        const ang = (i / n) * Math.PI * 2 + 0.4;
        const rx = (w / 2 + 0.1 + p * 0.45) * Math.cos(ang), ry = (d / 2 + 0.1 + p * 0.45) * Math.sin(ang);
        const c = iso(x + rx, y + ry, z + p * 0.12);
        const r = (0.09 + p * 0.1) * S * (0.8 + (i % 3) * 0.15);
        return (
          <g key={i}>
            <circle cx={c[0]} cy={c[1]} r={r} fill="#FFF8EF" />
            <circle cx={c[0] + r * 0.2} cy={c[1] + r * 0.25} r={r * 0.75} fill="#F2E2CD" opacity={0.6} />
          </g>
        );
      })}
    </g>
  );
};

// ---- life --------------------------------------------------------------------------------------------------------
/**
 * Smoke / steam puffs rising from `at`: n puffs on a loop of `period` seconds (pick a period that divides the video
 * length so the loop stays exact). Each puff fades in fast, grows, drifts with the wind and fades out slowly.
 */
export const Smoke: React.FC<{at: V3; sec: number; n?: number; period?: number; rise?: number; size?: number; a?: number; phase?: number}> = ({at, sec, n = 4, period = 2.5, rise = 0.62, size = 1, a = 1, phase = 0}) => {
  if (a <= 0.01) return null;
  return (
    <g opacity={Math.min(1, a)}>
      {Array.from({length: n}, (_, k) => {
        const u = (((sec / period + k / n + phase) % 1) + 1) % 1;
        const p = iso(at[0] + 0.24 * u, at[1] - 0.12 * u, at[2] + rise * u);
        const r = (0.04 + 0.085 * u) * S * size;
        const al = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.12)), 1.3) * 0.88;
        return (
          <g key={k} opacity={al}>
            <circle cx={p[0]} cy={p[1]} r={r} fill="#FFFFFF" />
            <circle cx={p[0] + r * 0.28} cy={p[1] + r * 0.32} r={r * 0.68} fill="#E6E2F0" opacity={0.75} />
          </g>
        );
      })}
    </g>
  );
};

/** A gull seen from below-side: two arched wings; flap -1..1 lifts / drops the wing tips. p = iso point. */
export const Bird: React.FC<{p: V2; s?: number; flap: number; color?: string}> = ({p, s = 1, flap, color = C.navy}) => {
  const w = 11 * s, tip = flap * 5.5 * s, arch = (5.5 - flap * 1.5) * s;
  return (
    <path
      d={`M${f2(p[0] - w)} ${f2(p[1] - tip)}Q${f2(p[0] - w * 0.45)} ${f2(p[1] - arch - tip * 0.4)} ${f2(p[0])} ${f2(p[1])}Q${f2(p[0] + w * 0.45)} ${f2(p[1] - arch - tip * 0.4)} ${f2(p[0] + w)} ${f2(p[1] - tip)}`}
      stroke={color}
      strokeWidth={2.6 * s}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
};

/** Wind turbine: tapered white tower, nacelle, three blades turning in a plane that faces the camera, a red light. */
export const Turbine: React.FC<{x: number; y: number; z: number; h?: number; R?: number; ang: number; light: number; g?: number}> = ({x, y, z, h = 1.9, R = 0.62, ang, light, g = 1}) => {
  if (g <= 0.001) return null;
  const foot = iso(x, y, z), topZ = z + h;
  const t = iso(x, y, topZ);
  const bw = 4.2, tw = 2.2;
  const hub: V3 = [x + 0.075, y + 0.075, topZ + 0.015];
  const e: V3 = [0.7071, -0.7071, 0];
  const blade = (k: number) => {
    const th = ang + (k * Math.PI * 2) / 3;
    const dx = Math.cos(th), dz = Math.sin(th);
    const W = (tt: number, ww: number): V2 => {
      const px = -dz, pz = dx; // perpendicular inside the rotor plane
      return iso(hub[0] + e[0] * (dx * tt * R + px * ww), hub[1] + e[1] * (dx * tt * R + px * ww), hub[2] + dz * tt * R + pz * ww);
    };
    const ts = [0.08, 0.3, 0.55, 0.8, 1];
    const lead = ts.map((tt) => W(tt, 0.055 * Math.pow(1 - tt, 0.7) + 0.008));
    const trail = ts.map((tt) => W(tt, -(0.02 * (1 - tt) + 0.006))).reverse();
    return <path key={k} d={q([...lead, ...trail])} fill="#FFFFFF" stroke="#C5CFDF" strokeWidth={1} strokeLinejoin="round" />;
  };
  const lp = iso(x - 0.02, y - 0.02, topZ + 0.075);
  return (
    <g transform={about(foot, g)}>
      <ellipse cx={foot[0] + 2} cy={foot[1] + 0.5} rx={9} ry={3.6} fill={C.navy} opacity={0.22} />
      <Prism poly={roundRect(x - 0.11, y - 0.11, x + 0.11, y + 0.11)} z0={z} z1={z + 0.05} top={shade(C.stone, 1.05)} side={C.stone} rim={false} soft={false} />
      <path d={`M${f2(foot[0] - bw)} ${f2(foot[1] - 2.8)}L${f2(t[0] - tw)} ${f2(t[1])}L${f2(t[0])} ${f2(t[1])}L${f2(foot[0])} ${f2(foot[1] - 2.8)}Z`} fill="#FFFFFF" />
      <path d={`M${f2(foot[0])} ${f2(foot[1] - 2.8)}L${f2(t[0])} ${f2(t[1])}L${f2(t[0] + tw)} ${f2(t[1])}L${f2(foot[0] + bw)} ${f2(foot[1] - 2.8)}Z`} fill="#D3DBE8" />
      <Prism poly={turnedRect(x, y, 0.22, 0.1, Math.PI / 4)} z0={topZ - 0.045} z1={topZ + 0.06} top="#FFFFFF" side="#EEF2F8" rim={false} ao={false} soft={false} />
      {light > 0.01 ? <circle cx={lp[0]} cy={lp[1]} r={7} fill="#FF6B5E" opacity={0.3 * light} /> : null}
      <circle cx={lp[0]} cy={lp[1]} r={2.4} fill={mix('#B84B44', '#FF5A4D', light)} />
      {[0, 1, 2].map(blade)}
      {(() => {
        const c = iso(...hub);
        return (
          <>
            <circle cx={c[0]} cy={c[1]} r={4.2} fill="#FFFFFF" stroke="#C5CFDF" strokeWidth={1} />
            <circle cx={c[0] - 0.8} cy={c[1] - 0.8} r={1.6} fill="#E3E9F2" />
          </>
        );
      })()}
    </g>
  );
};

/** A little motor boat: two-tone hull with a pointed bow, a deck, a cabin with windows, a foam line at the water. */
export const Boat: React.FC<{x: number; y: number; z: number; a?: number; hull?: string; g?: number; tilt?: number}> = ({x, y, z, a = 0, hull = C.coral, g = 1, tilt = 0}) => {
  if (g <= 0.001) return null;
  const ux = Math.cos(a), uy = Math.sin(a);
  const W = (u: number, v: number): V2 => [x + ux * u - uy * v, y + uy * u + ux * v];
  const poly = (k: number): V2[] => [W(0.46 * k, 0), W(0.22 * k, 0.17 * k), W(-0.42 * k, 0.17 * k), W(-0.42 * k, -0.17 * k), W(0.22 * k, -0.17 * k)];
  const cab: V2[] = [W(0.02, 0.105), W(-0.3, 0.105), W(-0.3, -0.105), W(0.02, -0.105)];
  const foot = iso(x, y, 0);
  const near = ux - uy > 0 ? 1 : -1;
  const sw = [iso(...W(-0.26, near * 0.107), z + 0.16), iso(...W(-0.04, near * 0.107), z + 0.16), iso(...W(-0.04, near * 0.107), z + 0.225), iso(...W(-0.26, near * 0.107), z + 0.225)];
  return (
    <g transform={`${about(foot, g)} rotate(${tilt.toFixed(3)} ${foot[0].toFixed(2)} ${foot[1].toFixed(2)})`}>
      <path d={q(poly(1.12).map(([px, py]) => iso(px, py, 0.003)))} fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeOpacity={0.8} strokeLinejoin="round" />
      <Prism poly={poly(1)} z0={z - 0.02} z1={z + 0.06} top={FRAME} side="#FFF6EC" rim={false} ao={false} soft={false} />
      <Prism poly={poly(1)} z0={z + 0.06} z1={z + 0.11} top={shade('#E8C9A0', 1.06)} side={hull} rim={false} ao={false} />
      <Prism poly={cab} z0={z + 0.11} z1={z + 0.25} top={shade(FRAME, 0.98)} side="#FFF6EC" rim={false} />
      <FaceFill a={sw[3]} b={sw[2]} c={sw[0]} fill="url(#iw-glass)" />
    </g>
  );
};

/** A wooden jetty: posts standing in the water, a planked deck. Deck top at z. */
export const Dock: React.FC<{x0: number; y0: number; x1: number; y1: number; z: number; g?: number}> = ({x0, y0, x1, y1, z, g = 1}) => {
  if (g <= 0.001) return null;
  const xs = [x0 + 0.1, x0 + 0.5, x0 + 0.9, x1 - 0.07].filter((v) => v < x1);
  const post = (px: number, py: number, k: string) => <Prism key={k} poly={roundRect(px - 0.032, py - 0.032, px + 0.032, py + 0.032)} z0={0} z1={z + 0.07} top={shade(C.wood, 1.08)} side={shade(C.wood, 0.86)} rim={false} ao={false} soft={false} />;
  const planks = Array.from({length: Math.floor((x1 - x0) / 0.09)}, (_, i) => {
    const px = x0 + (i + 1) * 0.09;
    return seg(iso(px, y0, z + 0.001), iso(px, y1, z + 0.001));
  }).join('');
  const foot = iso((x0 + x1) / 2, (y0 + y1) / 2, 0);
  return (
    <g transform={about(foot, g)}>
      {xs.map((px, i) => post(px, y0 + 0.035, 'b' + i))}
      {xs.map((px, i) => post(px, y1 - 0.035, 'f' + i))}
      {xs.map((px, i) => {
        const c = iso(px, y1 - 0.035, 0.002);
        return <ellipse key={'r' + i} cx={c[0]} cy={c[1]} rx={5} ry={2.2} fill="none" stroke="#FFFFFF" strokeWidth={1.6} strokeOpacity={0.7} />;
      })}
      <Prism poly={roundRect(x0, y0, x1, y1)} z0={z - 0.045} z1={z} top="#DDAE7E" side={C.wood} rim={false} ao={false} />
      <path d={planks} stroke={shade(C.wood, 0.92)} strokeWidth={1.3} />
    </g>
  );
};
```
#### `kit/text.tsx`
```tsx
import React from 'react';
import {BODY, C, HEAD, clamp01, in2, soft} from './theme';

const layer: React.CSSProperties = {position: 'absolute', inset: 0, willChange: 'opacity', transform: 'translateZ(0)', pointerEvents: 'none'};

/**
 * Headline that pop-builds: every word rises from behind its own mask on a soft spring (3% overshoot) while its
 * 4 px shadow grows. `t` = seconds since the build starts, `out` = seconds since the exit starts (negative = not yet).
 */
export const PopTitle: React.FC<{words: string[]; t: number; out?: number; x: number; y: number; size: number; accent?: number; stagger?: number; color?: string}> = ({
  words, t, out = -1, x, y, size, accent = -1, stagger = 0.11, color = C.navy,
}) => {
  if (t < 0) return null;
  return (
    <div style={{...layer, opacity: 0.999}}>
      <div style={{position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: size * 0.26, whiteSpace: 'nowrap'}}>
        {words.map((w, i) => {
          const pIn = soft(t - i * stagger, 12);
          const pOut = out < 0 ? 0 : in2(clamp01((out - i * 0.05) / 0.32));
          const rise = (1 - pIn) + pOut;
          const sh = 4 * clamp01(pIn) * (1 - pOut);
          return (
            <span key={i} style={{display: 'inline-block', overflow: 'hidden', padding: `${size * 0.12}px 4px ${size * 0.16}px`, margin: `${-size * 0.12}px -4px ${-size * 0.16}px`}}>
              <span
                style={{
                  display: 'inline-block',
                  fontFamily: HEAD,
                  fontWeight: 700,
                  fontSize: size,
                  lineHeight: 1,
                  letterSpacing: '0.005em',
                  color: i === accent ? C.coral : color,
                  transform: `translateY(${(rise * 118).toFixed(2)}%)`,
                  textShadow: `0 ${sh.toFixed(2)}px 0 rgba(43,45,110,0.16)`,
                }}
              >
                {w}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Lexend caption under a title (fades + rises a touch, no mask). */
export const Caption: React.FC<{text: string; t: number; out?: number; x: number; y: number; size?: number; color?: string; bg?: boolean}> = ({text, t, out = -1, x, y, size = 34, color = C.ink, bg = false}) => {
  const a = clamp01(t / 0.45) * (1 - clamp01(out / 0.3));
  if (a <= 0) return null;
  return (
    <div style={{...layer, opacity: Math.min(0.999, a)}}>
      <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, ${((1 - clamp01(t / 0.45)) * 14).toFixed(2)}px)`, fontFamily: BODY, fontWeight: 400, fontSize: size, color, whiteSpace: 'nowrap', letterSpacing: '0.01em', ...(bg ? {background: 'rgba(255,248,238,0.9)', borderRadius: 999, padding: `${size * 0.3}px ${size * 0.7}px`, boxShadow: '0 4px 0 rgba(43,45,110,0.08)'} : {})}}>
        {text}
      </div>
    </div>
  );
};

/**
 * Leader-line label: a dot lands on the object, the line draws along the 30 degree iso angle, then a pill unfolds
 * sideways. anchor = screen point of the object. dir = +1 (up-right) or -1 (up-left). t/out in seconds.
 */
export const Leader: React.FC<{anchor: [number, number]; dir?: 1 | -1; down?: boolean; len?: number; text: string; dot?: string; t: number; out?: number; size?: number}> = ({
  anchor, dir = 1, down = false, len = 150, text, dot = C.coral, t, out = -1, size = 44,
}) => {
  if (t < 0) return null;
  const o = out < 0 ? 0 : out;
  const pDot = soft(t, 14) * (1 - clamp01((o - 0.45) / 0.2));
  const pLine = clamp01((t - 0.15) / 0.4) * (1 - clamp01((o - 0.18) / 0.3));
  const ease = (v: number) => 1 - Math.pow(1 - v, 3);
  const pPill = clamp01((t - 0.45) / 0.42) * (1 - clamp01(o / 0.25));
  const L = len * ease(pLine);
  const vy = down ? 0.5 : -0.5;
  const ex = anchor[0] + dir * L * 0.866, ey = anchor[1] + L * vy;
  const tipX = anchor[0] + dir * len * 0.866, tipY = anchor[1] + len * vy;
  const pp = ease(pPill);
  return (
    <div style={{...layer, opacity: 0.999}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {L > 0.5 ? <line x1={anchor[0]} y1={anchor[1]} x2={ex} y2={ey} stroke={C.navy} strokeWidth={3.5} strokeLinecap="round" /> : null}
        <circle cx={anchor[0]} cy={anchor[1]} r={11 * pDot} fill="#FFFFFF" />
        <circle cx={anchor[0]} cy={anchor[1]} r={6.5 * pDot} fill={dot} />
      </svg>
      {pp > 0.001 ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            transform: `translate(${(tipX + dir * 6).toFixed(2)}px, ${tipY.toFixed(2)}px) translate(${dir > 0 ? 0 : -100}%, -50%)`,
            clipPath: dir > 0 ? `inset(-12px ${((1 - pp) * 100).toFixed(2)}% -12px 0 round 999px)` : `inset(-12px 0 -12px ${((1 - pp) * 100).toFixed(2)}% round 999px)`,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 14, background: '#FFFFFF', borderRadius: 999, padding: `${size * 0.26}px ${size * 0.55}px`, boxShadow: '0 5px 0 rgba(43,45,110,0.12)', whiteSpace: 'nowrap'}}>
            <div style={{width: size * 0.32, height: size * 0.32, borderRadius: 99, background: dot}} />
            <div style={{fontFamily: BODY, fontWeight: 600, fontSize: size, lineHeight: 1, color: C.navy, letterSpacing: '0.02em'}}>{text}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
```
#### `kit/Backdrop.tsx`
```tsx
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

## Wiring a video (the skeleton)
World units: x runs down-right, y runs down-left, z is up; 1 unit = 56 px at zoom 1. Keep the whole world inside
about -6..6. Every beat gets "seconds since it started" (negative before it), and everything is a pure function of
those numbers, so any frame renders on its own and the loop is exact.
```tsx
const BEATS = [{id: 'open', sec: 4.5}, {id: 'labels', sec: 4}, {id: 'flow', sec: 5.5}, {id: 'chart', sec: 5}];
export const MyVideo: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const {cx} = getLayout(webcam);
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const s = (id: string) => (frame - T.start(id)) / 50; // seconds into a beat
  const st = (id: string, sec = 0) => T.start(id) + Math.round(sec * 50);
  const keys: CamKey[] = [
    {f: 0, at: [0, 0.28, 0.25], k: 0.96},
    {f: st('flow'), at: [0, 0.28, 0.25], k: 0.96},              // a hold is keyed twice: perfectly still
    {f: st('flow', 1), at: [-2.9, -0.7, 0.8], k: 2.2},          // close on the farm road
    {f: st('chart', 0.8), at: [-1.4, 2.9, 1.7], k: 2.2},        // rise to the towers
    {f: st('chart', 4.2), at: [-1.4, 2.9, 1.7], k: 2.2},        // hold on the chart
    {f: T.total, at: [0, 0.28, 0.25], k: 0.96},                 // last key = first key: seamless loop
  ];
  const cam = camAt(keys, frame, cx, 575);
  const scr = (p: V3) => toScreen(cam, iso(...p));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Backdrop />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <IsoDefs /><BlobDefs />
        <g transform={camT(cam)}><MyWorld so={s('open')} sf={s('flow')} sc={s('chart')} /></g>
      </svg>
      <PopTitle words={['HOW', 'A', 'CITY', 'WORKS']} accent={2} t={s('open') - 2.1} out={s('open') - 4} x={cx} y={92} size={92} />
      <Leader anchor={scr([-2.9, -2.7, 0.55])} dir={-1} len={150} text="FARMS" dot={C.green} t={s('labels') - 0.35} out={s('labels') - 3.3} />
      <FilmGrain strength={0.9} />
    </AbsoluteFill>
  );
};
```
**Painter's order:** draw back to front. Ground layers first (water, island, fields, roads), then `Shadows`, then every
standing object pushed into one list as `{d: x + y, el}` and sorted by `d` (bigger x + y = nearer the camera). Use the
centre of each footprint; nudge with tiny offsets (`+ 0.01`) when two things share a spot.

## Recipes
- **Island rise (open):** the island top lerps from under the water (z -0.4) to 0.5 with `out3` over 1.4 s; three
  ripple rings expand from the shore when it breaks the surface. The island is a soil cliff (three-tone faces, a
  darkening gradient, two strata lines and a few pebbles along the front, a rock foot) under a grass layer whose top
  has a gentle light-to-shade gradient and a scalloped lip, scattered grass tufts and mown stripes in the park. Around
  it: a low sand shelf, a white foam line on the shore, two foam rings that lap outward (period 2.5 s, opacity
  `sin(pi * u)`), two pale shallow-water rings, and short white ripple arcs on the open water that fade in and out in
  place (periods 4 / 5 / 8 s). The water block has a bright skin just under the surface, a darker foot and a white
  rim.
  Buildings then drop in one after another (0.12 s apart) with this:
  ```ts
  const drop = (t: number) => { // t = seconds since this building's drop time
    const fall = prog(t, 0, 0.36), land = prog(t, 0.36, 0.72);
    return {dz: 2.4 * (1 - fall * fall),                    // falls from 2.4 units up, accelerating
            sy: t < 0.36 ? 1.025 : 0.92 + 0.08 * out3(land), // lands with an 8% squash, recovers
            dust: prog(t, 0.36, 0.95)};                      // <Dust p={dust}/> puffs at the corners
  };
  // apply with transform={about(iso(cx, cy, z), sx, sy)} so it squashes on its own base, sx = 1 + (1 - sy) * 0.45
  ```
  Trees and crops grow from the ground with `out3` plus a 3% sine overshoot. The title builds once the world is in.
- **Labels:** `Leader` anchored on the object's roof or centre (`scr([x, y, z])`), alternating `dir` so lines never
  cross, staggered 0.35 s; the pill folds back into the line on exit. Keep them clear of the webcam card.
- **Roads + trucks (flow):** lay the roads while the world builds, so the trucks have somewhere to be: road tiles
  drop in one by one (0.075 s apart, 0.18 s each), each with its raised cream sidewalks, a lane dash on straight
  tiles and a zebra crossing on one; thin slabs with a flat top and three-tone edges, so tiles join seamlessly. The
  trucks land parked with everything else (a flatbed at the farm gate, a box truck on the main road), so the world
  is busy from the first wide shot; one can already drive a short way during the labels. Trucks follow
  `makeRoute(corners, radius)` (rounded corners, sampled every 0.05 units) with `along(route, s)` giving position and
  heading; ease the distance with `inOut` so they pull away and brake. Wheels turn with the distance driven
  (`roll = s / wheelRadius`) and carry ONE bolt mark, never symmetric spokes, which strobe backwards on video. Exhaust
  puffs are emitted on a fixed 0.1 s grid while the truck moves, each left where the truck was and rising for 0.9 s
  (a pure function of time, so any frame renders on its own). Give every truck its own lane (two lanes per road, 0.47
  units apart) so they never cross. Crates hop from the farm onto the flatbed, ride along, and hop off onto the
  warehouse apron on short arcs. A follow-cam blends the camera focus toward the truck: `fx += (truck.x - fx) * b`,
  with `b` easing in after the truck starts and out before the next beat. Show the chain as a strip of pills at the
  bottom (`FARM -> WAREHOUSE -> HOME`), each lighting up when the truck arrives.
- **Isometric bar chart:** towers are `Prism`s in a row on small plaza pads, heights proportional to the values,
  rising on the spring 0.32 s apart; a projected value gets white diagonal stripes (`url(#iw-stripes)`) and a small
  navy `PROJECTED` badge above its value pill. Value pills (56 px) sit above each roof, years (40 px, on a cream pill)
  at each foot, the source as a small caption pill at the bottom. Only real numbers, with the source on screen.
- **Cutaway:** build the building as a back wall + floors + a FRONT wall. To open it, slide the front wall 1.6 units
  toward the camera while fading it, and draw it after the interior; one floor per activity (desk, kitchen, bed), each
  with a creature doing its thing. Leaders label each floor (`WORK`, `COOK`, `SLEEP`).
- **Dive into a window:** draw the room inside the window with a `clipPath`, at the exact scale the room scene will
  use after the cut (`roomZoom / worldZoomAtCut`). Zoom the world camera to ~34x on the window's centre (ease `in`); a
  soft cream light bloom peaks for 0.4 s over the cut; the room scene picks up 12% wide of its framing and keeps
  easing in to a full stop (the same direction as the dive, no bounce back), holds perfectly still, then pushes into
  the next bloom. Leave the same way: bloom, then the world camera starts at the window and eases `out` to the whole
  island.
- **Room scene:** the room is its own diorama (two walls, a checker floor, furniture as `Prism`s) on the same backdrop.
  Objects get `Leader` labels with thin dashed "route" lines running out of frame and a dot travelling along each, to
  say "this came from far away".
- **Dusk:** a `feColorMatrix` on the world group (red x0.72, green x0.66, blue x0.82 plus a little blue lift), the
  backdrop eases to peach and lavender, and window glows fade in building by building (0.17 s apart): each window drawn
  once blurred and once sharp in warm yellow on top of the filtered world, plus lamp halos with a warm pool of light
  on the ground and the blinking beacons. Then the closing title.
- **Loop / ending:** a quick sunrise first (dusk back to day in 1.2 s while buildings squash back into the ground and
  trees shrink), THEN the island sinks into the water in daylight with ripples, leaving only calm water: exactly frame
  0. Never sink a dim, dusk-filtered island: it reads as mud. Clouds drift one full lap per loop.

## Workflow
1. Split the script into beats (one idea, 3-6 s), write `BEATS` with what is on screen. Pick ONE world that can show
   every idea (a city, a farm, a factory, a planet's surface), not a new set per beat.
2. Lay the world out on paper in units first: what sits where, which roads connect what, where the camera goes for
   each beat. Keep every subject at least 1 unit from the island edge so close-ups have ground around them.
3. Write the camera keys, then build the world, then the text.
4. QA with stills: every second, both sides of every dive, the first and last 3 frames (`npx remotion still`). Check
   each label at its biggest against the frame edge and the webcam zone, and that walkers and trucks never pass through
   buildings.
5. Render only when the user approves.

## Talking-head mode (`webcam: true`)
Webcam card top-right (x 1520-1880, y 40-490). Centre the camera on x = 760 (`getLayout(true).cx`); no text in
x > 1470 && y < 530 (the world may pass behind the card, labels may not).

## Rules
- [ ] Navy for every dark (text, outlines, shadows); never pure black. Max 3 accent colours on screen at once.
- [ ] True isometric only (the `iso()` projection); never mix in perspective or rotate the world.
- [ ] One continuous camera; no hard cuts inside the world. Dives use the window trick + bloom.
- [ ] Text >= 44 px (badges >= 32 px), holds >= 1.3 s, every label on a pill. No rolling counters; real data with a
      source, otherwise labelled SAMPLE.
- [ ] Springs overshoot under 4%; nothing pops in without a fall, a grow or an unfold; everything that enters leaves.
- [ ] The camera holds completely still between moves (key the hold twice); no motion blur, no ghosts, no bob.
- [ ] One light direction for every face and shadow; everything sits ON the ground with a small contact shadow.
- [ ] Glow and shadow blur radii are fixed; animate opacity, never blur size.
- [ ] Deterministic: no `Math.random()`; every position is a function of the frame; every repeating motion's period
      divides the loop length.
- [ ] Moving things keep their own lanes and paths; nothing drives or walks through a building or a label.
