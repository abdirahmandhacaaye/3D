---
name: war-room
description: >-
  Prestige history and war documentary motion graphics for YouTube, built in Remotion on a REAL map (d3-geo +
  world-atlas): a dark map room, a camera that glides and zooms between regions, campaign arrows that grow along curved
  routes and thin as armies shrink, unit markers, city pins that pulse, front lines that bend, typed date slates,
  chapter cards whose letters draw together over a gold hairline, archival painting-style images with film scratches,
  a year timeline, falling snow, film grain, gate weave and flicker. Use it for history, military history, war,
  empires, geopolitics, "Epic History / Kings and Generals style" map animations, battle maps, campaign maps, invasion
  routes, historical timelines, or to turn a history script into documentary map scenes, with or without a webcam.
---

# War Room

A history documentary told on one persistent, real map in a dark map room. Slow and weighty: the camera glides and
zooms over seconds, arrows grow along the routes armies really took, dates type on in a corner slate, and a thin layer
of film (weave, flicker, grain, dust) sits over everything. Restrained and expensive: no neon, no gore, no fake photos.

## The look
- **Map:** real coastlines from `world-atlas` (land-50m) in a conformal conic projection centred on the region, dark
  slate sea `#121A20` (lighter `#1A2832` toward the centre). The land is an old printed field map, painted once into a
  canvas (`MapTexture.tsx`): soft atlas hill shading lit from the north-west, warm and cool mottling, darker
  woodland, paper tooth, foxing stains, a pale shallow-water band and engraved coast lines in the sea. Crisp vectors
  sit on top: thin borders `#5C665E`, a faint graticule, two paper folds, the real river network `#55707C` (Dvina,
  Dnieper, Berezina, Volga, Moskva, Oka, Vistula and more) with italic serif names, region names in wide-tracked
  Oswald, and a small gold compass rose in a corner. The opening and the ending blur the map behind a dim lamp-lit
  "map room". Keep the texture quiet: the arrows and labels must still own the frame.
- **Palette:** invader red `#B5332B` (edge `#5E1A16`), retreat red `#A8473D` (hatched), defender blue `#315F8F`
  (edge `#16304A`), gold `#C9A44C` for titles, hairlines and the timeline, cream text `#EFE6D2`, parchment `#D8C9A3`.
- **Type:** Cormorant Garamond 600/700 (italic for subtitles) for titles; Oswald 500 uppercase with 0.12-0.3 em
  tracking for labels, chapters and map names; IBM Plex Mono for dates and typed data.
- **Text reveals:** titles fade in while their letterspacing tightens (0.3 em -> 0.1 em over ~1.6 s) above a gold
  hairline that draws out from the centre with a small diamond; dates type on at ~14 characters a second with a block
  cursor; map labels fade in once the camera settles.
- **Motion:** camera glides 1.5-3 s with a slow-fast-slow ease, zoom in log space (no drifting), slow linear pushes in
  between so nothing is ever frozen; arrows grow at a steady pace with the head following the tangent; pins pop as the
  arrow tip arrives; units travel beside the route; front lines morph.
- **Motion blur:** none on slow moves. Zoom jumps get two faint zoom "ghosts" of the map for a moment.
- **Film layer:** gate weave (+-0.6 px), flicker (+-2-4 % brightness), static-tile grain switching every frame,
  dust and scratches, all seeded and looping. The archival beat turns them up.
- **Story light:** when a city burns or a battle rages, bloom one soft ember glow over it (screen blend, fixed blur,
  a slow two-sine flicker), never a particle explosion. It fades as the story moves on.

## Setup
1. `npx create-video@latest --blank` (or the user's Remotion project).
2. `npm i d3-geo topojson-client world-atlas @remotion/google-fonts` and
   `npm i -D @types/d3-geo @types/topojson-client`.
3. In `tsconfig.json` set `"resolveJsonModule": true` and `"esModuleInterop": true` (the land outline is a JSON import).
4. Put the kit in `src/war-room/kit/` and the scenes in `src/war-room/scenes/` (keep the file names: they import each
   other). Archival sample images go in `public/`. Composition: 1920x1080, 50 fps, duration = the sum of the beats.

## The kit
#### `kit/theme.ts`
```ts
import {Easing} from 'remotion';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';
import {loadFont as loadOswald} from '@remotion/google-fonts/Oswald';
import {loadFont as loadPlex} from '@remotion/google-fonts/IBMPlexMono';

// Cormorant Garamond = titles (italic for subtitles). Oswald = labels, chapters, map names. IBM Plex Mono = dates, data.
export const SERIF = loadCormorant('normal', {weights: ['600', '700'], subsets: ['latin']}).fontFamily;
loadCormorant('italic', {weights: ['600'], subsets: ['latin']});
export const OSWALD = loadOswald('normal', {weights: ['500'], subsets: ['latin']}).fontFamily;
export const MONO = loadPlex('normal', {weights: ['400', '500'], subsets: ['latin']}).fontFamily;

export const C = {
  sea: '#121A20',
  seaHi: '#1A2832',
  land: '#2E342F',
  border: '#5C665E',
  river: '#55707C',
  parchment: '#D8C9A3',
  red: '#B5332B',
  redEdge: '#5E1A16',
  retreat: '#A8473D',
  blue: '#315F8F',
  blueEdge: '#16304A',
  gold: '#C9A44C',
  cream: '#EFE6D2',
  ink: '#0B0F12',
  frost: '#9FB3C2',
};
/** Soft dark halo that keeps text readable over the map. */
export const TEXT_SHADOW = '0 2px 3px rgba(0,0,0,0.6), 0 0 18px rgba(0,0,0,0.55)';

export const EASE = Easing.bezier(0.45, 0, 0.55, 1); // slow, weighty in-out: every camera move
export const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const prog = (t: number, from: number, len: number, ease: (x: number) => number = EASE) => ease(clamp01((t - from) / Math.max(1e-6, len)));
```
#### `kit/layout.ts`
```ts
// Talking-head mode: the webcam card sits top-right (x 1520-1880, y 40-490).
// Content is centred on x = 760 and nothing important goes in x > 1470 && y < 530.
export type Layout = {cx: number; cy: number; maxW: number; webcam: boolean};
export const getLayout = (webcam: boolean): Layout => ({cx: webcam ? 760 : 960, cy: 540, maxW: webcam ? 1340 : 1640, webcam});

const c01 = (x: number) => Math.min(1, Math.max(0, x));
/**
 * Opacity factor for text that moves with the map: fades it out near the frame edges, under the date slate (top-left)
 * and, in talking-head mode, under the webcam card. (x, y) = text anchor (centre, baseline), hw = half width, h = height.
 */
export const safeFade = (x: number, y: number, hw: number, h: number, webcam: boolean) => {
  const l = x - hw;
  const r = x + hw;
  const top = y - h;
  let f = c01((l - 30) / 70) * c01((1890 - r) / 70) * c01((top - 40) / 50) * c01((1050 - y) / 50);
  f *= c01(1 + Math.max(l - 760, top - 300) / 60); // date slate
  if (webcam) f *= c01(1 + Math.max(1470 - r, top - 530) / 60); // webcam card
  return f;
};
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
#### `kit/path.ts`
```ts
export type P = [number, number];

/** Catmull-Rom spline through the points, `n` samples per segment. Use it for arrows and rivers. */
export const spline = (pts: P[], n = 40): P[] => {
  const out: P[] = [];
  const at = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};

/** Cumulative arc length at every sample. */
export const arcLengths = (pts: P[]) => {
  const l = [0];
  for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return l;
};

/** The samples between arc lengths a and b, with exact interpolated ends. */
export const between = (pts: P[], lens: number[], a: number, b: number): P[] => {
  const out: P[] = [];
  const point = (L: number): P => {
    let i = 1;
    while (i < lens.length - 1 && lens[i] < L) i++;
    const u = (L - lens[i - 1]) / Math.max(1e-9, lens[i] - lens[i - 1]);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
  };
  if (b <= a) return out;
  out.push(point(a));
  for (let i = 0; i < pts.length; i++) if (lens[i] > a && lens[i] < b) out.push(pts[i]);
  out.push(point(b));
  return out;
};

/** Point and unit tangent at arc length L. */
export const pointAt = (pts: P[], lens: number[], L: number): {p: P; tx: number; ty: number} => {
  let i = 1;
  while (i < lens.length - 1 && lens[i] < L) i++;
  const u = Math.min(1, Math.max(0, (L - lens[i - 1]) / Math.max(1e-9, lens[i] - lens[i - 1])));
  const a = pts[i - 1];
  const b = pts[i];
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return {p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], tx: (b[0] - a[0]) / d, ty: (b[1] - a[1]) / d};
};

