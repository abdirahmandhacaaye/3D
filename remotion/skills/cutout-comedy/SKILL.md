---
name: cutout-comedy
description: >-
  Construction-paper cut-out comedy animation for YouTube, built in Remotion: an original paper-puppet cast (brass
  split-pin joints, swap mouths that flap, blinking oval eyes, patterned clothes) on a multiplane paper set (sky,
  hills, houses, foreground) under a rostrum camera that holds still and makes calm eased moves. Every paper piece
  moves on fours (12.5 fps stop-motion) while the camera runs at 50 fps. Fibre-textured paper, soft table shadows, a warm lamp and static film grain.
  Titles slap down word by word, torn paper subtitle strips with name tabs, snap zooms onto a paper sunburst for
  reactions, paper-tear and table-pan scene changes, notification bubbles, cardboard signs, a planted-foot walk. Use
  it for storytime animation, comedy sketches and skits, "paper cut-out comedy", "construction paper animation",
  "cut-out animation style", "animated sitcom style" or "cartoon episode" edits, explainers with characters, or to turn
  a script into a cartoon scene, with or without a talking-head webcam.
---

# Cut-out Comedy

A cartoon episode made of construction paper and shot on a rostrum stand. Flat, saturated craft-paper colours with
real fibre texture, every piece cut by hand with scissors and casting a soft shadow on the piece below. Puppets are
pinned together with brass split pins and animated on fours like stop-motion; only the camera moves smoothly: it holds
perfectly still on each framing and makes calm eased moves between framings. Jokes land with slapped titles, snap zooms and paper sunbursts.

## The look
- **Paper surface:** every piece = a flat colour + ONE fibre overlay painted once on a canvas (mottling, light and
  dark fibres, pulp specks; 4 offsets `tex 0-3` so neighbours never match) + a soft brown table shadow (`sh` 1 small
  piece, 2 puppet, 3 set piece, 4 lifted in the air). Edges have a fixed hand-cut wobble. No outlines, no gradients
  (the one exception: brass pins). A warm lamp (soft-light pool top-left of centre, multiply vignette) and baked
  static grain sit over everything.
- **Palette:** sky `#7CC6F2`, grass `#67B852` / `#4C9A40`, red `#E2453C`, yellow `#F7C844`, orange `#F28C38`,
  purple `#8A5CC7`, blue `#3F7FD0`, teal `#3FB7A9`, pink `#F29BA4`, brown `#8A5A3C`, cardboard `#C99B66`, cream
  `#FBF3DF`, paper `#FFFDF6`, ink `#1E1E1E`; skins `#F5C9A0`, `#C68A5A`, `#8D5A3B`. Darker or lighter sheets come
  from `shade(hex, k)`.
- **Type:** Luckiest Guy for titles, signs and punch words (white paper letters on a thick ink backing, fibres on
  top); Nunito 800/900 for subtitles, labels and bubbles.
- **Motion:** paper on fours: sample every paper animation at `onFours(frame)` (a new pose every 4 frames), each step
  a deliberate drawing. Slaps lay the piece down over held steps `[1.16, 1.05, 1.01, 1]` (lifted shadow first, never
  bouncing past 1); bubbles grow in without overshoot. No smears, no ghosts, no blur; once down, text and props lie
  perfectly still. On holds a puppet breathes (`breathe()`: a 2 px rise and settle over ~2.2 s, phase per puppet).
  The camera is the ONE thing on the smooth 50 fps clock, and it never drifts on a hold.
- **Puppets:** ~3.2 heads tall, ears, nose, cheeks, oval eyes with dot pupils, mitten hands, brass pins at shoulder
  and elbow. Acting = swapping parts: 10 mouths (`talk()` flaps them), brows, lids (`blink()`), eye size, pupils,
  sweat drop; arms by two-bone `reach()`; legs by the planted-foot `walk()`. Every puppet gets its own body
  (`look.build`: torso width, head size, leg length), hair (incl. `long`) and outfit (hoodie, stripes, dots, collar,
  shirt and `tie`, `overalls`), so a cast never looks stamped out.
- **Text reveals:** `SlapTitle` (one word per slap, peels off upward), `Strip` (torn subtitle strip with a coloured
  name tab, slides in from the left on fours, out to the right), `Label` (a paper card that slaps on and lifts off).
- **Signature devices:** stepped snap zoom (3 steps) that lands on a paper sunburst panic backdrop; the paper TEAR
  (the old sheet rips in two, white fibrous edges, halves pulled apart on fours); the TABLE PAN (the camera glides,
  eased and crisp, across a green cutting mat to the next sheet); notification bubbles that grow over heads (few and
  big, no badges); a cardboard sign flipped over on fours; `Torn` sheets (a ripped top edge with the pale paper core
  showing) for hills and ground strips (kit/paper.tsx: ready to use; the showcase's own sets do not use them yet).

## Setup
1. `npx create-video@latest --blank` (or use the user's Remotion project).
2. `npm i @remotion/google-fonts @remotion/layout-utils`
3. Put the kit below in `src/cutout-comedy/kit/` and scenes in `src/cutout-comedy/scenes/`. Composition: 1920x1080,
   50 fps, duration = `makeTimeline(BEATS, 50).total`. Fonts load at module level in `theme.ts`; anything that
   measures text waits for `useFontsReady()`.

## The kit
#### `kit/theme.ts`
```ts
// Cut-out Comedy theme: craft-paper palette, fonts, easing, the 12.5 fps "on fours" clock and the font-ready gate.
import {loadFont as loadLuckiest} from '@remotion/google-fonts/LuckiestGuy';
import {loadFont as loadNunito} from '@remotion/google-fonts/Nunito';
import {useEffect, useState} from 'react';
import {continueRender, delayRender, Easing, random} from 'remotion';

const lucky = loadLuckiest('normal', {weights: ['400'], subsets: ['latin']});
const nunito = loadNunito('normal', {weights: ['800', '900'], subsets: ['latin']});
export const TITLE = lucky.fontFamily; // titles, signs, punch words (white fill + thick ink backing)
export const BODY = nunito.fontFamily; // captions, labels, bubbles (800-900)

// Saturated construction-paper colours. Pieces are FLAT colours; texture and light come from the paper overlay.
export const C = {
  sky: '#7CC6F2', skyPale: '#A9DBF6', grass: '#67B852', grassDark: '#4C9A40', grassPale: '#8CCB6E', leaf: '#3D8B3A',
  red: '#E2453C', redDark: '#B8322B', yellow: '#F7C844', orange: '#F28C38', purple: '#8A5CC7', purpleDark: '#6B44A3',
  blue: '#3F7FD0', blueDark: '#2D5FA8', pink: '#F29BA4', teal: '#3FB7A9', brown: '#8A5A3C', brownDark: '#5E3B26',
  cream: '#FBF3DF', paper: '#FFFDF6', card: '#C99B66', cardDark: '#A87B4A', grey: '#9EA3A8', greyDark: '#6B7076',
  road: '#5F646B', skin1: '#F5C9A0', skin2: '#C68A5A', skin3: '#8D5A3B', ink: '#1E1E1E', pin: '#D9A93F',
};

export const STEP = 4; // 50 fps / 4 = 12.5 fps: every paper piece moves "on fours", like stop-motion
/** The stepped frame: sample ALL paper animation at this (the camera alone runs on the smooth 50 fps clock). */
export const onFours = (f: number) => Math.floor(f / STEP) * STEP;

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
export const EASE = {
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  soft: Easing.bezier(0.45, 0, 0.55, 1),
};
/** Eased 0..1 progress of the window [from, from + len] in frames. */
export const prog = (t: number, from: number, len: number, ease: (x: number) => number = EASE.inOut) =>
  ease(clamp01((t - from) / Math.max(1, len)));
/** Darker (k < 0) or lighter (k > 0) shade of a hex colour: the next sheet of paper in the pack. */
export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), t = k < 0 ? 0 : 255, a = Math.abs(k);
  const ch = (v: number) => Math.round(v + (t - v) * a);
  return `#${((1 << 24) | (ch(n >> 16) << 16) | (ch((n >> 8) & 255) << 8) | ch(n & 255)).toString(16).slice(1)}`;
};
/** A puppet breathing on a hold: the body rises 2 px and settles over ~2.2 s, sampled on the stepped clock (sub-pixel
 *  steps, so it reads as life, never as a jump). seed shifts the phase so a crowd never breathes in sync. */
export const breathe = (sf: number, seed = 0) => -1 + Math.cos(((sf + seed * 13) / 110) * Math.PI * 2);
/** Seeded -1..1 (deterministic, never Math.random). */
export const rnd = (key: string | number) => random(`cc-${key}`) * 2 - 1;
/** Paper-slap settle on held frames: lifted in the air (big, longer shadow), then laid down flat in two smaller steps,
 *  never bouncing past 1. Index = steps since the slap. */
export const SLAP = [1.16, 1.05, 1.01, 1];
export const slapScale = (stepsIn: number) => (stepsIn < 0 ? 0 : SLAP[Math.min(SLAP.length - 1, stepsIn)]);

let isReady = false;
const ready = Promise.all([lucky.waitUntilDone(), nunito.waitUntilDone()]).then(() => void (isReady = true));
/** Mount measured text only once the fonts are in (a measurement taken earlier is cached with the fallback font). */
export const useFontsReady = () => {
  const [handle] = useState(() => (isReady ? null : delayRender('cutout fonts')));
  const [ok, setOk] = useState(isReady);
  useEffect(() => void (ok || ready.then(() => setOk(true))), [ok]);
  useEffect(() => void (ok && handle !== null && continueRender(handle)), [ok, handle]);
  return ok;
};
```
#### `kit/layout.ts`
```ts
// Talking-head mode: the webcam card sits top-right (x 1520-1880, y 40-490). Content is centred on x = 760 and nothing
// important goes in x > 1470 && y < 530 (the paper set may run under it). Full mode centres on x = 960.
export type Layout = {cx: number; cy: number; maxW: number; webcam: boolean};
export const getLayout = (webcam: boolean): Layout => ({cx: webcam ? 760 : 960, cy: 540, maxW: webcam ? 1260 : 1560, webcam});
```
#### `kit/timeline.ts`
```ts
// Beats -> frames. Every animation is keyed to a beat start or end, so changing one beat's length re-times the rest.
export type BeatLike = {id: string; sec: number};
export const makeTimeline = (beats: BeatLike[], fps: number) => {
  const starts: number[] = [];
  let acc = 0;
  for (const b of beats) {
    starts.push(Math.round(acc * fps));
    acc += b.sec;
  }
  const total = Math.round(acc * fps);
  const index = (id: string) => {
    const i = beats.findIndex((b) => b.id === id);
    if (i < 0) throw new Error(`Unknown beat "${id}"`);
    return i;
  };
  const start = (id: string) => starts[index(id)];
  const end = (id: string) => starts[index(id) + 1] ?? total;
  return {start, end, dur: (id: string) => end(id) - start(id), total, fps, sec: (s: number) => Math.round(s * fps)};
};
export type Timeline = ReturnType<typeof makeTimeline>;
```
#### `kit/paper.tsx`
```tsx
// Construction paper: one fibre texture painted ONCE (canvas -> PNG), hand-cut shapes with a fixed wobble, and soft
// table shadows. Every piece = flat craft colour + the fibre overlay + a drop shadow. No outlines, no gradients.
import React from 'react';

export type Pt = [number, number];
const mulberry = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const TILE = 1024;
let tileUrl = '';
/** Tileable fibre overlay (transparent PNG): soft mottling, light + dark fibres, pulp specks. Works on any colour. */
export const paperTile = () => {
  if (tileUrl || typeof document === 'undefined') return tileUrl;
  const c = Object.assign(document.createElement('canvas'), {width: TILE, height: TILE});
  const g = c.getContext('2d');
  if (!g) return '';
  const r = mulberry(9157);
  const octs = ([[4, 0.5], [8, 0.3], [24, 0.16], [96, 0.12]] as const).map(([n, amp]) => ({n, amp, v: Array.from({length: n * n}, () => r() * 2 - 1)}));
  const img = g.createImageData(TILE, TILE), d = img.data;
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      let v = (r() - 0.5) * 0.22; // fine tooth + 4 octaves of smooth value noise (mottling)
      for (const o of octs) {
        const fx = (x / TILE) * o.n, fy = (y / TILE) * o.n, x0 = Math.floor(fx), y0 = Math.floor(fy);
        const sx = (fx - x0) * (fx - x0) * (3 - 2 * (fx - x0)), sy = (fy - y0) * (fy - y0) * (3 - 2 * (fy - y0));
        const at = (xx: number, yy: number) => o.v[(yy % o.n) * o.n + (xx % o.n)];
        const a = at(x0, y0), b = at(x0 + 1, y0), cc = at(x0, y0 + 1), dd = at(x0 + 1, y0 + 1);
        v += o.amp * (a + (b - a) * sx + (cc - a) * sy + (a - b - cc + dd) * sx * sy);
      }
      const k = (y * TILE + x) * 4, light = v >= 0; // light fibres on top, warm brown ones below
      d.set(light ? [255, 252, 244, Math.min(255, v * 30)] : [52, 36, 20, Math.min(255, -v * 40)], k);
    }
  g.putImageData(img, 0, 0);
  // draw near an edge = draw again on the far side, so the tile repeats without seams
  const wrap = (fn: (ox: number, oy: number) => void, x: number, y: number, m: number) => {
    for (const ox of [-TILE, 0, TILE]) for (const oy of [-TILE, 0, TILE]) if (x + ox > -m && x + ox < TILE + m && y + oy > -m && y + oy < TILE + m) fn(ox, oy);
  };
  for (let i = 0; i < 4200; i++) {
    const x = r() * TILE, y = r() * TILE, len = 5 + r() * 20, a = r() * Math.PI * 2, bend = (r() - 0.5) * 9;
    g.strokeStyle = r() < 0.6 ? `rgba(255,253,245,${(0.1 + r() * 0.24).toFixed(3)})` : `rgba(48,32,16,${(0.05 + r() * 0.11).toFixed(3)})`;
    g.lineWidth = 0.5 + r() * 0.9;
    const ex = Math.cos(a) * len, ey = Math.sin(a) * len;
    wrap((ox, oy) => (g.beginPath(), g.moveTo(x + ox, y + oy), g.quadraticCurveTo(x + ox + ex / 2 - (ey / len) * bend, y + oy + ey / 2 + (ex / len) * bend, x + ox + ex, y + oy + ey), g.stroke()), x, y, 30);
  }
  for (let i = 0; i < 900; i++) {
    const x = r() * TILE, y = r() * TILE, rad = r() < 0.12 ? 1.4 + r() * 1.3 : 0.4 + r() * 0.9;
    g.fillStyle = r() < 0.75 ? `rgba(40,26,12,${(0.12 + r() * 0.3).toFixed(3)})` : `rgba(255,255,250,${(0.2 + r() * 0.3).toFixed(3)})`;
    wrap((ox, oy) => (g.beginPath(), g.ellipse(x + ox, y + oy, rad, rad * (0.6 + r() * 0.4), r() * 3, 0, Math.PI * 2), g.fill()), x, y, 4);
  }
  tileUrl = c.toDataURL('image/png');
  return tileUrl;
};