/** Fraction (0..1) of the path length at the sample nearest to `q`. */
export const fracAt = (pts: P[], lens: number[], q: P) => {
  let best = 0;
  let bd = Infinity;
  pts.forEach((p, i) => {
    const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
    if (d < bd) {
      bd = d;
      best = i;
    }
  });
  return lens[best] / lens[lens.length - 1];
};

/** Smooth SVG path data through points (straight segments between dense samples). */
export const toD = (pts: P[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
```
#### `kit/geo.ts`
```ts
import {geoConicConformal, geoGraticule, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import type {GeometryCollection, Topology} from 'topojson-specification';
import landTopo from 'world-atlas/land-50m.json';
import {P, spline, toD} from './path';

// Real geography: a conformal conic projection centred on the region (here Eastern Europe), like an atlas page.
// Map units are pixels at zoom 1. Scale is set so Kovno -> Moscow spans 1250 px at zoom 1.
const base = geoConicConformal().parallels([50, 60]).rotate([-28, 0]).center([0, 54.5]).translate([0, 0]).scale(1000);
const A = base([23.9, 54.9]) as P;
const B = base([37.62, 55.76]) as P;
// clipExtent = the area any camera view can show (smaller = a lighter land path).
export const projection = base.scale((1000 * 1250) / Math.hypot(B[0] - A[0], B[1] - A[1])).clipExtent([
  [-3200, -1600],
  [2500, 1700],
]);
export const proj = (lon: number, lat: number): P => projection([lon, lat]) as P;

let LAND = '';
/** Land outline (world-atlas land-50m), projected once and cached. */
export const landPath = () => {
  if (LAND) return LAND;
  const topo = landTopo as unknown as Topology<{land: GeometryCollection}>;
  LAND = geoPath(projection)(feature(topo, topo.objects.land) as never) ?? '';
  return LAND;
};
let GRAT = '';
export const graticulePath = () => {
  if (!GRAT) GRAT = geoPath(projection)(geoGraticule().step([5, 5])()) ?? '';
  return GRAT;
};

export type City = {name: string; lon: number; lat: number};
export const CITIES = {
  kovno: {name: 'KOVNO', lon: 23.9, lat: 54.9},
  vilna: {name: 'VILNA', lon: 25.28, lat: 54.69},
  vitebsk: {name: 'VITEBSK', lon: 30.2, lat: 55.19},
  smolensk: {name: 'SMOLENSK', lon: 32.05, lat: 54.78},
  borodino: {name: 'BORODINO', lon: 35.82, lat: 55.52},
  moscow: {name: 'MOSCOW', lon: 37.62, lat: 55.76},
} satisfies Record<string, City>;

/** The Niemen (Neman), traced through towns on its banks: Stolbtsy, Mosty, Grodno, Alytus, Kaunas, Jurbarkas, Sovetsk. */
const NIEMEN: [number, number][] = [
  [26.73, 53.48],
  [24.53, 53.41],
  [23.83, 53.68],
  [23.97, 54.02],
  [24.05, 54.4],
  [24.03, 54.61],
  [23.9, 54.9],
  [22.77, 55.08],
  [21.88, 55.08],
  [21.3, 55.3],
];
export const niemenPts = () => spline(NIEMEN.map(([lon, lat]) => proj(lon, lat)), 12);

/**
 * The other big rivers of the theatre, traced through towns on their banks (approximate, for an atlas look):
 * they give the map its real-world detail. w = stroke width in px.
 */
export const RIVERS: {name: string; w: number; pts: [number, number][]}[] = [
  // Western Dvina (Daugava): Velizh, Vitebsk, Polotsk, Daugavpils, Jekabpils, Riga
  {name: 'dvina', w: 2.6, pts: [[32.8, 56.9], [32.27, 56.65], [32.08, 56.26], [31.2, 55.61], [30.73, 55.42], [30.2, 55.19], [29.46, 55.05], [28.79, 55.49], [28.21, 55.57], [27.94, 55.78], [27.17, 55.9], [26.53, 55.87], [26.18, 56.35], [25.86, 56.5], [25.25, 56.6], [24.6, 56.82], [24.1, 56.95], [24.03, 57.05]]},
  // Dnieper: Dorogobuzh, Smolensk, Orsha, Shklow, Mogilev, Rogachev, Rechytsa, Loyew, Kyiv
  {name: 'dnieper', w: 2.8, pts: [[34.05, 55.85], [33.6, 55.3], [33.3, 54.92], [32.75, 54.95], [32.05, 54.78], [31.4, 54.72], [30.69, 54.57], [30.42, 54.51], [30.29, 54.21], [30.34, 53.9], [30.24, 53.52], [30.05, 53.09], [30.03, 52.89], [30.39, 52.36], [30.8, 51.94], [30.6, 51.2], [30.52, 50.45]]},
  // Berezina: Borisov, Babruysk, Svetlahorsk, into the Dnieper
  {name: 'berezina', w: 2.0, pts: [[27.85, 54.85], [28.2, 54.55], [28.5, 54.23], [28.85, 53.6], [29.22, 53.14], [29.73, 52.63], [30.3, 52.42]]},
  // Neris (Viliya): Vileyka, Vilna, Jonava, into the Niemen at Kovno
  {name: 'neris', w: 1.8, pts: [[27.6, 54.7], [26.92, 54.49], [26.2, 54.78], [25.48, 54.85], [25.28, 54.69], [24.7, 54.82], [24.28, 55.08], [23.9, 54.9]]},
  // Moskva: Mozhaysk, Zvenigorod, Moscow, Bronnitsy, Voskresensk, into the Oka at Kolomna
  {name: 'moskva', w: 2.1, pts: [[35.4, 55.45], [36.03, 55.5], [36.45, 55.63], [36.86, 55.73], [37.25, 55.8], [37.62, 55.75], [37.88, 55.6], [38.26, 55.43], [38.67, 55.32], [38.78, 55.08]]},
  // Oka: Oryol, Belyov, Kaluga, Aleksin, Serpukhov, Kashira, Kolomna, Ryazan
  {name: 'oka', w: 2.3, pts: [[36.07, 52.97], [36.13, 53.81], [36.25, 54.1], [36.26, 54.51], [37.07, 54.51], [37.18, 54.72], [37.41, 54.92], [38.16, 54.84], [38.78, 55.08], [39.3, 54.9], [39.74, 54.63], [40.4, 54.75]]},
  // Upper Volga: Selizharovo, Rzhev, Staritsa, Tver, Dubna, Kalyazin, Uglich
  {name: 'volga', w: 2.8, pts: [[32.47, 57.25], [33.45, 56.85], [34.33, 56.26], [34.58, 56.18], [34.93, 56.51], [35.9, 56.86], [36.77, 56.7], [37.17, 56.73], [37.36, 56.87], [37.85, 57.24], [38.33, 57.53], [38.83, 58.05]]},
  // Vistula: Krakow, Sandomierz, Warsaw, Plock, Torun, Grudziadz, Gdansk
  {name: 'vistula', w: 2.6, pts: [[19.94, 50.06], [21.75, 50.68], [21.97, 51.42], [21.85, 51.56], [21.01, 52.23], [20.72, 52.43], [19.7, 52.55], [19.07, 52.65], [18.6, 53.01], [18.43, 53.35], [18.75, 53.48], [18.79, 54.09], [18.95, 54.35]]},
  // Western Bug: Brest, Drohiczyn, Wyszkow, towards the Vistula
  {name: 'bug', w: 1.8, pts: [[24.1, 50.9], [23.7, 52.1], [22.66, 52.4], [21.46, 52.59], [21.07, 52.51], [20.72, 52.43]]},
  // Pripyat: Pinsk, Turaw, Mazyr, into the Dnieper
  {name: 'pripyat', w: 1.9, pts: [[24.2, 51.55], [26.1, 52.11], [27.74, 52.07], [28.5, 52.13], [29.24, 52.05], [29.5, 51.8], [30.22, 51.27], [30.6, 51.2]]},
  // Desna: Zhukovka, Bryansk, Trubchevsk, Chernihiv, into the Dnieper at Kyiv
  {name: 'desna', w: 1.9, pts: [[33.2, 54.5], [33.73, 53.53], [34.37, 53.25], [33.77, 52.58], [33.27, 52.0], [31.3, 51.49], [30.55, 50.55]]},
];
let RIVER_D: {name: string; w: number; d: string}[] | null = null;
/** River paths in map units (smoothed), built once. */
export const riverPaths = () => {
  if (RIVER_D) return RIVER_D;
  RIVER_D = RIVERS.map((r) => {
    const pts = spline(r.pts.map(([lon, lat]) => proj(lon, lat)), 10);
    return {name: r.name, w: r.w, d: toD(pts)};
  });
  return RIVER_D;
};

/** Map labels drawn at constant screen size (territories as they were in 1812). */
export const REGIONS = [
  {text: 'RUSSIAN EMPIRE', lon: 31.5, lat: 57.4, size: 36, spacing: 0.42},
  {text: 'DUCHY OF WARSAW', lon: 19.9, lat: 52.1, size: 32, spacing: 0.32},
  {text: 'PRUSSIA', lon: 20.6, lat: 54.05, size: 32, spacing: 0.32},
  {text: 'Baltic Sea', lon: 19.2, lat: 56.35, size: 40, spacing: 0.06, italic: true},
  {text: 'Niemen', lon: 22.45, lat: 55.28, size: 34, spacing: 0.06, italic: true},
  {text: 'Dvina', lon: 27.35, lat: 56.12, size: 34, spacing: 0.06, italic: true},
  {text: 'Dnieper', lon: 31.05, lat: 54.12, size: 34, spacing: 0.06, italic: true},
  {text: 'Berezina', lon: 29.15, lat: 53.62, size: 32, spacing: 0.06, italic: true},
  {text: 'Volga', lon: 35.35, lat: 56.98, size: 34, spacing: 0.06, italic: true},
  {text: 'Moskva', lon: 38.62, lat: 55.5, size: 32, spacing: 0.06, italic: true},
  {text: 'Oka', lon: 36.75, lat: 54.33, size: 32, spacing: 0.06, italic: true},
  {text: 'Vistula', lon: 19.25, lat: 52.92, size: 34, spacing: 0.06, italic: true},
];
```
#### `kit/camera.ts`
```ts
import {proj} from './geo';
import {P} from './path';

/** Map camera: the map point (x, y) sits at the screen centre (cx, 540), zoomed by k. */
export type Cam = {x: number; y: number; k: number};
export const view = (lon: number, lat: number, k: number): Cam => {
  const [x, y] = proj(lon, lat);
  return {x, y, k};
};
/** Zoom in log space; pan in 1/k space, so a zoom-in target slides smoothly into the centre (no drifting). */
export const mixCam = (a: Cam, b: Cam, p: number): Cam => {
  const k = Math.exp(Math.log(a.k) + (Math.log(b.k) - Math.log(a.k)) * p);
  const q = Math.abs(a.k - b.k) < 1e-6 ? p : (1 / a.k - 1 / k) / (1 / a.k - 1 / b.k);
  return {x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q, k};
};
export const push = (c: Cam, f: number): Cam => ({...c, k: c.k * f});
export const toScreen = (p: P, cam: Cam, cx: number): P => [(p[0] - cam.x) * cam.k + cx, (p[1] - cam.y) * cam.k + 540];
export const lonLatToScreen = (lon: number, lat: number, cam: Cam, cx: number) => toScreen(proj(lon, lat), cam, cx);
```
#### `kit/textures.ts`
```ts
// Film textures painted once into canvases and cached (never per-frame noise).
const cache: Record<string, string> = {};
const mulberry = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const canvas = (w: number, h: number) => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
/** 256 px grey noise tile; translate it per frame with a seeded offset. */
export const grainTile = () => {
  if (cache.grain) return cache.grain;
  const c = canvas(256, 256);
  const ctx = c?.getContext('2d');
  if (!c || !ctx) return '';
  const img = ctx.createImageData(256, 256);
  const r = mulberry(12);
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
/** One of 6 transparent 1920x1080 frames of film dirt: specks, a stray hair, sometimes a vertical scratch. */
export const dustFrame = (i: number) => {
  const key = `dust${i}`;
  if (cache[key]) return cache[key];
  const c = canvas(1920, 1080);
  const ctx = c?.getContext('2d');
  if (!c || !ctx) return '';
  const r = mulberry(300 + i * 17);
  for (let k = 0; k < 11; k++) {
    const x = r() * 1920;
    const y = r() * 1080;
    const dark = r() > 0.45;
    ctx.fillStyle = dark ? 'rgba(18,14,9,0.6)' : 'rgba(255,247,228,0.55)';
    const rad = 0.8 + r() * 2.6;
    for (let b = 0; b < 3; b++) {
      ctx.beginPath();
      ctx.arc(x + (r() - 0.5) * rad * 1.6, y + (r() - 0.5) * rad * 1.6, rad * (0.5 + r() * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (r() > 0.4) {
    // a hair
    const x = r() * 1920;
    const y = r() * 1080;
    ctx.strokeStyle = 'rgba(20,16,10,0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + 20 + r() * 30, y - 20, x + 10, y + 30 + r() * 20, x + 40 + r() * 30, y + 26);
    ctx.stroke();
  }
  if (r() > 0.35) {
    // a vertical scratch
    const x = 100 + r() * 1720;
    const y0 = r() * 500;
    const y1 = y0 + 300 + r() * 600;
    ctx.strokeStyle = 'rgba(255,248,232,0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    for (let y = y0; y < y1; y += 40) ctx.lineTo(x + Math.sin(y * 0.01 + i) * 2.5, y);
    ctx.stroke();
  }
  cache[key] = c.toDataURL();
  return cache[key];
};
```
#### `kit/Film.tsx`
```tsx
import React from 'react';
import {AbsoluteFill, Img, random} from 'remotion';
import {dustFrame, grainTile} from './textures';

/**
 * Gate weave: the picture drifts a fraction of a pixel like film in a projector gate (two slow sines + a tiny
 * per-frame jitter). The sines complete whole cycles over `loopFrames`, so a looping video stays seamless.
 */
export const FilmGate: React.FC<{frame: number; loopFrames: number; amount?: number; children: React.ReactNode}> = ({frame, loopFrames, amount = 1, children}) => {
  const ph = (2 * Math.PI * frame) / loopFrames;
  const wx = (0.34 * Math.sin(ph * 23 + 1.3) + 0.18 * Math.sin(ph * 61 + 0.4) + (random(`wx${frame}`) - 0.5) * 0.24) * amount;
  const wy = (0.32 * Math.sin(ph * 29 + 2.1) + 0.2 * Math.sin(ph * 47 + 0.9) + (random(`wy${frame}`) - 0.5) * 0.24) * amount;
  return <AbsoluteFill style={{transform: `translate(${wx.toFixed(2)}px, ${wy.toFixed(2)}px) scale(1.004)`}}>{children}</AbsoluteFill>;
};

/** Film on top of everything: dust and scratches (cached frames), moving grain, a +-flicker in brightness, a vignette. */
export const FilmOverlay: React.FC<{frame: number; dust?: number; grain?: number; flicker?: number}> = ({frame, dust = 0.3, grain = 0.085, flicker = 0.022}) => {
  const ox = Math.floor(random(`gx${frame}`) * 256);
  const oy = Math.floor(random(`gy${frame}`) * 256);
  const f = (random(`fl${frame}`) - 0.5) * 2 * flicker;
  return (
    <>
      {dust > 0.01 ? <Img src={dustFrame(Math.floor(frame / 2) % 6)} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(0.999, dust)}} /> : null}
      <AbsoluteFill style={{backgroundImage: `url(${grainTile()})`, backgroundPosition: `${ox}px ${oy}px`, opacity: grain, mixBlendMode: 'overlay'}} />
      <AbsoluteFill style={{background: f > 0 ? '#FFF2D6' : '#000000', opacity: Math.abs(f)}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 76% at 50% 48%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.6) 100%)'}} />
    </>
  );
};
```
#### `kit/MapTexture.tsx`
```tsx
import React, {useLayoutEffect, useRef} from 'react';
import {Cam} from './camera';
import {landPath} from './geo';

/**
 * The map's land and paper, painted ONCE into a canvas in map units, then drawn every frame with the camera transform.
 * The soft detail lives here: atlas hill shading, warm/cool mottling, darker forests, paper tooth, stains, a shallow-water
 * glow and engraved coast lines. Crisp lines (coastline, rivers, labels) stay vectors on top, sharp at any zoom.
 */
const X0 = -3200;
const Y0 = -1600;
const X1 = 2500;
const Y1 = 1700; // = the projection's clipExtent (map units)
const RES = 0.6; // texels per map unit
const LO = 0.3; // texels per map unit of the noise fields (upscaled smoothly)

type Baked = {c: HTMLCanvasElement; res: number};
let BAKED: Baked | null = null;

const hash = (x: number, y: number, s: number) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const vnoise = (x: number, y: number, s: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s);
  const b = hash(xi + 1, yi, s);
  const c = hash(xi, yi + 1, s);
  const d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
/** Fractal noise; each octave is rotated so the value-noise grid never shows. */
const fbm = (x: number, y: number, s: number, oct: number) => {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let px = x;
  let py = y;
  for (let o = 0; o < oct; o++) {
    sum += amp * vnoise(px, py, s + o * 101);
    norm += amp;
    amp *= 0.5;
    const nx = (px * 0.8 - py * 0.6) * 2.03 + 17.1;
    py = (px * 0.6 + py * 0.8) * 2.03 - 9.7;
    px = nx;
  }
  return sum / norm;
};
const sstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mulberry = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const make = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/** Paints the map texture once per browser tab (about a second) and caches it. */
export const bakeMap = (): Baked | null => {
  if (BAKED) return BAKED;
  if (typeof document === 'undefined') return null;

  // 1) relief, mottling and forests at low resolution
  const w = Math.ceil((X1 - X0) * LO);
  const h = Math.ceil((Y1 - Y0) * LO);
  const H = new Float32Array(w * h);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const x = X0 + i / LO;
      const y = Y0 + j / LO;
      H[j * w + i] = fbm(x / 320, y / 320, 11, 5) + 0.25 * Math.abs(fbm(x / 110, y / 110, 23, 3) - 0.5);
    }
  }
  const lo = make(w, h);
  const lctx = lo.getContext('2d');
  if (!lctx) return null;
  const img = lctx.createImageData(w, h);
  const LX = -0.5;
  const LY = -0.62;
  const LZ = 0.6; // light from the north-west, like an atlas hill shade
  const K = 8; // relief strength (gentle: this is mostly lowland)
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const k = j * w + i;
      const dx = (H[j * w + Math.min(w - 1, i + 1)] - H[j * w + Math.max(0, i - 1)]) * K;
      const dy = (H[Math.min(h - 1, j + 1) * w + i] - H[Math.max(0, j - 1) * w + i]) * K;
      const lam = (-dx * LX - dy * LY + LZ) / Math.sqrt(dx * dx + dy * dy + 1) / LZ;
      const shade = Math.min(1.14, Math.max(0.84, 1 + (lam - 1) * 0.8));
      const x = X0 + i / LO;
      const y = Y0 + j / LO;
      // broad warm/cool tint, soft darker woodland, and a fine paper-scale mottle
      const tone = sstep(0.3, 0.7, fbm(x / 520, y / 520, 37, 3));
      const forest = 0.26 * sstep(0.46, 0.7, fbm(x / 170, y / 170, 53, 4));
      const fine = 1 + (fbm(x / 34, y / 34, 71, 3) - 0.5) * 0.11;
      let r = 41 + 13 * tone;
      let g = 47 + 5 * tone;
      let b = 44 + 0 * tone;
      r += (35 - r) * forest;
      g += (43 - g) * forest;
      b += (38 - b) * forest;
      const f = shade * fine;
      img.data[k * 4] = r * f;
      img.data[k * 4 + 1] = g * f;
      img.data[k * 4 + 2] = b * f;
      img.data[k * 4 + 3] = 255;
    }
  }
  lctx.putImageData(img, 0, 0);

  // 2) the full-resolution texture: land only
  const W = Math.ceil((X1 - X0) * RES);
  const HM = Math.ceil((Y1 - Y0) * RES);
  const c = make(W, HM);
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const land = new Path2D(landPath());
  const toMap = (g: CanvasRenderingContext2D) => g.setTransform(RES, 0, 0, RES, -X0 * RES, -Y0 * RES);
  toMap(ctx);
  ctx.fillStyle = '#000';
  ctx.fill(land);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(lo, 0, 0, W, HM);

  // paper tooth: a fine light/dark speckle, on land only
  const tile = make(128, 128);
  const tctx = tile.getContext('2d');
  if (tctx) {
    const timg = tctx.createImageData(128, 128);
    const rnd = mulberry(77);
    for (let i = 0; i < timg.data.length; i += 4) {
      const v = rnd();
      const light = v > 0.5;
      const a = Math.abs(v - 0.5) * 2;
      timg.data[i] = light ? 236 : 0;
      timg.data[i + 1] = light ? 226 : 0;
      timg.data[i + 2] = light ? 200 : 0;
      timg.data[i + 3] = Math.round(a * a * (light ? 22 : 30));
    }
    tctx.putImageData(timg, 0, 0);
    const pat = ctx.createPattern(tile, 'repeat');
    if (pat) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, W, HM);
    }
  }

  // 3) old-paper stains over land and sea (warm patches and darker foxing)
  ctx.globalCompositeOperation = 'source-over';
  toMap(ctx);
  const srnd = mulberry(5);
  for (let n = 0; n < 26; n++) {
    const sx = X0 + srnd() * (X1 - X0);
    const sy = Y0 + srnd() * (Y1 - Y0);
    const rad = 60 + srnd() * 240;
    const warm = srnd() > 0.45;
    const a = 0.035 + srnd() * 0.05;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad);
    g.addColorStop(0, warm ? `rgba(176,140,86,${a})` : `rgba(0,0,0,${a * 1.6})`);
    g.addColorStop(0.7, warm ? `rgba(176,140,86,${a * 0.5})` : `rgba(0,0,0,${a * 0.6})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx - rad, sy - rad, rad * 2, rad * 2);
  }

  // 4) shallow water: a soft lighter band hugging the coast (behind the land)
  ctx.globalCompositeOperation = 'destination-over';
  ctx.lineJoin = 'round';
  ctx.filter = 'blur(6px)';
  ctx.strokeStyle = 'rgba(120,150,162,0.16)';
  ctx.lineWidth = 34;
  ctx.stroke(land);
  ctx.filter = 'none';

  // 5) engraved coast lines: thin rings at set distances from the shore, fading out to sea
  const rc = make(W, HM);
  const r = rc.getContext('2d');
  if (r) {
    toMap(r);
    r.lineJoin = 'round';
    const rings = [64, 46, 31, 19, 9]; // map units from the coast, outermost first
    rings.forEach((d, n) => {
      r.globalCompositeOperation = 'source-over';
      r.strokeStyle = `rgba(216,201,163,${0.07 + n * 0.03})`;
      r.lineWidth = 2 * d + 1.5;
      r.stroke(land);
      r.globalCompositeOperation = 'destination-out';
      r.strokeStyle = '#000';
      r.lineWidth = 2 * d - 1.5;
      r.stroke(land);
    });
    r.globalCompositeOperation = 'destination-out';
    r.fill(land);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(rc, 0, 0);
    rc.width = 0;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  lo.width = 0;
  BAKED = {c, res: RES};
  return BAKED;
};

/** Draws the baked texture for the current camera: only the visible part of it, so it stays fast. */
export const MapTexture: React.FC<{cam: Cam; cx: number}> = ({cam, cx}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    const b = bakeMap();
    if (!ctx || !b) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, 1920, 1080);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const mx0 = cam.x - cx / cam.k;
    const my0 = cam.y - 540 / cam.k;
    const mx1 = cam.x + (1920 - cx) / cam.k;
    const my1 = cam.y + 540 / cam.k;
    const tx0 = Math.max(0, Math.floor((mx0 - X0) * b.res) - 2);
    const ty0 = Math.max(0, Math.floor((my0 - Y0) * b.res) - 2);
    const tx1 = Math.min(b.c.width, Math.ceil((mx1 - X0) * b.res) + 2);
    const ty1 = Math.min(b.c.height, Math.ceil((my1 - Y0) * b.res) + 2);
    if (tx1 <= tx0 || ty1 <= ty0) return;
    const s = cam.k / b.res;
    const dx = (X0 + tx0 / b.res - cam.x) * cam.k + cx;
    const dy = (Y0 + ty0 / b.res - cam.y) * cam.k + 540;
    ctx.drawImage(b.c, tx0, ty0, tx1 - tx0, ty1 - ty0, dx, dy, (tx1 - tx0) * s, (ty1 - ty0) * s);
  }, [cam.x, cam.y, cam.k, cx]);
  return <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />;
};
```
#### `kit/MapLayer.tsx`
```tsx
import React, {useMemo} from 'react';
import {Cam, lonLatToScreen} from './camera';
import {safeFade} from './layout';
import {REGIONS, graticulePath, landPath, niemenPts, riverPaths} from './geo';
import {MapTexture} from './MapTexture';
import {toD} from './path';
import {C, OSWALD, SERIF} from './theme';

/** The dark sea of the map table (a soft lighter centre, darker edges). Drawn once under every map layer. */
export const SeaBackground: React.FC = () => (
  <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <radialGradient id="wr-sea" cx="50%" cy="46%" r="75%">
        <stop offset="0" stopColor={C.seaHi} />
        <stop offset="1" stopColor="#0A0F13" />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={1920} height={1080} fill="url(#wr-sea)" />
  </svg>
);

// Two faint folds across the sheet (map units), like a field map that lived in a pocket.
const CREASES: [number, number, number, number][] = [
  [520, -1600, 520, 1700],
  [-3200, 40, 2500, 40],
];

/**
 * The map: textured land (relief, mottling, forests, paper tooth, stains, engraved coasts: see MapTexture) under crisp
 * vectors: a faint graticule, the coastline, the river network, two paper folds and a parchment "lamp" that lights the
 * land around the camera focus. Geography is projected once (map units) and moved with ONE transform; strokes keep
 * their width with vector-effect, so glides and zooms stay cheap and crisp. Draw it on top of <SeaBackground/>.
 */
export const MapLayer: React.FC<{cam: Cam; cx: number; lamp?: number; river?: number; id: string; style?: React.CSSProperties}> = ({cam, cx, lamp = 1, river = 1, id, style}) => {
  const land = landPath();
  const grat = graticulePath();
  const riverD = useMemo(() => toD(niemenPts()), []);
  const rivers = riverPaths();
  const tf = `translate(${(cx - cam.x * cam.k).toFixed(2)} ${(540 - cam.y * cam.k).toFixed(2)}) scale(${cam.k.toFixed(5)})`;
  const px = 1 / cam.k; // one screen pixel in map units
  const line = {fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, vectorEffect: 'non-scaling-stroke' as const};
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, ...style}}>
      <MapTexture cam={cam} cx={cx} />
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <radialGradient id={`${id}-lamp`} gradientUnits="userSpaceOnUse" cx={cam.x} cy={cam.y} r={860 / cam.k}>
            <stop offset="0" stopColor={C.parchment} stopOpacity={0.19 * lamp} />
            <stop offset="0.55" stopColor={C.parchment} stopOpacity={0.07 * lamp} />
            <stop offset="1" stopColor={C.parchment} stopOpacity={0} />
          </radialGradient>
        </defs>
        <g transform={tf}>
          <path d={land} fill={`url(#${id}-lamp)`} />
          <path d={grat} {...line} stroke={C.parchment} strokeOpacity={0.065} strokeWidth={1} />
          <path d={land} {...line} stroke={C.border} strokeWidth={1.4} />
          {river > 0 ? (
            <g opacity={Math.min(1, river)}>
              {rivers.map((r) => (
                <path key={`${r.name}-u`} d={r.d} {...line} stroke={C.ink} strokeOpacity={0.3} strokeWidth={r.w + 2.6} />
              ))}
              {rivers.map((r) => (
                <path key={r.name} d={r.d} {...line} stroke={C.river} strokeOpacity={0.9} strokeWidth={r.w} />
              ))}
              <path d={riverD} {...line} stroke={C.ink} strokeOpacity={0.35} strokeWidth={5} />
              <path d={riverD} {...line} stroke={C.river} strokeOpacity={0.95} strokeWidth={2.6} />
            </g>
          ) : null}
          {CREASES.map(([x1, y1, x2, y2], i) => {
            const v = x1 === x2;
            const o = 1.5 * px;
            return (
              <g key={i}>
                <line x1={x1 + (v ? o : 0)} y1={y1 + (v ? 0 : o)} x2={x2 + (v ? o : 0)} y2={y2 + (v ? 0 : o)} stroke="#000" strokeOpacity={0.13} strokeWidth={3} vectorEffect="non-scaling-stroke" />
                <line x1={x1 - (v ? o : 0)} y1={y1 - (v ? 0 : o)} x2={x2 - (v ? o : 0)} y2={y2 - (v ? 0 : o)} stroke={C.parchment} strokeOpacity={0.06} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};

/** Territory, sea and river names at a constant screen size (they never scale with the zoom). */
export const MapLabels: React.FC<{cam: Cam; cx: number; opacity: number; webcam: boolean}> = ({cam, cx, opacity, webcam}) => {
  if (opacity <= 0.001) return null;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(0.999, opacity), willChange: 'opacity'}}>
      {REGIONS.map((r) => {
        const [x, y] = lonLatToScreen(r.lon, r.lat, cam, cx);
        if (x < -700 || x > 2620 || y < -200 || y > 1280) return null;
        const fade = safeFade(x, y, (r.text.length * r.size * (r.italic ? 0.42 : 0.5 + r.spacing)) / 2, r.size, webcam);
        if (fade <= 0.01) return null;
        return (
          <text
            opacity={fade}
            key={r.text}
            x={x + (r.spacing * r.size) / 2}
            y={y}
            textAnchor="middle"
            fontFamily={r.italic ? SERIF : OSWALD}
            fontStyle={r.italic ? 'italic' : 'normal'}
            fontWeight={r.italic ? 600 : 500}
            fontSize={r.size}
            letterSpacing={`${r.spacing}em`}
            fill={r.italic ? C.frost : C.parchment}
            fillOpacity={r.italic ? 0.62 : 0.5}
            textRendering="geometricPrecision"
          >
            {r.text}
          </text>
        );
      })}
    </svg>
  );
};
```
#### `kit/Compass.tsx`
```tsx
import React from 'react';
import {C, SERIF} from './theme';

/** Half of a compass point: the lit half is solid gold, the shaded half is dark with a gold edge (an engraving look). */
const Point: React.FC<{len: number; wid: number; rot: number}> = ({len, wid, rot}) => (
  <g transform={`rotate(${rot})`}>
    <polygon points={`0,${-len} ${-wid},0 0,0`} fill={C.gold} fillOpacity={0.85} />
    <polygon points={`0,${-len} ${wid},0 0,0`} fill={C.ink} fillOpacity={0.55} stroke={C.gold} strokeWidth={1} strokeLinejoin="round" />
  </g>
);

/**
 * An engraved compass rose for the map beats, fixed in a corner of the frame: two thin rings with 32 ticks, four long
 * cardinal points, four short diagonal ones, and N above. Keep it small and quiet: it dresses the map, it never leads.
 */
export const Compass: React.FC<{x: number; y: number; size?: number; opacity: number}> = ({x, y, size = 150, opacity}) => {
  if (opacity <= 0.001) return null;
  const R = size / 2;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(0.999, opacity), willChange: 'opacity'}}>
      <g transform={`translate(${x} ${y})`}>
        <circle r={R * 0.74} fill="none" stroke={C.gold} strokeOpacity={0.55} strokeWidth={1.2} />
        <circle r={R * 0.66} fill="none" stroke={C.gold} strokeOpacity={0.35} strokeWidth={1} />
        {Array.from({length: 32}, (_, i) => {
          const a = (i / 32) * Math.PI * 2;
          const r0 = R * (i % 4 === 0 ? 0.6 : 0.66);
          return <line key={i} x1={Math.sin(a) * r0} y1={-Math.cos(a) * r0} x2={Math.sin(a) * R * 0.74} y2={-Math.cos(a) * R * 0.74} stroke={C.gold} strokeOpacity={0.45} strokeWidth={1} />;
        })}
        {[45, 135, 225, 315].map((r) => (
          <Point key={`d${r}`} len={R * 0.5} wid={R * 0.09} rot={r} />
        ))}
        {[0, 90, 180, 270].map((r) => (
          <Point key={`c${r}`} len={R * 0.92} wid={R * 0.13} rot={r} />
        ))}
        <circle r={R * 0.06} fill={C.gold} />
        <text y={-R * 1.04} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={34} fill={C.gold} textRendering="geometricPrecision">
          N
        </text>
      </g>
    </svg>
  );
};
```
#### `kit/Arrow.tsx`
```tsx
import React from 'react';
import {Cam, toScreen} from './camera';
import {P, arcLengths, between} from './path';