// Four offsets of the same tile (tex 0-3), so neighbouring pieces never show the same fibres.
const OFFS = [[0, 0, 0], [371, 529, 90], [613, 211, 180], [157, 787, 270]];
// Table shadows: [dx, dy, blur, opacity, pad %] for 1 small piece, 2 puppet, 3 set piece, 4 lifted in the air.
const SHADOWS = [[2.2, 3, 1.8, 0.3, 40], [5, 8, 4.5, 0.3, 22], [3.5, 5, 3.5, 0.28, 16], [12, 18, 9, 0.32, 30]];
/** Mount ONCE at the root (before the scenes): the fibre patterns, the brass gradient and the shadow filters. */
export const PaperDefs: React.FC = () => {
  const tile = paperTile();
  return (
    <svg width={0} height={0} style={{position: 'absolute', left: 0, top: 0}} aria-hidden>
      <defs>
        {OFFS.map(([ox, oy, rot], i) => (
          <pattern key={i} id={`cc-t${i}`} patternUnits="userSpaceOnUse" width={TILE} height={TILE} patternTransform={`translate(${ox} ${oy}) rotate(${rot})`}>
            {tile ? <image href={tile} width={TILE} height={TILE} /> : null}
          </pattern>
        ))}
        <radialGradient id="cc-brass" cx="0.38" cy="0.34" r="0.7">
          {([[0, '#FFF0B8'], [0.35, '#E7BE5A'], [1, '#8C6420']] as const).map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
        </radialGradient>
        {SHADOWS.map(([dx, dy, sd, op, pad], i) => (
          <filter key={i} id={`cc-s${i + 1}`} x={`${-pad}%`} y={`${-pad}%`} width={`${100 + pad * 2.4}%`} height={`${100 + pad * 2.4}%`} colorInterpolationFilters="sRGB">
            <feDropShadow dx={dx} dy={dy} stdDeviation={sd} floodColor="#2A1806" floodOpacity={op} />
          </filter>
        ))}
      </defs>
    </svg>
  );
};

// ---------- hand-cut shapes (generated once, cached; the wobble is fixed per piece, never per frame) ----------
const cache = new Map<string, string>();
const memo = (key: string, fn: () => string) => cache.get(key) ?? (cache.set(key, fn()), cache.get(key) as string);
const f1 = (v: number) => Math.round(v * 10) / 10;
/** A periodic wobble (whole cycles around the outline) so closed shapes join seamlessly. */
const wobbler = (seed: number) => {
  const r = mulberry(seed), ph = Array.from({length: 6}, () => r() * Math.PI * 2);
  return (u: number) => ph.reduce((a, p, k) => a + Math.sin(Math.PI * 2 * (k + 2) * u + p) / (k + 2), 0) * 0.55 + (r() - 0.5) * 0.35;
};
/** Smooth closed outline through points (quadratic through midpoints): scissor-cut curves. */
export const smooth = (pts: Pt[]) => {
  const n = pts.length, mid = (i: number) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  let d = `M${f1(mid(0)[0])} ${f1(mid(0)[1])}`;
  for (let i = 1; i <= n; i++) d += `Q${f1(pts[i % n][0])} ${f1(pts[i % n][1])} ${f1(mid(i)[0])} ${f1(mid(i)[1])}`;
  return d + 'Z';
};
/** Hand-cut ellipse. p > 2 squares it off (2.6 = a soft rounded square, 6 = a rounded box). */
export const blob = (seed: number, cx: number, cy: number, rx: number, ry: number, wob = 1.2, p = 2) =>
  memo(`b${seed}|${cx}|${cy}|${rx}|${ry}|${wob}|${p}`, () => {
    const w = wobbler(seed), n = Math.max(24, Math.min(120, Math.round((rx + ry) / 5))), e = 2 / p;
    return smooth(Array.from({length: n}, (_, i): Pt => {
      const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = 1 + (w(i / n) * wob) / Math.max(8, (rx + ry) / 2);
      return [cx + Math.sign(c) * Math.pow(Math.abs(c), e) * rx * k, cy + Math.sign(s) * Math.pow(Math.abs(s), e) * ry * k];
    }));
  });
/** Hand-cut polygon: straight scissor runs with a slight drift, crisp corners. */
export const poly = (seed: number, pts: Pt[], wob = 0.9, seg = 22) =>
  memo(`p${seed}|${pts.join(';')}|${wob}|${seg}`, () => {
    const r = mulberry(seed);
    let d = '';
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(len / seg));
      const nx = -(q[1] - p[1]) / (len || 1), ny = (q[0] - p[0]) / (len || 1), ph = r() * 6;
      for (let j = 0; j < m; j++) {
        const u = j / m, o = j === 0 ? 0 : (Math.sin(u * 9 + ph) * 0.6 + (r() - 0.5) * 0.8) * wob * Math.sin(Math.PI * u);
        d += `${i === 0 && j === 0 ? 'M' : 'L'}${f1(p[0] + (q[0] - p[0]) * u + nx * o)} ${f1(p[1] + (q[1] - p[1]) * u + ny * o)}`;
      }
    });
    return d + 'Z';
  });