/**
 * A campaign arrow: a tapered body along a curved path, the head riding the tangent at the tip. It grows with `to`
 * (0..1 of the path length). `width(s)` gives the body width in map pixels at fraction s of the WHOLE path (taper it
 * to show an army shrinking); it scales gently with the zoom (k^0.4) so it stays readable at every scale.
 */
export const CampaignArrow: React.FC<{
  pts: P[];
  lens: number[];
  from?: number;
  to: number;
  cam: Cam;
  cx: number;
  width: (s: number) => number;
  fill: string;
  edge: string;
  opacity?: number;
  hatch?: boolean;
  id: string;
}> = ({pts, lens, from = 0, to, cam, cx, width, fill, edge, opacity = 1, hatch = false, id}) => {
  const total = lens[lens.length - 1];
  if (to <= from + 0.002 || opacity <= 0.001) return null;
  const scr = between(pts, lens, from * total, to * total).map((p) => toScreen(p, cam, cx));
  const sl = arcLengths(scr);
  const L = sl[sl.length - 1];
  if (L < 2) return null;
  const zk = Math.pow(cam.k, 0.4);
  const fracAt = (l: number) => from + ((to - from) * l) / L;
  const wTip = width(to) * zk;
  const headLen = Math.min(wTip * 2.1, L * 0.7);
  const headW = wTip * 2.5;
  const baseL = L - headLen;
  const left: P[] = [];
  const right: P[] = [];
  const center: P[] = [];
  const normalAt = (i: number) => {
    const a = scr[Math.max(0, i - 2)];
    const b = scr[Math.min(scr.length - 1, i + 2)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d] as P;
  };
  let lastI = 0;
  for (let i = 0; i < scr.length && sl[i] < baseL; i++) {
    const [nx, ny] = normalAt(i);
    const w = (width(fracAt(sl[i])) * zk) / 2;
    left.push([scr[i][0] + nx * w, scr[i][1] + ny * w]);
    right.push([scr[i][0] - nx * w, scr[i][1] - ny * w]);
    center.push(scr[i]);
    lastI = i;
  }
  // head base point on the path
  let j = lastI;
  while (j < scr.length - 1 && sl[j + 1] < baseL) j++;
  const u = Math.min(1, Math.max(0, (baseL - sl[j]) / Math.max(1e-9, sl[Math.min(j + 1, sl.length - 1)] - sl[j])));
  const nb = scr[Math.min(j + 1, scr.length - 1)];
  const base: P = [scr[j][0] + (nb[0] - scr[j][0]) * u, scr[j][1] + (nb[1] - scr[j][1]) * u];
  const tip = scr[scr.length - 1];
  const dx = tip[0] - base[0];
  const dy = tip[1] - base[1];
  const dd = Math.hypot(dx, dy) || 1;
  const hn: P = [-dy / dd, dx / dd];
  const wb = (width(fracAt(baseL)) * zk) / 2;
  const outline: P[] = [
    ...left,
    [base[0] + hn[0] * wb, base[1] + hn[1] * wb],
    [base[0] + (hn[0] * headW) / 2, base[1] + (hn[1] * headW) / 2],
    tip,
    [base[0] - (hn[0] * headW) / 2, base[1] - (hn[1] * headW) / 2],
    [base[0] - hn[0] * wb, base[1] - hn[1] * wb],
    ...right.reverse(),
  ];
  const d = outline.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + ' Z';
  const cd = center.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(0.999, opacity), willChange: 'opacity'}}>
      <defs>
        <filter id={`${id}-sh`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <pattern id={`${id}-hatch`} width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect width={12} height={12} fill={fill} />
          <rect width={5} height={12} fill="#000" opacity={0.34} />
        </pattern>
      </defs>
      <path d={d} fill="#000" opacity={0.5} transform="translate(0 6)" filter={`url(#${id}-sh)`} />
      <path d={d} fill={hatch ? `url(#${id}-hatch)` : fill} stroke={edge} strokeWidth={2.2} strokeLinejoin="round" />
      {center.length > 1 ? <path d={cd} fill="none" stroke="#FFFFFF" strokeOpacity={0.14} strokeWidth={Math.max(2, wTip * 0.3)} strokeLinecap="round" /> : null}
    </svg>
  );
};
```
#### `kit/Markers.tsx`
```tsx
import React from 'react';
import {safeFade} from './layout';
import {C, OSWALD, mix} from './theme';