/** Hand-cut polygon with rounded corners of radius r (torsos, signs, houses). */
export const cut = (seed: number, pts: Pt[], r = 8, wob = 0.9, seg = 20) =>
  memo(`c${seed}|${pts.join(';')}|${r}|${wob}|${seg}`, () => {
    const rr = mulberry(seed), n = pts.length;
    const toward = (a: Pt, b: Pt, dist: number): Pt => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.min(dist, l / 2) / l;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    };
    let d = '';
    for (let i = 0; i < n; i++) {
      const v = pts[i], next = pts[(i + 1) % n], p1 = toward(v, pts[(i + n - 1) % n], r), p2 = toward(v, next, r), q1 = toward(next, v, r);
      d += `${i === 0 ? 'M' : 'L'}${f1(p1[0])} ${f1(p1[1])}Q${f1(v[0])} ${f1(v[1])} ${f1(p2[0])} ${f1(p2[1])}`;
      const len = Math.hypot(q1[0] - p2[0], q1[1] - p2[1]), m = Math.max(1, Math.round(len / seg));
      const nx = -(q1[1] - p2[1]) / (len || 1), ny = (q1[0] - p2[0]) / (len || 1), ph = rr() * 6;
      for (let j = 1; j < m; j++) {
        const u = j / m, o = (Math.sin(u * 7 + ph) * 0.6 + (rr() - 0.5) * 0.7) * wob * Math.sin(Math.PI * u);
        d += `L${f1(p2[0] + (q1[0] - p2[0]) * u + nx * o)} ${f1(p2[1] + (q1[1] - p2[1]) * u + ny * o)}`;
      }
    }
    return d + 'Z';
  });
/** Hand-cut box (corner radius r). */
export const box = (seed: number, x: number, y: number, w: number, h: number, r = 3, wob = 0.9) => cut(seed, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, wob);
/** A ragged torn line from a to b (points), for torn paper edges. */
export const tornLine = (seed: number, a: Pt, b: Pt, amp = 7, step = 9): Pt[] => {
  const r = mulberry(seed), len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(len / step));
  const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
  let drift = 0;
  return Array.from({length: n + 1}, (_, i) => {
    drift = drift * 0.7 + (r() - 0.5) * amp;
    const u = i / n, o = i === 0 || i === n ? 0 : drift + (r() - 0.5) * amp * 0.5;
    return [a[0] + (b[0] - a[0]) * u + nx * o, a[1] + (b[1] - a[1]) * u + ny * o] as Pt;
  });
};
export const ptsPath = (pts: Pt[], close = true) => pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`).join('') + (close ? 'Z' : '');

/** A torn sheet: its top edge from a to b is ripped by hand and the paper's pale core shows along the tear (a lighter
 *  ragged rim just above the coloured face); the other sides run straight down to `bottom`. For hills, grass strips,
 *  ground layers: the most "paper" edge there is. */
export const tornSheet = (seed: number, a: Pt, b: Pt, bottom: number, amp = 9, step = 16) => {
  const top = tornLine(seed, a, b, amp, step);
  const core = tornLine(seed + 1, [a[0], a[1] - 4], [b[0], b[1] - 4], amp * 0.6, step * 0.6);
  const body = (pts: Pt[]) => ptsPath([...pts, [b[0], bottom], [a[0], bottom]]);
  return {face: body(top), core: body(core)};
};

// ---------- pieces ----------
export type Sh = 0 | 1 | 2 | 3 | 4;
/** One paper piece: flat colour + fibre overlay (+ a soft table shadow: 1 small, 2 puppet, 3 set piece, 4 in the air). */
export const P: React.FC<{d: string; fill: string; tex?: number; sh?: Sh; tf?: string; op?: number}> = ({d, fill, tex = 0, sh = 0, tf, op}) => (
  <g filter={sh ? `url(#cc-s${sh})` : undefined} transform={tf} opacity={op}>
    <path d={d} fill={fill} />
    <path d={d} fill={`url(#cc-t${tex % 4})`} />
  </g>
);
/** A group of pieces that casts ONE shadow (cheaper than a shadow per piece). */
export const G: React.FC<{sh?: Sh; tf?: string; children: React.ReactNode; op?: number}> = ({sh = 0, tf, children, op}) => (
  <g filter={sh ? `url(#cc-s${sh})` : undefined} transform={tf} opacity={op}>{children}</g>
);
/** A torn sheet piece (see tornSheet): the pale core rim first, the coloured face on top, one shadow for both. */
export const Torn: React.FC<{seed: number; a: Pt; b: Pt; bottom: number; fill: string; core?: string; tex?: number; sh?: Sh; amp?: number}> = ({seed, a, b, bottom, fill, core = '#FBF5E6', tex = 0, sh = 3, amp = 9}) => {
  const t = tornSheet(seed, a, b, bottom, amp);
  return (
    <G sh={sh}>
      <P d={t.core} fill={core} tex={tex + 1} />
      <P d={t.face} fill={fill} tex={tex} />
    </G>
  );
};
/** A brass split-pin fastener: what holds the puppets' joints together. */
export const Pin: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 6}) => (
  <g><circle cx={x + 0.8} cy={y + 1.2} r={r} fill="#2A1806" opacity={0.35} /><circle cx={x} cy={y} r={r} fill="url(#cc-brass)" /><circle cx={x - r * 0.3} cy={y - r * 0.32} r={r * 0.28} fill="#FFF6D6" opacity={0.85} /></g>
);
```
#### `kit/Grain.tsx`
```tsx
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
```
#### `kit/Camera.tsx`
```tsx
// The rostrum camera over a multiplane paper set. The camera is the ONE thing on the smooth 50 fps clock: it holds
// perfectly still on a framing and makes calm eased moves between framings (and the stepped snap zoom for a joke); the
// paper on the set moves on fours. Planes at different depths give real parallax when it moves.
import React, {createContext, useContext} from 'react';
import {AbsoluteFill} from 'remotion';

/** x, y = the world point at the centre of the picture, z = zoom. World = a 1920x1080 stage (drawn past its edges). */
export type Cam = {x: number; y: number; z: number};
const CamCtx = createContext<{cam: Cam; cx: number}>({cam: {x: 960, y: 540, z: 1}, cx: 960});

export const Camera: React.FC<{cam: Cam; cx: number; children: React.ReactNode}> = ({cam, cx, children}) => (
  <CamCtx.Provider value={{cam, cx}}>
    <AbsoluteFill style={{overflow: 'hidden'}}>{children}</AbsoluteFill>
  </CamCtx.Provider>
);
const planeT = (cam: Cam, cx: number, d: number) => {
  const z = 1 + (cam.z - 1) * d;
  return {z, fx: 960 + (cam.x - 960) * d, fy: 540 + (cam.y - 540) * d, cx};
};
/** Where a world point on plane d lands on screen (to pin screen-space labels to the set). */
export const toScreen = (cam: Cam, cx: number, d: number, wx: number, wy: number) => {
  const p = planeT(cam, cx, d);
  return {x: cx + (wx - p.fx) * p.z, y: 540 + (wy - p.fy) * p.z, s: p.z};
};
/** A layer of the set. d = 1 main plane (characters), < 1 further away (sky 0.3, hills 0.5), > 1 nearer (foreground). */
export const Plane: React.FC<{d?: number; children: React.ReactNode}> = ({d = 1, children}) => {
  const {cam, cx} = useContext(CamCtx);
  const p = planeT(cam, cx, d);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${cx}px, 540px) scale(${p.z.toFixed(5)}) translate(${(-p.fx).toFixed(2)}px, ${(-p.fy).toFixed(2)}px)`}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>
    </div>
  );
};
```
#### `kit/Toon.tsx`
```tsx
// The paper puppet: an ORIGINAL cut-out kid, ~3.2 heads tall, with ears, a nose, cheeks, separate oval eyes with dot
// pupils, mitten hands with a thumb, patterned clothes and brass split pins at the shoulders and elbows (that is where
// the arms rotate). Origin = between the soles; 1 unit = 1 px at s = 1 (about 560 px tall). holdR / holdL = any
// paper prop drawn upright in that hand, centred on the palm (a phone, a mug, a sign). look.build gives each puppet its
// own body: wider or narrower (w), a bigger or smaller head, longer or shorter legs, so a cast never looks stamped out.
import React from 'react';
import {C, shade} from './theme';
import {blob, box, cut, G, P, Pin, poly} from './paper';

export type Mouth = 'smile' | 'flat' | 'mid' | 'open' | 'o' | 'grin' | 'frown' | 'wavy' | 'smirk' | 'grit';
export type Hair = 'messy' | 'bob' | 'bald' | 'puffs' | 'curly' | 'buzz' | 'ponytail' | 'cap' | 'long';
export type Look = {
  seed: number; skin: string; hair: string; style: Hair; top: string; top2: string;
  pattern: 'hoodie' | 'stripes' | 'dots' | 'collar' | 'plain' | 'tie' | 'overalls'; pants: string; shoes: string;
  hat?: string; glasses?: boolean; mustache?: boolean;
  /** body shape (all 1 = the default kid): w = torso + shoulder width, head = head size, legs = leg length */
  build?: {w?: number; head?: number; legs?: number};
};
/** Arms: [shoulder, elbow] degrees (shoulder + = out/up from the body, elbow + = forearm swings toward the body).
 *  Legs: + = foot to screen-right. dir = facing (0 front, 1 right, -1 left). lift = body offset (px, + = down). */
export type Pose = {aL?: [number, number]; aR?: [number, number]; lL?: number; lR?: number; tilt?: number; lift?: number; lean?: number; turn?: number; dir?: -1 | 0 | 1; sit?: boolean};
/** lids 0 open .. 1 shut, look = pupils (-1..1), eyes = eye size, pupil = pupil size, sweat = 0..1 drop slide. */
export type Face = {mouth?: Mouth; brows?: 'calm' | 'up' | 'mad' | 'sad'; lids?: number; look?: [number, number]; eyes?: number; pupil?: number; sweat?: number};

export const LEG = 150; // hip pivot to sole
const HIP = -150, SX = 74, SY = -328, UA = 86, FA = 70, HY = -458;
const INK = C.ink;

const MOUTH: Record<Mouth, string> = {
  smile: 'M-22 -5Q0 21 22 -5Q0 7 -22 -5Z',
  flat: 'M-16 -3.5L16 -3.5Q18 0 16 3.5L-16 3.5Q-18 0 -16 -3.5Z',
  mid: 'M-13 0Q-13 -9 0 -9Q13 -9 13 0Q13 10 0 10Q-13 10 -13 0Z',
  open: 'M-22 -8L22 -8Q23 22 0 26Q-23 22 -22 -8Z',
  o: 'M-9 0Q-9 -12 0 -12Q9 -12 9 0Q9 12 0 12Q-9 12 -9 0Z',
  grin: 'M-32 -9Q0 32 32 -9Q0 1 -32 -9Z',
  frown: 'M-19 8Q0 -12 19 8Q0 -1 -19 8Z',
  wavy: 'M-24 2Q-18 -5 -12 2T0 2T12 2T24 0L24 6Q18 0 12 7T0 7T-12 7T-24 8Z',
  smirk: 'M-18 3Q6 13 24 -9Q8 5 -18 3Z',
  grit: 'M-26 -13L26 -13Q33 -13 33 -6L33 6Q33 13 26 13L-26 13Q-33 13 -33 6L-33 -6Q-33 -13 -26 -13Z',
};

/** Two-bone reach: [shoulder, elbow] that put the RIGHT-side hand on (hx, hy) in body coords (elbow out and down).
 *  For the left arm call reach(-hx, hy). */
export const reach = (hx: number, hy: number): [number, number] => {
  const L2 = FA + 16, dx = hx - SX, dy = hy - SY;
  const D = Math.min(UA + L2 - 1, Math.max(Math.abs(UA - L2) + 1, Math.hypot(dx, dy)));
  const a = Math.atan2(dy, dx), k = Math.acos((UA * UA + D * D - L2 * L2) / (2 * UA * D));
  const cand = [a + k, a - k].map((t) => [SX + Math.cos(t) * UA, SY + Math.sin(t) * UA]);
  const [ex, ey] = cand[0][0] > cand[1][0] ? cand[0] : cand[1];
  const tx = SX + (dx / Math.hypot(dx, dy)) * D, ty = SY + (dy / Math.hypot(dx, dy)) * D;
  const p1 = Math.atan2(-(ex - SX), ey - SY), p12 = Math.atan2(-(tx - ex), ty - ey);
  const deg = (r: number) => (r * 180) / Math.PI;
  return [-deg(p1), deg(p12 - p1)];
};

const Hairdo: React.FC<{lk: Look; part: 'back' | 'front'; t: number}> = ({lk, part, t}) => {
  const h = lk.hair, s = lk.seed, dx = t * 8;
  if (part === 'back') {
    if (lk.style === 'bob') return <P d={blob(s + 40, 0, 4, 114, 106, 1.4, 2.4)} fill={h} tex={3} />;
    if (lk.style === 'ponytail') return <P d={blob(s + 41, 96, 26, 30, 62, 1.2)} fill={h} tex={3} sh={1} />;
    if (lk.style === 'puffs') return <G sh={1}><P d={blob(s + 42, -72, -84, 48, 46, 1.6)} fill={h} /><P d={blob(s + 43, 72, -84, 48, 46, 1.6)} fill={h} /></G>;
    if (lk.style === 'long') return <P d={cut(s + 63, [[-108, -30], [108, -30], [124, 168], [64, 182], [0, 172], [-64, 182], [-124, 168]], 40)} fill={h} tex={3} sh={1} />;
    return null;
  }
  switch (lk.style) {
    case 'messy': {
      const spikes = Array.from({length: 17}, (_, i): [number, number] => [Math.cos(Math.PI * (1 + i / 16)) * 104 * (i % 2 ? 1.17 : 1) + dx, Math.sin(Math.PI * (1 + i / 16)) * 98 * (i % 2 ? 1.17 : 1) - 16]);
      const fringe: [number, number][] = [[92, -30], [70, -48], [54, -30], [30, -52], [10, -32], [-14, -54], [-36, -32], [-60, -50], [-84, -30]].map(([x, y]) => [x + dx, y]);
      return <P d={poly(s + 44, [...spikes, ...fringe], 0.8, 14)} fill={h} tex={3} sh={1} />;
    }
    case 'bob':
      return <G sh={1}><P d={blob(s + 45, -86 + dx, 18, 26, 72, 1.1)} fill={h} tex={3} /><P d={blob(s + 46, 86 + dx, 18, 26, 72, 1.1)} fill={h} tex={2} /></G>;
    case 'bald':
      return <G sh={1}><P d={blob(s + 47, -90, -20, 20, 30, 1.2)} fill={h} /><P d={blob(s + 48, 90, -20, 20, 30, 1.2)} fill={h} /></G>;
    case 'curly': {
      const curls = Array.from({length: 9}, (_, i) => Math.PI * (1.08 + (0.84 * i) / 8)).map((a, i) => <P key={i} d={blob(s + 50 + i, Math.cos(a) * 92 + dx, Math.sin(a) * 84 - 22, 30, 28, 1.4)} fill={h} tex={i} />);
      return <G sh={1}><P d={blob(s + 49, dx, -40, 96, 58, 1.2)} fill={h} />{curls}</G>;
    }
    case 'puffs':
    case 'buzz':
    case 'ponytail':
    case 'long':
      return <P d={cut(s + 60, [[-102 + dx, -12], [-80 + dx, -70], [-30 + dx, -98], [30 + dx, -98], [80 + dx, -70], [102 + dx, -12], [70 + dx, -44], [0 + dx, -56], [-70 + dx, -44]], 26, 0.8)} fill={h} tex={3} sh={1} />;
    case 'cap': {
      const c = lk.hat ?? C.blue;
      return <G sh={1}><P d={blob(s + 61, dx, -46, 104, 64, 1, 2.4)} fill={c} /><P d={blob(s + 62, dx * 2.5 + 24, -24, 96, 17, 0.8, 3)} fill={shade(c, -0.2)} tex={2} /><circle cx={dx} cy={-108} r={7} fill={shade(c, -0.25)} /></G>;
    }
    default:
      return null;
  }
};

export const Toon: React.FC<{id: string; look: Look; x: number; y: number; s?: number; pose?: Pose; face?: Face; holdR?: React.ReactNode; holdL?: React.ReactNode; front?: React.ReactNode}> = ({id, look: lk, x, y, s = 1, pose = {}, face = {}, holdR, holdL, front}) => {
  const {aL = [8, 6], aR = [8, 6], tilt = 0, lift = 0, lean = 0, turn = 0, dir = 0, sit = false} = pose;
  const {mouth = 'smile', brows = 'calm', lids = 0, look = [0, 0], eyes = 1, pupil = 1, sweat} = face;
  const sd = lk.seed, top = lk.top, skinD = shade(lk.skin, -0.12), cheek = lk.skin === C.skin3 ? '#B9605A' : shade('#F0857F', 0.18);
  const W = lk.build?.w ?? 1, HS = lk.build?.head ?? 1, LG = lk.build?.legs ?? 1;
  const lL = pose.lL ?? (dir ? 0 : -4), lR = pose.lR ?? (dir ? 0 : 4), hipX = (dir ? 14 : 30) * W, legLen = (sit ? 74 : 118) * LG;
  const up = (LG - 1) * 118; // longer legs lift everything above the hips (the soles stay on the ground)
  const tx = turn * 14;
  const torso: [number, number][] = [[-78 * W, -352], [78 * W, -352], [92 * W, -150], [-92 * W, -150]];

  const leg = (side: -1 | 1, ang: number) => (
    <g transform={`translate(${side * hipX} ${HIP - up}) rotate(${-ang})`}>
      <P d={box(sd + (side > 0 ? 3 : 1), -22, -16, 44, legLen + 12, 16)} fill={dir && side === dir ? shade(lk.pants, -0.1) : lk.pants} tex={side > 0 ? 1 : 0} sh={1} />
      <P d={blob(sd + (side > 0 ? 4 : 2), (dir || side) * 11, legLen + 6, 34, 16, 0.8, 2.2)} fill={lk.shoes} tex={2} sh={1} />
    </g>
  );
  const arm = (side: -1 | 1, a: [number, number], held: React.ReactNode) => (
    <g transform={`translate(${side * SX * W} ${SY}) scale(${side} 1)`}>
      <G sh={1} tf={`rotate(${-a[0]})`}>
        <P d={box(sd + 10 + side, -20, -20, 40, UA + 28, 18)} fill={top} tex={side > 0 ? 1 : 3} />
        {lk.pattern === 'stripes' ? [26, 60].map((yy, i) => <P key={i} d={box(sd + 90 + i + side, -20, yy, 40, 14, 1)} fill={lk.top2} tex={i} />) : null}
        {lk.pattern === 'dots' ? [[-6, 22], [8, 52], [-5, 80]].map(([dx, yy], i) => <circle key={i} cx={dx} cy={yy} r={7} fill={lk.top2} />) : null}
        <Pin x={0} y={0} r={6} />
        <g transform={`translate(0 ${UA}) rotate(${a[1]})`}>
          <P d={box(sd + 12 + side, -18, -14, 36, FA + 6, 16)} fill={top} tex={side > 0 ? 2 : 0} />
          {lk.pattern === 'stripes' ? <P d={box(sd + 94 + side, -18, 22, 36, 13, 1)} fill={lk.top2} tex={2} /> : null}
          {lk.pattern === 'dots' ? <circle cx={4} cy={28} r={7} fill={lk.top2} /> : null}
          <P d={box(sd + 14 + side, -19, FA - 16, 38, 15, 6)} fill={shade(top, -0.16)} tex={1} />
          {held ? <g transform={`translate(0 ${FA + 14}) rotate(${a[0] - a[1]}) scale(${side} 1)`}>{held}</g> : null}
          <P d={blob(sd + 18 + side, 0, FA + 16, 22, 25, 0.9)} fill={lk.skin} tex={2} />
          <P d={blob(sd + 20 + side, -16, FA + 6, 9, 13, 0.6)} fill={lk.skin} tex={3} />
          <Pin x={0} y={0} r={5} />
        </g>
      </G>
    </g>
  );
  const eye = (side: -1 | 1) => {
    const ex = side * 31 + tx, ey = -6, rx = 18 * eyes, ry = 24 * eyes, cid = `${id}-e${side}`;
    return (
      <g key={side}>
        <clipPath id={cid}><ellipse cx={ex} cy={ey} rx={rx} ry={ry} /></clipPath>
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="#FFFDF7" />
        <circle cx={ex + look[0] * 7 * eyes} cy={ey + look[1] * 9 * eyes} r={7.5 * pupil} fill={INK} />
        <circle cx={ex + look[0] * 7 * eyes - 2.4 * pupil} cy={ey + look[1] * 9 * eyes - 2.6 * pupil} r={2.1 * pupil} fill="#FFFFFF" />
        {lids > 0.02 ? (
          <g clipPath={`url(#${cid})`}>
            <rect x={ex - rx - 2} y={ey - ry - 2} width={rx * 2 + 4} height={(ry * 2 + 4) * lids} fill={lk.skin} />
            <rect x={ex - rx - 2} y={ey - ry - 2 + (ry * 2 + 4) * lids - 3} width={rx * 2 + 4} height={3.5} fill={INK} />
          </g>
        ) : null}
      </g>
    );
  };
  const browY = brows === 'up' ? -54 : brows === 'mad' ? -40 : brows === 'sad' ? -47 : -45;
  const browR = brows === 'mad' ? 15 : brows === 'sad' ? -13 : brows === 'up' ? -6 : 0;
  const hasHood = lk.pattern === 'hoodie';

  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <G sh={2}>
        <g transform={`translate(0 ${lift})`}>
          {leg(-1, lL)}
          {leg(1, lR)}
          <g transform={`translate(0 ${-up}) rotate(${lean} 0 ${HIP})`}>
            <clipPath id={`${id}-torso`}><path d={cut(sd + 30, torso, 26)} /></clipPath>
            <P d={cut(sd + 30, torso, 26)} fill={top} tex={0} />
            <g clipPath={`url(#${id}-torso)`}>
              {lk.pattern === 'stripes' ? [0, 1, 2, 3, 4, 5].map((i) => <P key={i} d={box(sd + 70 + i, -100 * W, -340 + i * 34, 200 * W, 15, 1)} fill={lk.top2} tex={i} />) : null}
              {lk.pattern === 'dots' ? [0, 1, 2, 3, 4].flatMap((r) => [0, 1, 2, 3, 4].map((c) => <circle key={`${r}${c}`} cx={(-80 + c * 40 + (r % 2) * 20) * W} cy={-330 + r * 40} r={8} fill={lk.top2} />)) : null}
              {hasHood ? <P d={box(sd + 31, -62 * W, -238, 124 * W, 58, 18)} fill={shade(top, -0.13)} tex={2} sh={1} /> : null}
              {lk.pattern === 'overalls' ? (
                <G sh={1}>
                  <P d={cut(sd + 37, [[-60 * W, -292], [60 * W, -292], [66 * W, -140], [-66 * W, -140]], 10)} fill={lk.top2} tex={1} />
                  <P d={box(sd + 38, -26 * W, -270, 52 * W, 36, 6)} fill={shade(lk.top2, -0.14)} tex={2} />
                  {[-1, 1].map((sd2) => <P key={sd2} d={box(sd + 39 + sd2, sd2 * 46 * W - 9, -356, 18, 70, 4)} fill={lk.top2} tex={3} />)}
                </G>
              ) : null}
            </g>
            {lk.pattern === 'overalls' ? [-1, 1].map((sd2) => <Pin key={sd2} x={sd2 * 46 * W} y={-292} r={6} />) : null}
            {hasHood ? <g><P d={blob(sd + 32, 0, -354, 86 * W, 30, 1)} fill={shade(top, -0.24)} tex={3} />{[-24, 18].map((x, i) => <P key={i} d={box(sd + 33 + i, x * W, -346, 6, 60, 3)} fill={C.cream} sh={1} />)}</g> : null}
            {lk.pattern === 'collar' || lk.pattern === 'tie' ? <G sh={1}><P d={poly(sd + 35, [[-46 * W, -350], [0, -350], [-6, -312]])} fill={lk.pattern === 'tie' ? C.paper : lk.top2} /><P d={poly(sd + 36, [[0, -350], [46 * W, -350], [6, -312]])} fill={lk.pattern === 'tie' ? C.paper : lk.top2} /></G> : null}
            {lk.pattern === 'tie' ? (
              <G sh={1}>
                <P d={cut(sd + 47, [[-13, -344], [13, -344], [9, -322], [-9, -322]], 4)} fill={shade(lk.top2, -0.15)} tex={2} />
                <P d={poly(sd + 48, [[-9, -324], [9, -324], [20, -206], [0, -182], [-20, -206]], 0.5)} fill={lk.top2} tex={1} />
                <P d={box(sd + 49, -16, -270, 32, 9, 2)} fill={shade(lk.top2, 0.25)} tex={3} />
              </G>
            ) : null}
            {arm(-1, aL, holdL)}
            {arm(1, aR, holdR)}
            {front}
            <g transform={`translate(0 ${HY}) rotate(${tilt} 0 90) translate(0 90) scale(${HS}) translate(0 -90)`}>
              {!(turn > 0.45) ? <P d={blob(sd + 36, -97 + tx * 0.5, 4, 18, 22, 0.8)} fill={lk.skin} tex={1} sh={1} /> : null}
              {!(turn < -0.45) ? <P d={blob(sd + 37, 97 + tx * 0.5, 4, 18, 22, 0.8)} fill={lk.skin} tex={2} sh={1} /> : null}
              <Hairdo lk={lk} part="back" t={turn} />
              <P d={blob(sd + 38, 0, 0, 98, 90, 1.2, 2.5)} fill={lk.skin} tex={0} sh={1} />
              <P d={blob(sd + 39, -60 + tx * 0.7, 34, 13, 11, 0.6)} fill={cheek} tex={1} />
              <P d={blob(sd + 40, 60 + tx * 0.7, 34, 13, 11, 0.6)} fill={cheek} tex={2} />
              {eye(-1)}
              {eye(1)}
              <P d={box(sd + 41, -47 + tx, browY - 4, 32, 9, 4)} fill={shade(lk.hair, -0.1)} tf={`rotate(${browR} ${-31 + tx} ${browY})`} />
              <P d={box(sd + 42, 15 + tx, browY - 4, 32, 9, 4)} fill={shade(lk.hair, -0.1)} tf={`rotate(${-browR} ${31 + tx} ${browY})`} />
              <P d={blob(sd + 43, tx * 1.2, 21, 12, 9, 0.5)} fill={skinD} tex={3} sh={1} />
              {lk.mustache ? <P d={cut(sd + 44, [[-34 + tx, 38], [-4 + tx, 30], [4 + tx, 30], [34 + tx, 38], [20 + tx, 46], [0 + tx, 40], [-20 + tx, 46]], 6)} fill={shade(lk.hair, -0.05)} sh={1} /> : null}
              <g transform={`translate(${tx} ${lk.mustache ? 58 : 50})`}>
                <P d={MOUTH[mouth]} fill={INK} tex={1} />
                {mouth === 'open' ? <path d="M-12 18Q0 10 12 18Q8 24 0 24Q-8 24 -12 18Z" fill="#E86A6A" /> : null}
                {mouth === 'open' || mouth === 'grin' ? <path d={mouth === 'grin' ? 'M-24 -5Q0 2 24 -5L22 0Q0 7 -22 0Z' : 'M-18 -6L18 -6L17 -1L-17 -1Z'} fill="#FFFDF7" /> : null}
                {mouth === 'grit' ? <path d="M-23 -8.5H23Q28 -8.5 28 -3.5V3.5Q28 8.5 23 8.5H-23Q-28 8.5 -28 3.5V-3.5Q-28 -8.5 -23 -8.5ZM-15.5 -8.5V8.5H-12.5V-8.5ZM-1.5 -8.5V8.5H1.5V-8.5ZM12.5 -8.5V8.5H15.5V-8.5ZM-28 -1.5H-15.5V1.5H-28ZM-12.5 -1.5H-1.5V1.5H-12.5ZM1.5 -1.5H12.5V1.5H1.5ZM15.5 -1.5H28V1.5H15.5Z" fill="#FFFDF7" fillRule="evenodd" /> : null}
              </g>
              <Hairdo lk={lk} part="front" t={turn} />
              {lk.hat && lk.style !== 'cap' ? (
                <G sh={1}>
                  <P d={cut(sd + 45, Array.from({length: 15}, (_, i) => [Math.cos(Math.PI + (Math.PI * i) / 14) * 106 + tx * 0.4, Math.sin(Math.PI + (Math.PI * i) / 14) * 84 - 74] as [number, number]), 10, 1)} fill={lk.hat} tex={0} />
                  <P d={box(sd + 46, -112 + tx * 0.4, -98, 224, 40, 14)} fill={shade(lk.hat, -0.16)} tex={2} />
                  {Array.from({length: 13}, (_, i) => <rect key={i} x={-101 + i * 16 + tx * 0.4} y={-94} width={5} height={32} rx={2.5} fill={shade(lk.hat ?? C.red, -0.26)} opacity={0.55} />)}
                </G>
              ) : null}
              {lk.glasses ? (
                <G sh={1}>
                  {[-31, 31].map((ex) => <path key={ex} fillRule="evenodd" d={`M${ex + tx - 27} -6a27 27 0 1 0 54 0a27 27 0 1 0 -54 0ZM${ex + tx - 21} -6a21 21 0 1 1 42 0a21 21 0 1 1 -42 0Z`} fill="#2A2A30" />)}
                  <rect x={-6 + tx} y={-12} width={12} height={5} rx={2} fill="#2A2A30" />
                </G>
              ) : null}
              {sweat !== undefined && sweat > 0 ? (
                <G sh={1} tf={`translate(${84 + tx * 0.5} ${-46 + sweat * 64})`}><path d="M0 -20Q13 -2 11 8Q8 19 0 19Q-8 19 -11 8Q-13 -2 0 -20Z" fill="#9FD8F6" /><path d="M-5 4Q-6 10 -2 13" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" /></G>
              ) : null}
            </g>
          </g>
        </g>
      </G>
    </g>
  );
};