/** Put markers inside one <svg width=1920 height=1080> overlay; add <MarkerDefs/> to it once. */
export const MarkerDefs: React.FC = () => (
  <defs>
    <filter id="wr-glow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="9" />
    </filter>
    <filter id="wr-msh" x="-20%" y="-20%" width="140%" height="160%">
      <feGaussianBlur stdDeviation="3" />
    </filter>
  </defs>
);

/** Military unit symbol (NATO style, infantry): a box with a cross. Red = invader, blue = defender. */
export const UnitBox: React.FC<{x: number; y: number; fill: string; opacity?: number}> = ({x, y, fill, opacity = 1}) => {
  if (opacity <= 0.001) return null;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} opacity={Math.min(0.999, opacity)}>
      <rect x={-31} y={-17} width={62} height={42} rx={3} fill="#000" opacity={0.45} filter="url(#wr-msh)" />
      <rect x={-31} y={-21} width={62} height={42} rx={3} fill={fill} stroke={C.cream} strokeWidth={2.5} />
      <path d="M-31 -21 L31 21 M31 -21 L-31 21" stroke={C.cream} strokeWidth={2.5} />
    </g>
  );
};

/**
 * City pin: a cream dot in a dark ring and a letterspaced Oswald label. `p` 0 -> 1 = appear (the label's tracking
 * tightens 0.22em -> 0.12em). `pulse` (0..1 phase, or undefined) adds a fixed-radius gold glow and a ring that expands.
 */