// ---------- acting helpers (all fed with the stepped frame) ----------
const FLAP: Mouth[] = ['mid', 'open', 'open', 'mid', 'flat', 'mid', 'open', 'mid', 'o', 'flat', 'open', 'mid'];
/** Mouth flaps through 3 shapes while talking (a new shape every step), rest shape otherwise. */
export const talk = (ts: number, from: number, to: number, seed = 0, rest: Mouth = 'smile'): Mouth =>
  ts >= from && ts < to ? FLAP[(Math.floor((ts - from) / 4) + seed) % FLAP.length] : rest;
/** Blink every ~3 s (seeded): shut for one step, half for the next. Returns the lid value to use. */
export const blink = (ts: number, seed: number, base = 0) => {
  const period = 140 + (seed % 5) * 12, ph = (ts + seed * 37) % period;
  return ph < 4 ? 1 : ph < 8 ? Math.max(base, 0.5) : base;
};
/** Planted-foot walk: legs, bounce and arm swing for a body that has travelled `dist` px (stepped). Feet never slide. */
export const walk = (dist: number, dir: 1 | -1) => {
  const max = (18 * Math.PI) / 180, S = 2 * LEG * Math.sin(max);
  const k = Math.floor(Math.abs(dist) / S), u = (Math.abs(dist) % S) / S;
  const th = Math.asin((S / 2 - u * S) / LEG) * (180 / Math.PI);
  const planted = k % 2 === 0 ? 'L' : 'R';
  const lift = LEG * (1 - Math.cos((th * Math.PI) / 180)) - 7 * Math.sin(Math.PI * u);
  const lL = (planted === 'L' ? th : -th) * dir, lR = (planted === 'L' ? -th : th) * dir;
  return {lL, lR, lift, swing: planted === 'L' ? th : -th};
};
```
#### `kit/Type.tsx`
```tsx
// Text the cut-out way. Titles = white paper letters on a thick ink backing, SLAPPED down one word per held frame,
// then lying perfectly still. Captions = paper strips that slide in on fours with the words already on them.
// All three are screen space (put them after the Camera) and take local STEPPED frames (ts, at, out).
import React from 'react';
import {measureText} from '@remotion/layout-utils';
import {BODY, C, rnd, shade, slapScale, TITLE, useFontsReady} from './theme';
import {box, P, ptsPath, tornLine} from './paper';

const abs: React.CSSProperties = {position: 'absolute', left: 0, top: 0};
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={10} height={10} style={{...abs, overflow: 'visible'}}>{children}</svg>;
export const titleW = (text: string, size: number) => measureText({text, fontFamily: TITLE, fontSize: size, fontWeight: '400'}).width;
export const bodyW = (text: string, size: number, weight: '800' | '900' = '900') => measureText({text, fontFamily: BODY, fontSize: size, fontWeight: weight}).width;

/** One cut-paper word (white letters, ink backing, fibres) drawn around its own centre. */
export const PaperWord: React.FC<{text: string; size: number; w: number; fill?: string; lifted?: boolean}> = ({text, size, w, fill = C.paper, lifted}) => {
  const W = w + size, H = size * 1.9;
  const t = {x: W / 2, y: H / 2 + size * 0.36, textAnchor: 'middle' as const, fontFamily: TITLE, fontSize: size, textRendering: 'geometricPrecision' as const};
  return (
    <svg width={W} height={H} style={{...abs, left: -W / 2, top: -H / 2, overflow: 'visible'}}>
      <g filter={`url(#cc-s${lifted ? 4 : 2})`}>
        <text {...t} fill={C.ink} stroke={C.ink} strokeWidth={size * 0.2} strokeLinejoin="round">{text}</text>
        <text {...t} fill={fill}>{text}</text>
        <text {...t} fill="url(#cc-t1)">{text}</text>
      </g>
    </svg>
  );
};

const FLY = [0, -14, -70, -230, -560, -1100]; // exit: each word peels up and away, one step after the other
/**
 * A title slapped on word by word. at[i] = when word i slaps, out = when the words peel off. Centred on cx
 * (measured), shrinks to fit maxW. Rotation per word is seeded (+-4 deg); once down, a word never moves.
 */
export const SlapTitle: React.FC<{words: string[]; at: number[]; out: number; ts: number; cx: number; y: number; size: number; maxW: number; fill?: string; seed?: number}> = ({words, at, out, ts, cx, y, size, maxW, fill, seed = 1}) => {
  const ok = useFontsReady();
  if (!ok) return null;
  const total0 = words.reduce((a, w) => a + titleW(w, size), 0) + size * 0.3 * (words.length - 1) + size * 0.24;
  const fs = total0 > maxW ? (size * maxW) / total0 : size, gap = fs * 0.3;
  const widths = words.map((w) => titleW(w, fs));
  let acc = cx - (widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1)) / 2;
  return (
    <>
      {words.map((w, i) => {
        const x = acc + widths[i] / 2;
        acc += widths[i] + gap;
        const k = Math.floor((ts - at[i]) / 4), e = Math.floor((ts - out) / 4) - i;
        if (k < 0 || e >= FLY.length - 1) return null;
        const fly = (ee: number) => (ee < 0 ? 0 : FLY[Math.min(FLY.length - 1, ee)]);
        const base = rnd(`${seed}-r${i}`) * 4;
        const sc = e >= 0 ? 1 + Math.min(e + 1, 3) * 0.04 : slapScale(k);
        const rot = base + (k === 0 ? base * 0.4 : 0) + (e > 0 ? e * 3 * Math.sign(base || 1) : 0);
        const dy = fly(e);
        return (
          <div key={w + i} style={{...abs, transform: `translate(${x.toFixed(1)}px, ${(y + dy).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc})`}}>
            <PaperWord text={w} size={fs} w={widths[i]} fill={fill} lifted={k === 0 || e >= 0} />
          </div>
        );
      })}
    </>
  );
};

const STRIP_IN = [-1, -0.36, -0.1, -0.02, 0];
const STRIP_OUT = [0, 0.04, 0.16, 0.42, 0.9, 1.6];
/**
 * Subtitle strip: a torn cream paper strip with the speaker's coloured name tab, sliding in from the left on fours
 * (big steps first, then smaller ones as it lands), holding still, then sliding out to the right.
 */
export const Strip: React.FC<{text: string; who?: string; color?: string; at: number; out: number; ts: number; cx: number; y: number; maxW: number; seed?: number; size?: number}> = ({text, who, color = C.red, at, out, ts, cx, y, maxW, seed = 3, size = 50}) => {
  const ok = useFontsReady();
  if (!ok || ts < at) return null;
  const tabFs = 34, tabW = who ? titleW(who, tabFs) + 40 : 0;
  const fs = bodyW(text, size) + tabW + 110 > maxW ? (size * (maxW - tabW - 110)) / bodyW(text, size) : size;
  const W = bodyW(text, fs) + 96 + (who ? tabW - 20 : 0), H = fs * 1.9, x0 = -W / 2, y0 = -H / 2;
  const kIn = Math.floor((ts - at) / 4), kOut = Math.floor((ts - out) / 4);
  if (kOut >= STRIP_OUT.length) return null;
  const travelIn = cx + W / 2 + 140, travelOut = 2060 - cx + W / 2;
  const offAt = (ki: number, ko: number) => (ko >= 0 ? STRIP_OUT[ko] * travelOut : STRIP_IN[Math.max(0, Math.min(ki, STRIP_IN.length - 1))] * travelIn);
  const off = offAt(kIn, kOut);
  const top = tornLine(seed, [x0 + 10, y0], [x0 + W - 10, y0], 1.6, 26), bot = tornLine(seed + 1, [x0 + W - 10, y0 + H], [x0 + 10, y0 + H], 1.6, 26);
  const right = tornLine(seed + 2, [x0 + W - 10, y0], [x0 + W - 10, y0 + H], 7, 7), left = tornLine(seed + 3, [x0 + 10, y0 + H], [x0 + 10, y0], 7, 7);
  const d = ptsPath([...top, ...right.slice(1), ...bot.slice(1), ...left.slice(1)]);
  return (
    <div style={{...abs, transform: `translate(${(cx + off).toFixed(1)}px, ${y}px) rotate(-1.2deg)`}}>
      <Svg>
        <g filter="url(#cc-s3)">
          <P d={d} fill={C.cream} tex={seed} />
        </g>
        <rect x={x0 + W - 70} y={y0 - 14} width={64} height={30} fill="#F3E6B6" opacity={0.78} transform={`rotate(8 ${x0 + W - 38} ${y0})`} />
        {who ? (
          <g transform={`rotate(-3 ${x0 + tabW / 2} 0)`}>
            <P d={box(seed + 7, x0 - 18, -tabFs * 0.95, tabW, tabFs * 1.9, 6)} fill={color} tex={seed + 1} sh={1} />
            <text x={x0 - 18 + tabW / 2} y={tabFs * 0.36} textAnchor="middle" fontFamily={TITLE} fontSize={tabFs} fill={C.paper} stroke={shade(color, -0.45)} strokeWidth={5} paintOrder="stroke" strokeLinejoin="round" textRendering="geometricPrecision">{who}</text>
          </g>
        ) : null}
        <text x={x0 + 48 + (who ? tabW - 20 : 0)} y={fs * 0.36} fontFamily={BODY} fontWeight={900} fontSize={fs} fill={C.ink} textRendering="geometricPrecision">{text}</text>
      </Svg>
    </div>
  );
};