export const CityPin: React.FC<{
  x: number;
  y: number;
  label: string;
  p: number;
  anchor?: 'above' | 'below' | 'left' | 'right';
  size?: number;
  pulse?: number;
  webcam?: boolean;
  dy?: number; // nudge the label up (negative) or down, e.g. to clear an arrowhead
}> = ({x, y, label, p, anchor = 'above', size = 34, pulse, webcam = false, dy = 0}) => {
  const safe = safeFade(x, y - 26 + dy, (label.length * size * 0.66) / 2, size, webcam);
  if (p <= 0.001 || safe <= 0.01) return null;
  const s = Math.min(1, p * 1.6);
  const lp = Math.min(1, Math.max(0, (p - 0.25) / 0.75));
  const sp = mix(0.22, 0.12, lp);
  const pos =
    anchor === 'above'
      ? {tx: x + (sp * size) / 2, ty: y - 26 + dy, a: 'middle'}
      : anchor === 'below'
        ? {tx: x + (sp * size) / 2, ty: y + 26 + size * 0.8 + dy, a: 'middle'}
        : anchor === 'right'
          ? {tx: x + 22, ty: y + size * 0.36 + dy, a: 'start'}
          : {tx: x - 22 + sp * size, ty: y + size * 0.36 + dy, a: 'end'};
  return (
    <g opacity={safe}>
      {pulse !== undefined ? (
        <>
          <circle cx={x} cy={y} r={24} fill={C.gold} opacity={0.42} filter="url(#wr-glow)" />
          <circle cx={x} cy={y} r={12 + 30 * pulse} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.75 * (1 - pulse)} />
        </>
      ) : null}
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`}>
        <circle r={11} fill={C.ink} opacity={0.85} />
        <circle r={6.5} fill={C.cream} />
      </g>
      <text
        x={pos.tx}
        y={pos.ty}
        textAnchor={pos.a as 'middle'}
        fontFamily={OSWALD}
        fontWeight={500}
        fontSize={size}
        letterSpacing={`${sp}em`}
        fill={C.cream}
        opacity={Math.min(0.999, lp)}
        stroke={C.ink}
        strokeOpacity={0.55}
        strokeWidth={5}
        paintOrder="stroke"
        textRendering="geometricPrecision"
      >
        {label}
      </text>
    </g>
  );
};
```
#### `kit/Type.tsx`
```tsx
import React from 'react';
import {C, EASE, EASE_OUT, MONO, OSWALD, SERIF, TEXT_SHADOW, clamp01, mix, prog} from './theme';

/**
 * Documentary title: fades in while its letterspacing slowly tightens (0.25em -> 0.06em over 1.6 s); exits by fading
 * as it opens a touch. Centre it with a flex parent; paddingLeft balances the trailing letterspace.
 */
export const SpacedTitle: React.FC<{
  text: string;
  t: number;
  inAt: number;
  outAt: number;
  size: number;
  fps: number;
  color?: string;
  font?: string;
  weight?: number;
  italic?: boolean;
  from?: number;
  to?: number;
  style?: React.CSSProperties;
}> = ({text, t, inAt, outAt, size, fps, color = C.cream, font = SERIF, weight = 700, italic = false, from = 0.25, to = 0.06, style}) => {
  if (t < inAt || t >= outAt) return null;
  const p = prog(t, inAt, 1.6 * fps, EASE_OUT);
  const o = prog(t, outAt - 0.5 * fps, 0.5 * fps);
  const op = prog(t, inAt, 0.8 * fps) * (1 - o);
  const sp = mix(from, to, p) + 0.04 * o;
  return (
    <div
      style={{
        fontFamily: font,
        fontSize: size,
        fontWeight: weight,
        fontStyle: italic ? 'italic' : 'normal',
        color,
        letterSpacing: `${sp}em`,
        paddingLeft: `${sp}em`,
        whiteSpace: 'pre',
        lineHeight: 1,
        opacity: Math.min(0.999, op),
        textShadow: TEXT_SHADOW,
        transform: 'translateZ(0)',
        willChange: 'opacity',
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** Gold hairline that draws out from its centre, with a small diamond in the middle; retracts on exit. */
export const Hairline: React.FC<{t: number; inAt: number; outAt: number; width: number; fps: number; diamond?: boolean}> = ({t, inAt, outAt, width, fps, diamond = true}) => {
  if (t < inAt || t >= outAt) return null;
  const s = prog(t, inAt, 0.9 * fps) * (1 - prog(t, outAt - 0.45 * fps, 0.45 * fps));
  const dp = prog(t, inAt + 0.5 * fps, 0.4 * fps, EASE_OUT) * (1 - prog(t, outAt - 0.45 * fps, 0.3 * fps));
  return (
    <div style={{position: 'relative', width, height: 14}}>
      <div style={{position: 'absolute', left: 0, top: 6, width, height: 2, background: `linear-gradient(90deg, rgba(201,164,76,0) 0%, ${C.gold} 16%, ${C.gold} 84%, rgba(201,164,76,0) 100%)`, transform: `scaleX(${s.toFixed(4)})`}} />
      {diamond ? <div style={{position: 'absolute', left: width / 2 - 6, top: 1, width: 12, height: 12, background: C.gold, transform: `rotate(45deg) scale(${dp.toFixed(3)})`}} /> : null}
    </div>
  );
};

/** Typed text (dates, data) in mono at ~14 characters a second, a block caret while typing; fades on exit. */
export const TypeOn: React.FC<{text: string; t: number; inAt: number; outAt: number; size: number; fps: number; cps?: number; color?: string; font?: string}> = ({
  text,
  t,
  inAt,
  outAt,
  size,
  fps,
  cps = 14,
  color = C.cream,
  font = MONO,
}) => {
  if (t < inAt || t >= outAt) return null;
  const n = Math.min(text.length, Math.floor(((t - inAt) / fps) * cps));
  const typing = n < text.length || t - inAt < (text.length / cps + 0.5) * fps;
  const caretOn = typing && Math.floor((t - inAt) / (fps * 0.25)) % 2 === 0;
  const op = 1 - prog(t, outAt - 0.4 * fps, 0.4 * fps);
  return (
    <div style={{fontFamily: font, fontWeight: 500, fontSize: size, lineHeight: 1, color, whiteSpace: 'pre', textShadow: TEXT_SHADOW, opacity: Math.min(0.999, op), willChange: 'opacity'}}>
      {text.slice(0, n)}
      <span style={{display: 'inline-block', width: size * 0.55, height: size * 0.82, marginLeft: 4, verticalAlign: '-0.08em', background: C.gold, opacity: caretOn ? 0.9 : 0}} />
    </div>
  );
};

/** Date slate (top-left): a gold Oswald label, a hairline, then the date types on. Exits before the beat ends. */
export const DateSlate: React.FC<{label: string; date: string; t: number; dur: number; fps: number; x?: number; y?: number}> = ({label, date, t, dur, fps, x = 120, y = 100}) => {
  const out = dur - 0.15 * fps;
  if (t < 0 || t >= out) return null;
  const lo = prog(t, 0.1 * fps, 0.5 * fps) * (1 - prog(t, out - 0.45 * fps, 0.45 * fps));
  const hp = prog(t, 0.25 * fps, 0.7 * fps) * (1 - prog(t, out - 0.45 * fps, 0.45 * fps));
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      <div style={{fontFamily: OSWALD, fontWeight: 500, fontSize: 32, lineHeight: 1, letterSpacing: '0.26em', color: C.gold, textShadow: TEXT_SHADOW, opacity: Math.min(0.999, lo), willChange: 'opacity'}}>{label}</div>
      <div style={{width: 220, height: 2, margin: '16px 0 18px', background: C.gold, transformOrigin: 'left center', transform: `scaleX(${hp.toFixed(4)})`, opacity: 0.9}} />
      <TypeOn text={date} t={t} inAt={0.55 * fps} outAt={out} size={52} fps={fps} />
    </div>
  );
};

/** Darkens the top-left corner behind a slate so it reads over any map. */
export const CornerShade: React.FC<{opacity: number}> = ({opacity}) =>
  opacity <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1100, height: 560, opacity: Math.min(0.999, clamp01(opacity)), background: 'radial-gradient(ellipse 70% 70% at 0% 0%, rgba(6,9,11,0.78) 0%, rgba(6,9,11,0.45) 45%, rgba(6,9,11,0) 100%)', willChange: 'opacity'}} />
  );

export {EASE};
```
#### `kit/Snow.tsx`
```tsx
import React from 'react';
import {random} from 'remotion';
import {C} from './theme';

/** Slow drifting snow (few flakes, deterministic). `sec` = seconds since it started. */
export const Snow: React.FC<{sec: number; opacity: number; count?: number}> = ({sec, opacity, count = 70}) => {
  if (opacity <= 0.001) return null;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(0.999, opacity), willChange: 'opacity'}}>
      <defs>
        <filter id="wr-snow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.3" />
        </filter>
      </defs>
      {Array.from({length: count}, (_, i) => {
        const sp = 28 + random(`sv${i}`) * 36;
        const y = ((random(`sy${i}`) * 1180 + sec * sp) % 1180) - 50;
        const x = random(`sx${i}`) * 2040 - 60 + Math.sin(sec * (0.4 + random(`sw${i}`) * 0.5) + i) * (14 + random(`sa${i}`) * 24) - sec * 14;
        const r = 1.3 + random(`sr${i}`) * 2.9;
        return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(2)} fill={C.cream} opacity={0.3 + random(`so${i}`) * 0.5} filter={r > 3.2 ? 'url(#wr-snow)' : undefined} />;
      })}
    </svg>
  );
};
```

## Example scenes
A chapter card (the opener) and a year timeline. Copy their patterns for new titles and rulers.
#### `kit/../scenes/ChapterCard.tsx`
```tsx
import React from 'react';
import {Hairline, SpacedTitle} from '../kit/Type';
import {C, OSWALD, SERIF} from '../kit/theme';

/** Chapter card: CHAPTER III, then THE ROAD TO / MOSCOW with tracking that tightens, a gold hairline and an italic line. */
export const ChapterCard: React.FC<{t: number; dur: number; fps: number; cx: number; webcam: boolean}> = ({t, dur, fps, cx, webcam}) => {
  const s = (x: number) => x * fps;
  const out = dur - s(0.15);
  return (
    <div style={{position: 'absolute', left: cx - 960, width: 1920, top: 268, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <SpacedTitle text="CHAPTER III" t={t} inAt={s(0.3)} outAt={out} size={40} fps={fps} font={OSWALD} weight={500} color={C.gold} from={0.6} to={0.34} />
      <div style={{height: 34}} />
      <SpacedTitle text="THE ROAD TO" t={t} inAt={s(0.7)} outAt={out} size={64} fps={fps} from={0.3} to={0.1} />
      <div style={{height: 10}} />
      <SpacedTitle text="MOSCOW" t={t} inAt={s(0.95)} outAt={out} size={webcam ? 190 : 210} fps={fps} />
      <div style={{height: 26}} />
      <Hairline t={t} inAt={s(1.6)} outAt={out} width={560} fps={fps} />
      <div style={{height: 22}} />
      <SpacedTitle text="Napoleon's invasion of Russia, 1812" t={t} inAt={s(2.2)} outAt={out} size={48} fps={fps} font={SERIF} weight={600} italic from={0.08} to={0.02} color="#E4D9BF" />
    </div>
  );
};
```
#### `kit/../scenes/Ruler.tsx`
```tsx
import React from 'react';
import {SpacedTitle} from '../kit/Type';
import {C, EASE_OUT, MONO, OSWALD, TEXT_SHADOW, mix, prog} from '../kit/theme';

// Day 0 = 1 June 1812, day 213 = 31 December 1812. Dates are the campaign's true dates.
const DAYS = 213;
const MONTH_STARTS = [0, 30, 61, 92, 122, 153, 183, 213];
const EVENTS = [
  {day: 23, date: '24 JUN', label: 'NIEMEN', up: true},
  {day: 98, date: '7 SEP', label: 'BORODINO', up: false},
  {day: 105, date: '14 SEP', label: 'MOSCOW', up: true},
  {day: 140, date: '19 OCT', label: 'RETREAT', up: false},
  {day: 196, date: 'DEC', label: 'NIEMEN', up: true},
];

/** A gold ruler of the year: month ticks, then event markers that drop in one by one, labels alternating above/below. */
export const Ruler: React.FC<{t: number; dur: number; fps: number; cx: number}> = ({t, dur, fps, cx}) => {
  if (t < 0 || t >= dur) return null;
  const s = (x: number) => x * fps;
  const out = dur - s(0.1);
  const fade = 1 - prog(t, out - s(0.45), s(0.45));
  const x0 = cx - 560;
  const x1 = cx + 560;
  const y = 600;
  const X = (d: number) => x0 + (d / DAYS) * (x1 - x0);
  const line = prog(t, s(0.25), s(1.0));
  return (
    <>
      <div style={{position: 'absolute', left: cx - 960, width: 1920, top: 236, display: 'flex', justifyContent: 'center'}}>
        <SpacedTitle text="1812" t={t} inAt={s(0.15)} outAt={out} size={124} fps={fps} color={C.cream} from={0.3} to={0.1} style={{fontVariantNumeric: 'lining-nums'}} />
      </div>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(0.999, fade), willChange: 'opacity'}}>
        <line x1={x0} y1={y} x2={mix(x0, x1, line)} y2={y} stroke={C.gold} strokeWidth={2.5} />
        {MONTH_STARTS.map((d, i) => {
          const x = X(d);
          const on = prog(t, s(0.25) + (d / DAYS) * s(1.0), s(0.2));
          return <line key={i} x1={x} y1={y - 10 * on} x2={x} y2={y + 10 * on} stroke={C.gold} strokeOpacity={0.8} strokeWidth={2} />;
        })}
        {EVENTS.map((e, i) => {
          const at = s(0.85 + i * 0.36);
          const p = prog(t, at, s(0.35), EASE_OUT);
          if (p <= 0) return null;
          const x = X(e.day);
          const dir = e.up ? -1 : 1;
          const stem = prog(t, at + s(0.1), s(0.3));
          const tp = prog(t, at + s(0.25), s(0.5));
          const sp = mix(0.3, 0.16, prog(t, at + s(0.25), s(0.9), EASE_OUT));
          const labelY = e.up ? y - 100 : y + 100 + 30;
          const dateY = e.up ? y - 152 : y + 152 + 34;
          return (
            <g key={i}>
              <line x1={x} y1={y + dir * 12} x2={x} y2={y + dir * (12 + 62 * stem)} stroke={C.gold} strokeOpacity={0.7} strokeWidth={1.5} />
              <rect x={-9} y={-9} width={18} height={18} fill={C.gold} stroke={C.ink} strokeWidth={2} transform={`translate(${x} ${y}) rotate(45) scale(${p.toFixed(3)})`} />
              <text x={x} y={dateY} textAnchor="middle" fontFamily={MONO} fontWeight={500} fontSize={40} fill={C.cream} opacity={Math.min(0.999, tp)} textRendering="geometricPrecision" style={{textShadow: TEXT_SHADOW}}>
                {e.date}
              </text>
              <text x={x + (sp * 36) / 2} y={labelY} textAnchor="middle" fontFamily={OSWALD} fontWeight={500} fontSize={36} letterSpacing={`${sp}em`} fill={C.gold} opacity={Math.min(0.999, tp)} textRendering="geometricPrecision">
                {e.label}
              </text>
            </g>
          );
        })}
      </svg>
    </>
  );
};
```

## Wiring a video (the skeleton)
```tsx
const BEATS = [
  {id: 'open', sec: 5}, {id: 'map', sec: 5}, {id: 'advance', sec: 6}, {id: 'battle', sec: 5}, {id: 'return', sec: 3},
];
// A route = a smooth spline through real places (lon/lat -> map px); arrows and units follow it by fraction 0..1.
const ll = (c: {lon: number; lat: number}): P => proj(c.lon, c.lat);
const ROUTE = spline([proj(22.3, 54.72), ll(CITIES.kovno), ll(CITIES.vilna), ll(CITIES.vitebsk), ll(CITIES.smolensk)], 48);
const ROUTE_L = arcLengths(ROUTE);
type Stage = {to: Cam; at: number; len: number; lin?: boolean};
// Camera inside a beat: sequential moves (seconds from the beat start); eased glides, linear slow pushes.
const stageCam = (from: Cam, stages: Stage[], sec: number): Cam => {
  let cur = from;
  for (const s of stages) {
    const p = clamp01((sec - s.at) / Math.max(0.001, s.len));
    if (p <= 0) return cur;
    if (p < 1) return mixCam(cur, s.to, s.lin ? p : EASE(p));
    cur = s.to;
  }
  return cur;
};
export const MyMap: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const {cx} = getLayout(webcam);
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const lt = (id: string) => frame - T.start(id);
  const sec = (id: string) => lt(id) / 50;
  const room = view(17.5, 52.3, 0.5), river = view(24.5, 54.8, 1.25), east = view(28.4, 55.05, 1.0);
  const cam =
    frame < T.end('open') ? room
    : frame < T.end('map') ? stageCam(room, [{to: river, at: 0.2, len: 2.8}], sec('map'))
    : stageCam(river, [{to: east, at: 0, len: 2.6}, {to: push(east, 1.04), at: 2.6, len: 3.4, lin: true}], sec('advance'));
  const pArrow = prog(lt('advance'), 0.4 * 50, 4.6 * 50);      // 0..1 of the route, steady
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <FilmGate frame={frame} loopFrames={T.total}>
        <SeaBackground />
        <MapLayer cam={cam} cx={cx} id="map" />
        <MapLabels cam={cam} cx={cx} opacity={1} webcam={webcam} />
        <CampaignArrow id="adv" pts={ROUTE} lens={ROUTE_L} to={pArrow} cam={cam} cx={cx}
          width={(s) => mix(30, 17, s)} fill={C.red} edge={C.redEdge} />
      </FilmGate>
      <CornerShade opacity={1} />
      {/* pins (CityPin), units (UnitBox), DateSlate, scene titles here ... */}
      {frame < T.end('open') ? <ChapterCard t={lt('open')} dur={T.dur('open')} fps={50} cx={cx} webcam={webcam} /> : null}
      <FilmOverlay frame={frame} dust={0.26} grain={0.085} flicker={0.02} />
    </AbsoluteFill>
  );
};
```
Everything is keyed to `t` (frames since a beat started): entrances in the first second, exits in the last 0.5 s.
Change the projection centre (`rotate`, `center`, `parallels` in `geo.ts`) and `CITIES` for another region and war.

## Recipes
- **Chapter card (open, 4-5 s):** the blurred map room behind; `CHAPTER III` (Oswald 40, gold), the title in two sizes
  (Cormorant 64 + 190-210), letters tightening, a 560 px gold `Hairline`, an italic subtitle. Exits by fading.
- **Map reveal (4-5 s):** the room blur fades to the sharp map (1.1 s, starting right away: never a dark, empty second) while the camera glides to the first place;
  region labels fade in after the glide; a `DateSlate` top-left: an Oswald label (THE CROSSING) over a typed date.
- **Campaign advance (5-7 s):** `CampaignArrow` grows along the route at a steady pace (`to` = fraction), its width
  tapering 30 -> 17 px; `CityPin`s pop as the tip arrives (fully there when it touches them); two red `UnitBox`es
  follow 64 px beside the route behind the tip, two blue ones fall back ahead of it; the camera pushes slowly east.
- **Battle zoom (5 s):** `stageCam` zooms to the battlefield (k x 3-4) with zoom ghosts; a blue front line with teeth
  bends back (morph point arrays); a lower-third title (Cormorant caps over a gold hairline, bottom shade).
- **Archive (4-5 s):** painting-style sample images full frame: grayscale + sepia filter, a slow Ken Burns push, a
  splice flash between shots, film layer turned up, a small caption `ILLUSTRATIVE IMAGE` + an italic line.
- **Arrival (3-4 s):** the arrow reaches the capital; its big pin pulses with a fixed-size ring every 1.6 s.
- **Retreat (4-5 s):** a hatched arrow in the retreat red runs back west, thinner and thinner (width 26 -> 5 px), a
  cold colour wash over the map, slow `Snow`.
- **Year timeline (4 s):** the map darkens and clears; a gold line with month ticks and diamond markers, dates (mono
  40) and labels (Oswald 36) alternating above and below so neighbours never touch (see `Ruler`).
- **Loop / return (3 s):** blur back into the map room, ending exactly on frame 0's view.

## Workflow
1. Split the script into beats (one idea, 3-6 s each); write `BEATS` with what is on screen.
2. Pick the places: real coordinates for every city, river and route point (write the sources down). Dates true.
3. Plan the camera per beat (`view(lon, lat, zoom)`), then build arrows, pins and titles keyed to `t`.
4. QA with stills: `npx remotion still <CompId> out/f.png --frame=<n> --scale=0.5` every second, both ends of every
   camera move, and the last 3 + first 3 frames (the loop must be seamless). Check that no label sits under a slate,
   a title or the webcam.
5. Fix, re-check. Render only when the user approves.

## Talking-head mode (`webcam: true`)
The webcam card sits top-right (x 1520-1880, y 40-490). Centre content on x = 760 (`getLayout(true).cx`); keep
nothing important in x > 1470 && y < 530. Map labels and pins fade out automatically near the edges, under the date
slate and under the webcam (`safeFade`).

## Rules
- [ ] Real geography and true dates only. Routes follow the real roads and cities, in order.
- [ ] No photographs before photography existed: archival images are painting-style samples, captioned
      ILLUSTRATIVE IMAGE, with no people's faces and no claim about a real event.
- [ ] No modern flags or borders on a historical map, no gore, no neon. Gold, cream, red and blue only.
- [ ] Text >= 44 px (labels >= 32 px), readable >= 1.3 s; a label never sits under an arrowhead, a unit or a slate.
- [ ] Slow camera: glides >= 1.5 s, zoom in log space; slow pushes between glides so nothing freezes.
- [ ] Glows and pulses have a fixed radius; animate opacity, never the blur size.
- [ ] Film layer is seeded and loops; grain tiles and dust are painted once and cached. Never a CSS repeating gradient.
- [ ] Every element enters and exits; nothing pops in mid-move. Deterministic: `random(seed)`, no Math.random.