const LABEL_OUT = [0.94, 0.74, 0.48, 0.22];
/** A paper card with a short line (MEANWHILE..., labels): slaps on, holds, lifts off. */
export const Label: React.FC<{text: string; at: number; out: number; ts: number; x: number; y: number; size?: number; bg?: string; ink?: string; rot?: number; font?: 'title' | 'body'; seed?: number}> = ({text, at, out, ts, x, y, size = 44, bg = C.yellow, ink = C.ink, rot = -2, font = 'title', seed = 9}) => {
  const ok = useFontsReady();
  const k = Math.floor((ts - at) / 4), e = Math.floor((ts - out) / 4);
  if (!ok || k < 0 || e >= LABEL_OUT.length) return null;
  const W = (font === 'title' ? titleW(text, size) : bodyW(text, size)) + size * 1.2, H = size * 1.75;
  return (
    <div style={{...abs, transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${e >= 0 ? LABEL_OUT[e] : slapScale(k)})`}}>
      <Svg>
        <g filter={`url(#cc-s${k === 0 || e >= 0 ? 4 : 3})`}>
          <P d={box(seed, -W / 2, -H / 2, W, H, 5)} fill={bg} tex={seed} />
        </g>
        <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={font === 'title' ? TITLE : BODY} fontWeight={font === 'title' ? 400 : 900} fontSize={size} fill={ink} textRendering="geometricPrecision">{text}</text>
      </Svg>
    </div>
  );
};
```
#### `kit/Transitions.tsx`
```tsx
// Scene changes the paper way. TablePan: the rostrum camera glides (smooth, 50 fps, eased) from one set sheet to the
// next one lying beside it on a green cutting mat, lifting a touch mid-move (no blur: the sheets stay crisp).
// Tear: the old sheet is ripped in two (white torn fibres on both edges) and the halves are pulled away ON FOURS.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Pt, ptsPath, tornLine} from './paper';
import {clamp01, EASE} from './theme';

const W = 1920, H = 1080, GAP = 96;
const mat = (
  <AbsoluteFill style={{background: '#22463C'}}>
    <svg width={W} height={H}>
      <rect width={W} height={H} fill="url(#cc-t2)" />
      {Array.from({length: 49}, (_, i) => <rect key={`v${i}`} x={i * 40} y={0} width={i % 5 ? 1.2 : 2.4} height={H} fill="#6FA595" opacity={0.45} />)}
      {Array.from({length: 28}, (_, i) => <rect key={`h${i}`} x={0} y={i * 40} width={W} height={i % 5 ? 1.2 : 2.4} fill="#6FA595" opacity={0.45} />)}
    </svg>
  </AbsoluteFill>
);
/** t = frames since the pan started (len = its length), dir = where the NEW sheet comes from. */
export const TablePan: React.FC<{t: number; len: number; dir: 'right' | 'left' | 'down' | 'up'; from: React.ReactNode; to: React.ReactNode}> = ({t, len, dir, from, to}) => {
  const horiz = dir === 'right' || dir === 'left', sgn = dir === 'right' || dir === 'down' ? 1 : -1, span = (horiz ? W : H) + GAP;
  const ease = (x: number) => EASE.inOut(clamp01(x / len));
  const p = ease(t), lift = 1 - 0.07 * Math.sin(Math.PI * p); // the camera lifts a touch mid-move: the mat shows
  const at = (k: number) => (horiz ? `translate(${(sgn * span * (k - p)).toFixed(1)}px, 0)` : `translate(0, ${(sgn * span * (k - p)).toFixed(1)}px)`);
  const sheet = (node: React.ReactNode, k: number) => (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, overflow: 'hidden', transform: at(k), boxShadow: '0 0 0 1px rgba(255,250,235,0.35), 6px 10px 26px rgba(10,20,15,0.55)'}}>{node}</div>
  );
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {mat}
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${lift.toFixed(4)})`, transformOrigin: '50% 50%'}}>
        {sheet(from, 0)}
        {sheet(to, 1)}
      </div>
    </AbsoluteFill>
  );
};

const PULL = [0, 5, 18, 48, 104, 196, 340, 560, 880, 1300, 1900];
/** Rip the old sheet (from) down a ragged line (x0 at the top to x1 at the bottom; keep it off faces); the halves pull
 *  apart on fours, revealing `to` underneath. ts = stepped frames since the rip started. */
export const Tear: React.FC<{ts: number; from: React.ReactNode; to: React.ReactNode; seed?: number; x0?: number; x1?: number}> = ({ts, from, to, seed = 77, x0 = 1010, x1 = 880}) => {
  const k = Math.max(0, Math.floor(ts / 4));
  if (k >= PULL.length - 1) return <>{to}</>;
  const line = tornLine(seed, [x0, -40], [x1, H + 40], 16, 12);
  const core = tornLine(seed + 1, [x0, -40], [x1, H + 40], 10, 7);
  const edge = (x: number, pts: Pt[]): Pt[] => [[x, -40], ...pts, [x, H + 40]], shift = (dx: number) => core.map(([x, y]): Pt => [x + dx, y]);
  const L = edge(-200, line), Lc = edge(-200, shift(9)), R = edge(W + 200, line), Rc = edge(W + 200, shift(-9)); // + the white fibrous core
  const poly = (pts: Pt[]) => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
  const d = PULL[k], lift = Math.min(1, k / 4);
  const half = (pts: Pt[], corePts: Pt[], side: -1 | 1) => (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `translate(${(side * d).toFixed(1)}px, ${(side * d * -0.12 + d * 0.05).toFixed(1)}px) rotate(${(side * k * 1.1).toFixed(2)}deg)`, transformOrigin: side < 0 ? '0% 100%' : '100% 0%', filter: `drop-shadow(${(4 + lift * 10).toFixed(1)}px ${(6 + lift * 14).toFixed(1)}px ${(6 + lift * 8).toFixed(1)}px rgba(30,18,6,0.42))`}}>
      <div style={{position: 'absolute', inset: 0, clipPath: poly(corePts), background: '#FBF6EA'}}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><path d={ptsPath(corePts)} fill="url(#cc-t3)" /></svg>
      </div>
      <div style={{position: 'absolute', inset: 0, clipPath: poly(pts), overflow: 'hidden'}}>{from}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      {to}
      {half(L, Lc, -1)}
      {half(R, Rc, 1)}
    </AbsoluteFill>
  );
};
```

## Wiring a video (the skeleton)
A scene: a camera over planes (world = a 1920x1080 stage drawn past its edges), puppets on plane 1, screen-space text
after the camera. Paper uses the stepped frame `sf`; the camera uses the raw `frame`.
```tsx
// scenes/TwoShot.tsx
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Camera, Plane} from '../kit/Camera';
import {blob, box, P} from '../kit/paper';
import {C, EASE, mix, prog} from '../kit/theme';
import {blink, Look, reach, talk, Toon} from '../kit/Toon';
import {Strip} from '../kit/Type';

const ANA: Look = {seed: 10, skin: C.skin2, hair: '#2E1E16', style: 'bob', top: C.teal, top2: C.paper, pattern: 'collar', pants: '#34323C', shoes: C.red};
const BO: Look = {seed: 20, skin: C.skin1, hair: '#5A3A22', style: 'messy', top: C.orange, top2: C.yellow, pattern: 'stripes', pants: '#3F5E8C', shoes: '#2B2B30'};
const SLIDE = [0, 0.36, 0.64, 0.83, 0.94, 0.99, 1]; // slide-in, one value per step

export const TwoShot: React.FC<{frame: number; sf: number; t0: number; dur: number; cx: number; maxW: number}> = ({frame, sf, t0, dur, cx, maxW}) => {
  const ts = sf - t0; // stepped frames since this beat began
  const cam = {x: 960, y: 600, z: 1.25 + 0.06 * prog(frame, t0, dur, EASE.soft)}; // the hold breathes: slow push
  const at = (k: number) => SLIDE[Math.max(0, Math.min(k, SLIDE.length - 1))];
  const k = Math.floor(ts / 4), ax = mix(-400, 720, at(k)), dx = ax - mix(-400, 720, at(k - 1));
  return (
    <AbsoluteFill>
      <Camera cam={cam} cx={cx}>
        <Plane d={0.3}><P d={box(1, -600, -400, 3100, 1300, 0)} fill={C.sky} /></Plane>
        <Plane d={0.6}><P d={blob(2, 960, 860, 1600, 240, 3)} fill={C.grassPale} tex={1} sh={3} /></Plane>
        <Plane d={1}>
          <P d={box(3, -600, 860, 3100, 500, 2, 0.6)} fill="#CDD1D6" tex={2} sh={3} />
          <Toon id="ana" look={ANA} x={ax} y={880} s={0.9} pose={{aR: reach(112, -362), turn: 0.3}} face={{mouth: talk(ts, 40, 140, 0), lids: blink(ts, 3), look: [0.7, 0]}} />
          <Toon id="bo" look={BO} x={1200} y={880} s={0.9} pose={{turn: -0.3}} face={{mouth: 'flat', lids: blink(ts, 7, 0.3), look: [-0.7, 0]}} />
        </Plane>
      </Camera>
      <Strip who="ANA" color={C.teal} text="Wait. You read the whole chat?" at={36} out={dur - 40} ts={ts} cx={cx} y={958} maxW={maxW} />
    </AbsoluteFill>
  );
};
```
The root: defs once, the scenes (with transitions between them), then the lamp and grain on top.
```tsx
const BEATS = [{id: 'talk', sec: 5}, {id: 'next', sec: 4}];
export const Episode: React.FC<{webcam?: boolean}> = ({webcam = true}) => {
  const frame = useCurrentFrame();
  const {cx, maxW} = getLayout(webcam);
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const sf = onFours(frame);
  const a = <TwoShot frame={frame} sf={sf} t0={T.start('talk')} dur={T.dur('talk')} cx={cx} maxW={maxW} />;
  const b = <NextScene frame={frame} sf={sf} t0={T.start('next')} dur={T.dur('next')} cx={cx} maxW={maxW} />;
  const pan = T.start('next') - T.sec(0.45), len = T.sec(0.9); // the change straddles the beat boundary
  return (
    <AbsoluteFill style={{background: '#2A1F17', overflow: 'hidden'}}>
      <PaperDefs />
      {frame < pan ? a : frame < pan + len ? <TablePan t={frame - pan} len={len} dir="right" from={a} to={b} /> : b}
      <Lamp cx={cx} />
      <FilmGrain />
    </AbsoluteFill>
  );
};
```
Scenes must render sensibly before their beat (they are on screen during an incoming transition) and after it
(holding their last state during the outgoing one).

## Recipes
- **Cold open / title:** the wide set, camera perfectly still (`WIDE = {x: 960, y: 540, z: 1}`). A small red `Label`
  ("EPISODE 4", 48 px) at 0.25 s, then `SlapTitle` words 0.3 s apart (150 px, y 326). Words peel off 0.9 s before
  the beat ends; the characters slide in as they go.
- **Dialogue:** ONE eased push (1.5 s) from the wide into a still two-shot (z 1.33). Characters slide in on fours
  (`SLIDE`, a small hop per step). The speaker's mouth runs `talk()` for the line, a hand gestures, the head tilts 3-4 deg; the
  listener reacts (eyes 1.08, mouth `o`, brows `up`). One `Strip` per line (50 px, y 958, its speaker's colour), held
  >= 1.3 s, gone before the next line.
- **Reaction:** a stepped snap zoom onto the face, `[0.5, 0.88, 1]` of the way per step, two ghost copies of the
  whole shot on the first steps; on the landing step cut to a full-frame paper sunburst (an orange base sheet, 18 red
  `poly` wedges from radius 34 to 2600 px in one `G sh={3}` turning 0.35 deg per step, a lighter `blob` disc r 120
  over the centre) with only the character: eyes 1.34, pupils 0.55, `grit` mouth, brows `sad`, a sweat drop sliding
  down, the phone wiggling +-4 deg each step.
- **List:** paper cards on a cork board or table, each a `Label` slapped 0.3-0.4 s after the last, max 4, then they
  lift off in reverse order. Pin them with a `Pin` or a strip of masking tape.
- **Comparison:** two sheets side by side joined by a `TablePan` (one idea per sheet), or two characters with a `Label`
  over each; the winner gets the red card and a slap.
- **Chart:** a cream paper card (on a TV, a board or an easel) with a Luckiest Guy title, a real axis line, 3
  gridlines with values, day or category labels (>= 32 px on screen after zoom). Bars are hand-cut boxes that step up
  on fours `[0.18, 0.5, 0.78, 0.94, 1]`, staggered 12 frames; the key bar is red and its value label slaps on above
  it, clear of the title. Never a rolling counter.
- **Diagram:** cut-paper boxes with Nunito labels, connected by paper strips (`poly` bands) laid one per step;
  arrows are cut triangles. The camera pans across it slowly.
- **Quote:** the character says it (`talk()`), a `Strip` carries the words with the name tab; a long quote becomes two
  strips one after the other, never a wall of text.
- **Prop gag (sign):** a cardboard sign (corrugated top band, marker letters, red underline) held in both hands; flip
  it top over bottom by scaling `y` with `|cos(angle)|`, angle stepping `[180, 214, 250, 286, 322, 348, 360]`, back
  side ("THIS SIDE UP") shown while `cos < 0`; then one angry pump `[0, -30, -34, -8, 0]` with an open mouth.
- **Crowd / notification storm:** characters in a line (two groups leave a gap for the hero), heads tilted to their
  phones. Bubbles over heads: a paper speech shape (`cut`, radius 22, width max(124, 29 px per letter + 56), 92 px
  tall, tail pointing down at the head, `sh` 3, `sh` 4 while popping) holding Nunito 900 42 px text (LOL, OMG, +1),
  a red paper heart or three typing dots that hop in turn, sometimes a red badge blob with a count on its corner.
  Pop in `[0.45, 1.18, 0.94, 1]`, out `[1.14, 0.62, 0.18]`, seeded tilt +-5 deg, staggered 1.9-2.4 s cycles per head.
  A `Label` "MEANWHILE..." top-left.
- **Walk:** `walk(distance, dir)` from a constant speed (planted feet, no sliding), arm swing from `swing`, a body
  bob from `lift`. Start the walker just outside the frame edge when the beat starts. Heads in the crowd turn to
  follow as the walker passes. Keep the camera nearly still: a smooth camera chasing a stepped walker judders.
- **Punchline:** the hero stops dead centre, taps the phone (the other hand reaches over), holds it up next to the
  face; a red `SlapTitle` (~200 px) slams in, everyone gasps (eyes 1.22, mouths `o` / `open`, brows `up`, heads turn
  to the hero), all bubbles pop out together, the camera pushes in 1.4 s.
- **Outro and loop:** go back to the opening set. A last gag (a notification card with a stamp), the characters slide
  out on fours (reverse `SLIDE`), and over the last ~1.6 s the camera eases (`EASE.inOut`) from the still shot back to
  the opening's still `WIDE` framing, blending x and y with `mix` and z in log space. Done 12 frames before the end,
  the last frame IS frame 0. Ambient loops (sun rays, clouds, smoke) run a whole number of cycles over the video.
- **Scene changes:** `Tear` (40 frames, the rip line kept off faces, set `x0` / `x1` from `cx`) for a sharp cutaway;
  `TablePan` (0.9 s across the beat boundary; `right` / `left` = same world, `down` = "meanwhile, elsewhere"). Dialogue
  to reaction = the snap zoom; crowd to walk to punchline = one continuous set.

## Workflow
1. Split the script into beats: one idea each, 3-6 s. Write `BEATS` (`id`, `sec`, `onScreen`).
2. Pick a set and a recipe per beat; group beats that share a set into one scene component (one continuous camera).
3. Build the sets as planes (sky 0.3, hills 0.5, houses 0.8, main 1, foreground 1.3), then the puppets, then the
   screen-space text. Key every animation to a beat start or end through `makeTimeline`, never absolute frames.
4. QA with stills: `npx remotion still <CompositionId> --frame=<n> out/f<n>.png` every second, both sides of every
   transition, the steps of every slap and slide, and the first and last 3 frames (the loop). Look at them; fix pops,
   overlaps, small text, faces under the webcam card.
5. Change one beat's `sec` and check again: everything must re-time.
6. Render the video only when the user asks.

## Talking-head mode (`webcam: true`)
The webcam card sits top-right (x 1520-1880, y 40-490). `getLayout(true)` centres content on x = 760 and narrows
text to 1260 px. Nothing important in x > 1470 && y < 530: faces, text, bubbles and the notification card stay left
of it (the paper set may run underneath). Full mode (`webcam: false`) centres on 960; check both.

## Rules
- [ ] Paper moves on fours (`onFours(frame)`), the camera on the raw frame. Never step the camera's slow moves;
      never follow a stepped character with a smooth camera.
- [ ] Holds keep the camera perfectly still (no push, no drift); life comes from the paper: `breathe()`, blinks,
      ambient loops (sun, clouds, smoke). No smears, ghosts or blur; no text boil; nothing bounces past its size.
- [ ] Every object is a finished paper illustration (colour, fibre, shadow, details). No grey stand-ins.
- [ ] `PaperDefs` mounted once; every piece through `P` / `G`; grain and fibres baked once. Never per-frame noise.
- [ ] Every element enters and exits (slap, slide, pop, tear, pan). Nothing appears or vanishes on a cut-free frame.
- [ ] Text >= 44 px on screen (labels >= 32 px; world text counts x camera zoom), held >= 1.3 s, margins >= 96 px,
      always measured (`titleW`, `bodyW`) and shrunk to fit.
- [ ] Charts have real axes, gridlines and labels; no rolling counters.
- [ ] Keep accidental shapes off heads: smoke puffs read as thought bubbles, tear lines must miss faces, props must not
      cover the key words of a card.
- [ ] Use transforms (never left/top) for motion; `textRendering="geometricPrecision"` on SVG text.
- [ ] Deterministic: `random()` / `rnd()` with seeds only; no Math.random, Date or CSS animations.
- [ ] Original characters and sets only: no look-alikes of TV shows, no real people, no real brands or logos.
- [ ] Facts and numbers must be true; sample data is obviously invented (a cartoon story) or says SAMPLE.
