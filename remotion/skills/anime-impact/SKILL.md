---
name: anime-impact
description: >-
  Anime and manga style motion graphics for YouTube, built in Remotion with plain SVG, every character and title
  original: a bright cel-painted sky with heaped cumulus clouds and a sun flare, titles that SLAM in with speed lines
  and a screen shake, a dramatic anime eye that opens and shrinks its pupil in shock, Japanese SFX lettering (ゴゴゴ,
  ドン, バン), manga pages that assemble from slanted panels with screentone, TOP 3 ranking cards, character stat cards,
  two-frame black-and-white impact frames, a silhouette hero with a rim light who breathes, sprints on twos and slashes,
  a sakura sunset, and panel-split, light-flood and cloud-sweep transitions. Use it for anime reviews, rankings and top
  10s, manga / webtoon / light novel channels, gaming and story channels, hype edits, and "anime style / manga style /
  shonen / impact frame / speed lines" requests, with or without a talking-head webcam.
---

# Anime Impact

The energy of a TV anime opening in a YouTube edit: clean cel colours, hits that land exactly on the beat (a slam,
speed lines, a shake, an impact frame), then a breath of calm (a sunset, drifting petals) before the next hit. The
hand-drawn feel comes from drawing characters on twos, speed lines that boil, smear ghosts on fast moves and a fine
film grain. Everything is invented: the hero, the city, the titles. Never a real show, character or logo.

## The look
- **Palette:** ink `#0E0E14` (every dark: outlines, silhouettes, text strokes), paper `#FAFAF7`, impact red `#FF2D3D`,
  highlight yellow `#FFE14D`. Day sky `#2F8FEA` -> `#4FB3FF` -> `#BFE6FF` with clouds `#DCEBFA` lit / `#B7D2F0` deep.
  Sunset `#7B5FB0` -> `#FF8FA3` -> `#FFB86B`. Eye iris `#FFB547` -> `#7A1E10`. Rim light `#FFF3C4`.
- **Type:** Dela Gothic One for huge titles and the Japanese SFX, M PLUS Rounded 1c 800 for labels, captions and
  subtitles. Titles 100-130 px, red or yellow fill, a white stroke (12% of the size), an ink offset shadow, skewed -6°.
  Labels 44 px, small tags 32 px.
- **Cel shading:** flat fills, one hard shade, and a rim of light: the silhouette is drawn once in the light colour,
  offset toward the light, then again in ink on top, so only a thin bright edge shows on the lit side. No soft
  gradients on characters.
- **Sky and clouds (`Sky`):** a vertical gradient, a warm wash and slow rays around the sun, a lens streak with three
  ghosts, high wisps, and three parallax layers of heaped cumulus (puffs, towers and crown puffs): the whole cloud in
  the shade colour, the lit puffs pushed up-left, a darker underside, a flat base. `dusk` 0..1 turns it all to sunset.
- **The hero (`Hero`):** one original silhouette: swept-back spiky hair, a long coat, a scarf, a sword. Built on joints
  with 2-bone IK so limbs keep their length: `standPose` (breathing, coat and scarf in the wind), `runPose` (a real
  sprint cycle: stance, toe-off, heel kick, knee drive), `slashPose` (a lunge with the sword swung forward).
- **The eye (`Eye`):** an arched lid with a tapered liner and an outer flick, lashes, a lid shadow, a big gradient iris
  with fibres and a dark rim, a pupil that shrinks in shock, highlights that stay put. `mono` draws it in screentone.
- **Manga (`Manga`):** screentone patterns (`tone-l`, `tone-m`, `tone-d`), slanted panels with 7 px ink borders and
  smear ghosts while they move, speech balloons, jagged impact stars.
- **Motion:** a slam = 140% -> 100% in 3 frames + a 2-frame white flash + two smear ghosts, then a slow push.
  A shake = 10 px decaying over 0.2 s (`shakeAt`). Characters and SFX are drawn on twos (`onTwos`); speed lines boil
  every 3 frames; zoom pushes get two ghost copies along the zoom (`ZoomGhosts`). Calm beats use slow drifts only.
- **Impact frame (`ImpactFrame`):** two frames of pure black and white (black ground, sharp white wedges, a white
  burst, the hero in ink with a heavy white rim) right before a colour hit. At most one every 2 seconds.
- **Transitions (`Transitions`):** `Split` (the frame is slashed diagonally and the halves slide apart over the next
  scene), "under" (a scene animates its own exit while the next one already plays beneath), a hard cut on an impact,
  `Bloom` (a warm light flood), and `CloudWall` (a cloud mass sweeps across: the loop's way home).
- **Finish:** fine static film grain over everything (`FilmGrain`), always the last layer.

## Setup
1. `npx create-video@latest --blank` (or the user's Remotion project). `npm i @remotion/google-fonts`.
2. Put the kit below in `src/anime-impact/kit/`. Composition: 1920x1080, 50 fps, duration = sum of the beats.
3. Every scene is a full-frame component that takes `t` (seconds since its beat started; negative before it), `dur`,
   `cx` (the centre line), `frame` and `total`, and is a pure function of them: any frame renders on its own.
4. Japanese text: the fonts load as numbered unicode slices. `theme.ts` loads the slices for 第 1 話 ゴ ド ン バ 最 終 章.
   For new Japanese words, find the slice that holds each glyph and add it to `SLICES`, or the glyph falls back to a
   system font.

## The kit
#### `kit/theme.ts`
```ts
import {loadFont as loadDela} from '@remotion/google-fonts/DelaGothicOne';
import {loadFont as loadRounded} from '@remotion/google-fonts/MPLUSRounded1c';
import {random} from 'remotion';

// Dela Gothic One for huge titles and manga SFX, M PLUS Rounded 1c 800 for labels and subtitles.
// Japanese fonts ship as numbered unicode slices: load only latin + the slices holding our glyphs
// (第 1 話 ゴ ド ン バ 最 終 章). If you add new Japanese words, add the slices that contain them.
const SLICES = ['latin', '[97]', '[112]', '[113]', '[115]', '[117]', '[118]', '[119]'] as never[];
export const HEAD = loadDela('normal', {weights: ['400'], subsets: SLICES}).fontFamily;
export const BODY = loadRounded('normal', {weights: ['800'], subsets: SLICES}).fontFamily;

/** Clean cel-anime palette: one ink, one paper, impact red, highlight yellow, a day sky and a sunset. */
export const C = {
  ink: '#0E0E14', paper: '#FAFAF7', red: '#FF2D3D', yellow: '#FFE14D', white: '#FFFFFF',
  skyTop: '#2F8FEA', sky: '#4FB3FF', skyLow: '#BFE6FF',
  cloud: '#FFFFFF', cloudShade: '#DCEBFA', cloudDeep: '#B7D2F0',
  duskTop: '#7B5FB0', dusk: '#FF8FA3', duskLow: '#FFB86B',
  duskCloud: '#FFE6CF', duskShade: '#F2A3B5', duskDeep: '#C98AB0',
  tone: '#BDBDC6', night: '#14142A', iris: '#FFB547', irisDeep: '#7A1E10', rim: '#FFF3C4',
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0..1 progress of x between a and b. */
export const prog = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));
export const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const out3 = (t: number) => 1 - Math.pow(1 - t, 3);
export const outExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const in3 = (t: number) => t * t * t;
/** Damped spring 0 -> 1 with about 3% overshoot (never more than 4%). t in seconds. */
export const soft = (t: number, w = 16) => {
  if (t <= 0) return 0;
  const z = 0.74, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
};
/** Anime "on twos": hold every pose for 2 frames (25 drawings a second at 50 fps). */
export const onTwos = (frame: number) => Math.floor(frame / 2) * 2;
export const rnd = (seed: string | number) => random(seed);

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c: number[]) => '#' + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return toHex(A.map((v, i) => v + (B[i] - v) * t));
};

/**
 * Screen shake from impacts: each impact (seconds) kicks 10 px that decays to 0 over 10 frames (0.2 s).
 * Deterministic: the jitter direction comes from the frame number.
 */
export const shakeAt = (t: number, impacts: number[], fps = 50, amp = 10): [number, number] => {
  let x = 0, y = 0;
  for (const ti of impacts) {
    const d = t - ti;
    if (d < 0 || d >= 0.2) continue;
    const a = amp * Math.pow(1 - d / 0.2, 1.4);
    const f = Math.round(t * fps);
    x += a * (rnd(`shx${ti}-${f}`) * 2 - 1);
    y += a * (rnd(`shy${ti}-${f}`) * 2 - 1);
  }
  return [x, y];
};
```
#### `kit/layout.ts`
```ts
// Webcam layout: the talking-head webcam card sits top-right (x 1520-1880, y 40-490). With it, centre on x = 760 and keep text out of
// x > 1470 && y < 530. Without it, centre on x = 960.
export type Layout = {cx: number; webcam: boolean};
export const getLayout = (webcam: boolean): Layout => ({cx: webcam ? 760 : 960, webcam});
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
#### `kit/Sky.tsx`
```tsx
import React, {useMemo} from 'react';
import {C, mix, rnd} from './theme';

// The anime sky: a deep blue gradient, painted cumulus in three parallax layers drifting one full tile per loop, a few
// high wisps, and a sun with a soft flare. Everything mixes to a sunset palette with `dusk` (0..1).

type Puff = {x: number; y: number; r: number};

/** One cumulus as a heap of puffs: a flat base at y = 0 and two to four towers on top. Deterministic from `seed`. */
export const makeCloud = (seed: string, w: number, h: number): Puff[] => {
  const puffs: Puff[] = [];
  const n = Math.max(5, Math.round(w / 64));
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const edge = Math.sin(Math.PI * (0.08 + 0.84 * u));
    const r = (0.16 + 0.3 * edge) * h * (0.82 + 0.36 * rnd(`${seed}r${i}`));
    puffs.push({x: (u - 0.5) * w, y: -r * 0.5, r});
  }
  const k = 2 + Math.floor(rnd(seed + 'k') * 3);
  for (let j = 0; j < k; j++) {
    const u = 0.22 + 0.56 * rnd(`${seed}tx${j}`);
    const r = (0.28 + 0.2 * rnd(`${seed}tr${j}`)) * h;
    puffs.push({x: (u - 0.5) * w * 0.85, y: -h * (0.42 + 0.26 * rnd(`${seed}ty${j}`)), r});
    // two small puffs that crown each tower, so the silhouette billows instead of reading as circles
    for (let q = 0; q < 2; q++) {
      const a = -Math.PI / 2 + (q ? 0.75 : -0.85) + 0.3 * rnd(`${seed}ca${j}${q}`);
      puffs.push({x: (u - 0.5) * w * 0.85 + Math.cos(a) * r * 0.78, y: -h * (0.42 + 0.26 * rnd(`${seed}ty${j}`)) + Math.sin(a) * r * 0.78, r: r * (0.42 + 0.14 * rnd(`${seed}cr${j}${q}`))});
    }
  }
  return puffs;
};

export type CloudColors = {lit: string; shade: string; deep: string};
export const cloudColors = (dusk: number, haze = 0): CloudColors => {
  const sky = mix(C.skyLow, C.duskLow, dusk);
  return {
    lit: mix(mix(C.cloud, C.duskCloud, dusk), sky, haze),
    shade: mix(mix(C.cloudShade, C.duskShade, dusk), sky, haze * 0.8),
    deep: mix(mix(C.cloudDeep, C.duskDeep, dusk), sky, haze * 0.6),
  };
};

/**
 * A painted cumulus, cel-shaded: the whole silhouette in the shade colour, the lit side (the same puffs pushed up-left
 * and shrunk) in the lit colour, a darker flat underside, all clipped to the silhouette and cut flat at the base.
 */
export const Cumulus: React.FC<{id: string; puffs: Puff[]; h: number; col: CloudColors; x: number; y: number; s?: number}> = ({id, puffs, h, col, x, y, s = 1}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>
    <defs>
      <clipPath id={`${id}-sil`}>
        {puffs.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.r} />
        ))}
      </clipPath>
      <clipPath id={`${id}-cut`}>
        <rect x={-5000} y={-5000} width={10000} height={5000 + h * 0.06} />
      </clipPath>
      <linearGradient id={`${id}-under`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={col.deep} stopOpacity="0" />
        <stop offset="1" stopColor={col.deep} stopOpacity="0.95" />
      </linearGradient>
    </defs>
    <g clipPath={`url(#${id}-cut)`}>
      <g clipPath={`url(#${id}-sil)`}>
        <rect x={-5000} y={-5000} width={10000} height={10000} fill={col.shade} />
        {puffs.map((p, i) => (
          <circle key={i} cx={p.x - p.r * 0.13} cy={p.y - p.r * 0.17} r={p.r * 0.86} fill={col.lit} />
        ))}
        <rect x={-5000} y={-h * 0.2} width={10000} height={h * 0.3} fill={`url(#${id}-under)`} />
      </g>
    </g>
  </g>
);

type CloudSpec = {seed: string; x: number; base: number; w: number; h: number};
const layer = (seed: string, tile: number, n: number, base: [number, number], w: [number, number], hk: number): CloudSpec[] =>
  Array.from({length: n}, (_, i) => {
    const ww = w[0] + (w[1] - w[0]) * rnd(`${seed}w${i}`);
    return {seed: `${seed}${i}`, x: (i + 0.15 + 0.7 * rnd(`${seed}x${i}`)) * (tile / n), base: base[0] + (base[1] - base[0]) * rnd(`${seed}b${i}`), w: ww, h: ww * hk * (0.85 + 0.3 * rnd(`${seed}h${i}`))};
  });

// three parallax layers; each drifts exactly one tile over the loop (seamless)
const LAYERS = [
  {key: 'far', tile: 2200, specs: layer('far', 2200, 6, [700, 760], [240, 380], 0.5), haze: 0.5, par: 0.25},
  {key: 'mid', tile: 2800, specs: layer('mid', 2800, 5, [830, 900], [420, 640], 0.55), haze: 0.18, par: 0.5},
  {key: 'near', tile: 3600, specs: layer('near', 3600, 4, [1080, 1150], [760, 1080], 0.5), haze: 0, par: 1},
];

export type SkyProps = {
  frame: number; // global frame (drives the drift, so the loop is seamless)
  total: number; // loop length in frames
  dusk?: number; // 0 day .. 1 sunset
  camX?: number; // extra camera pan in px (parallax applied per layer)
  camY?: number; // camera tilt in px (positive = look down: things move up)
  sun?: [number, number];
  flare?: number; // 0..1
  clouds?: number; // 0..1 cloud opacity (1 = all)
};

export const Sky: React.FC<SkyProps> = ({frame, total, dusk = 0, camX = 0, camY = 0, sun = [430, 210], flare = 1, clouds = 1}) => {
  const shapes = useMemo(() => LAYERS.map((L) => L.specs.map((c) => makeCloud(c.seed, c.w, c.h))), []);
  const top = mix(C.skyTop, C.duskTop, dusk), mid = mix(C.sky, C.dusk, dusk), low = mix(C.skyLow, C.duskLow, dusk);
  const sunCol = mix('#FFFFFF', '#FFF0D0', dusk);
  const sx = sun[0] - camX * 0.08, sy = sun[1] - camY * 0.15;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="sky-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.52" stopColor={mid} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
        <radialGradient id="sky-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={sunCol} stopOpacity="1" />
          <stop offset="0.18" stopColor={sunCol} stopOpacity="0.85" />
          <stop offset="0.5" stopColor={sunCol} stopOpacity="0.22" />
          <stop offset="1" stopColor={sunCol} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sky-warm" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={mix('#FFF6D8', '#FFD08A', dusk)} stopOpacity="0.55" />
          <stop offset="1" stopColor={mix('#FFF6D8', '#FFD08A', dusk)} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sky-streak" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id="sky-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <rect width={1920} height={1080} fill="url(#sky-g)" />
      {/* sun: warm wash, glow, rays, core (fixed radii; only opacity changes) */}
      <circle cx={sx} cy={sy} r={620} fill="url(#sky-warm)" />
      <g opacity={0.5 * flare}>
        {Array.from({length: 9}, (_, i) => {
          const a = (i / 9) * Math.PI * 2 + (frame / total) * ((Math.PI * 2) / 9) * 3; // whole ray spacings per loop: seamless
          const L = 900, wd = 0.035;
          return <path key={i} d={`M${sx} ${sy}L${sx + Math.cos(a - wd) * L} ${sy + Math.sin(a - wd) * L}L${sx + Math.cos(a + wd) * L} ${sy + Math.sin(a + wd) * L}Z`} fill="#FFFFFF" opacity={0.16} />;
        })}
      </g>
      <circle cx={sx} cy={sy} r={250} fill="url(#sky-sun)" />
      <circle cx={sx} cy={sy} r={34} fill={sunCol} />
      {/* high wisps */}
      {[
        [300, 120, 420, 0.32],
        [1200, 70, 560, 0.25],
        [1850, 160, 380, 0.28],
      ].map(([x, y, w, o], i) => {
        const xx = ((((x - (frame / total) * 2400 - camX * 0.1) % 2400) + 2400) % 2400) - 240; // one wrap per loop: seamless
        return <ellipse key={i} cx={xx} cy={y - camY * 0.12} rx={w / 2} ry={9} fill="#FFFFFF" opacity={o * (1 - dusk * 0.5)} filter="url(#sky-soft)" />;
      })}
      {LAYERS.map((L, li) => {
        const drift = (frame / total) * L.tile; // one full tile per loop
        const col = cloudColors(dusk, L.haze);
        return (
          <g key={L.key} opacity={Math.min(0.999, clouds)}>
            {L.specs.map((c, i) =>
              [0, 1].map((rep) => {
                const x = ((((c.x - drift - camX * L.par) % L.tile) + L.tile) % L.tile) - 400 + rep * L.tile;
                if (x < -c.w || x > 1920 + c.w) return null;
                return <Cumulus key={`${i}-${rep}`} id={`cl-${L.key}-${i}-${rep}`} puffs={shapes[li][i]} h={c.h} col={col} x={x} y={c.base - camY * L.par} />;
              }),
            )}
          </g>
        );
      })}
      {/* lens flare: a horizontal streak and three ghosts on the line through the frame centre */}
      <g opacity={flare}>
        <ellipse cx={sx} cy={sy} rx={560} ry={5} fill="url(#sky-streak)" opacity={0.75} />
        {[
          [0.55, 46, '#BFF3FF', 0.22],
          [1.05, 80, '#FFF3B0', 0.16],
          [1.42, 26, '#FFC3E6', 0.26],
        ].map(([k, r, c, o], i) => (
          <circle key={i} cx={sx + (960 - sx) * (k as number) * 1.6} cy={sy + (540 - sy) * (k as number) * 1.6} r={r as number} fill={c as string} opacity={o as number} filter="url(#sky-soft)" />
        ))}
      </g>
    </svg>
  );
};
```
#### `kit/SpeedLines.tsx`
```tsx
import React, {useMemo} from 'react';
import {C, rnd} from './theme';

/**
 * Radial concentration lines (manga "focus lines"): thin wedges from far outside the frame that stop short of a clear
 * centre. Angles are fixed per seed; every `boil` frames the inner ends re-jitter, so they shimmer like hand-drawn lines
 * without strobing.
 */
export const SpeedLines: React.FC<{
  cx: number; cy: number; inner: number; frame: number; seed?: string; color?: string; opacity?: number; count?: number; width?: number; boil?: number; spread?: number;
}> = ({cx, cy, inner, frame, seed = 'sl', color = C.ink, opacity = 1, count = 96, width = 1, boil = 3, spread = 0.45}) => {
  const base = useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        a: ((i + rnd(`${seed}a${i}`) * 0.8) / count) * Math.PI * 2,
        w: (3 + 15 * Math.pow(rnd(`${seed}w${i}`), 2)) * width,
      })),
    [count, seed, width],
  );
  if (opacity <= 0.001) return null;
  const step = Math.floor(frame / boil);
  const R = 1700;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: Math.min(0.999, opacity)}}>
      {base.map((l, i) => {
        const r0 = inner * (1 + spread * rnd(`${seed}r${i}-${step}`));
        const dw = l.w / R;
        const tip: [number, number] = [cx + Math.cos(l.a) * r0, cy + Math.sin(l.a) * r0];
        return (
          <path
            key={i}
            d={`M${tip[0].toFixed(1)} ${tip[1].toFixed(1)}L${(cx + Math.cos(l.a - dw) * R).toFixed(1)} ${(cy + Math.sin(l.a - dw) * R).toFixed(1)}L${(cx + Math.cos(l.a + dw) * R).toFixed(1)} ${(cy + Math.sin(l.a + dw) * R).toFixed(1)}Z`}
            fill={color}
          />
        );
      })}
    </svg>
  );
};

/** Horizontal speed streaks streaming right-to-left (the background of a sprint). Wraps, so it can run forever. */
export const Streaks: React.FC<{frame: number; speed: number; seed?: string; color?: string; opacity?: number; count?: number; y0?: number; y1?: number}> = ({
  frame, speed, seed = 'st', color = '#FFFFFF', opacity = 1, count = 46, y0 = 0, y1 = 1080,
}) => {
  const lines = useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        y: y0 + (y1 - y0) * rnd(`${seed}y${i}`),
        len: 220 + 620 * rnd(`${seed}l${i}`),
        th: 2 + 7 * Math.pow(rnd(`${seed}t${i}`), 2),
        x0: rnd(`${seed}x${i}`) * 3000,
        k: 0.7 + 0.6 * rnd(`${seed}k${i}`),
      })),
    [count, seed, y0, y1],
  );
  if (opacity <= 0.001) return null;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: Math.min(0.999, opacity)}}>
      {lines.map((l, i) => {
        const W = 1920 + l.len + 200;
        const x = ((((l.x0 - frame * speed * l.k) % W) + W) % W) - l.len - 100;
        return <rect key={i} x={x.toFixed(1)} y={(l.y - l.th / 2).toFixed(1)} width={l.len} height={l.th} rx={l.th / 2} fill={color} />;
      })}
    </svg>
  );
};

/** Radial zoom blur: render `children(scale)` as ghost copies scaled out from a centre while a push-in is fast. */
export const ZoomGhosts: React.FC<{v: number; cx: number; cy: number; children: (k: number) => React.ReactNode}> = ({v, cx, cy, children}) => {
  if (v < 0.004) return null;
  return (
    <>
      {[1, 2, 3].map((m) => {
        const k = 1 + v * m * 1.4;
        return (
          <div key={m} style={{position: 'absolute', inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: `scale(${k.toFixed(4)})`, opacity: [0.32, 0.18, 0.09][m - 1]}}>
            {children(k)}
          </div>
        );
      })}
    </>
  );
};
```
#### `kit/text.tsx`
```tsx
import React from 'react';
import {BODY, C, HEAD, clamp01, in3, inOut, out3, prog, rnd} from './theme';

const FULL: React.CSSProperties = {position: 'absolute', inset: 0, overflow: 'visible'};

type Paint = {fill: string; stroke: string; strokeW: number};
const Txt: React.FC<{text: string; size: number; font: string; spacing: number; p: Paint}> = ({text, size, font, spacing, p}) => (
  <text
    x={0}
    y={0}
    textAnchor="middle"
    dominantBaseline="central"
    fontFamily={font}
    fontSize={size}
    letterSpacing={spacing}
    fill={p.fill}
    stroke={p.stroke}
    strokeWidth={p.strokeW}
    strokeLinejoin="round"
    paintOrder="stroke"
    textRendering="geometricPrecision"
  >
    {text}
  </text>
);

/**
 * SLAM title: appears at 140% and hits 100% in 3 frames, with a 2-frame white impact silhouette and two smear ghosts,
 * then a slow push while it holds. Thick white stroke, black offset shadow, -6 deg skew. `t` = seconds since the slam,
 * `out` = seconds since its exit began (negative = not yet): it snaps out sideways in 0.2 s.
 */
export const SlamText: React.FC<{
  text: string; t: number; out?: number; x: number; y: number; size: number;
  fill?: string; stroke?: string; strokeW?: number; shadow?: string; shadowD?: number; skew?: number; spacing?: number; font?: string; push?: number;
}> = ({text, t, out = -1, x, y, size, fill = C.red, stroke = C.white, strokeW, shadow = C.ink, shadowD, skew = -6, spacing = 0, font = HEAD, push = 0.03}) => {
  if (t < 0) return null;
  const e = out < 0 ? 0 : prog(out, 0, 0.2);
  if (e >= 1) return null;
  const f = t * 50;
  const sw = strokeW ?? size * 0.12;
  const sd = shadowD ?? size * 0.07;
  let s = f < 3 ? 1 + 0.4 * Math.pow(1 - f / 3, 2) : 1;
  s *= 1 + push * clamp01((t - 0.06) / 3);
  const flash = f < 1 ? 1 : f < 2 ? 0.55 : 0;
  const tx = x - 110 * in3(e), sk = skew - 12 * e, sxx = 1 + 0.18 * e;
  const g = (k: number) => `translate(${tx.toFixed(1)} ${y.toFixed(1)}) skewX(${sk.toFixed(2)}) scale(${(s * k * sxx).toFixed(4)} ${(s * k).toFixed(4)})`;
  return (
    <svg width={1920} height={1080} style={{...FULL, opacity: Math.min(0.999, 1 - inOut(e)), willChange: 'opacity'}}>
      {f < 3
        ? [1.12, 1.24].map((k, i) => (
            <g key={i} transform={g(k)} opacity={i ? 0.14 : 0.3}>
              <Txt text={text} size={size} font={font} spacing={spacing} p={{fill, stroke: fill, strokeW: 0}} />
            </g>
          ))
        : null}
      <g transform={g(1)}>
        <g transform={`translate(${sd} ${sd})`}>
          <Txt text={text} size={size} font={font} spacing={spacing} p={{fill: shadow, stroke: shadow, strokeW: sw}} />
        </g>
        <Txt text={text} size={size} font={font} spacing={spacing} p={{fill, stroke, strokeW: sw}} />
        {flash > 0 ? (
          <g opacity={flash}>
            <Txt text={text} size={size} font={font} spacing={spacing} p={{fill: C.white, stroke: C.white, strokeW: sw}} />
          </g>
        ) : null}
      </g>
    </svg>
  );
};

/**
 * Manga SFX (real Japanese only: ゴゴゴ, ドン, バン): each character pops in at 135% -> 100% in 3 frames, 0.07 s apart,
 * along a direction, and trembles on twos. Ink letters with a white outline, skewed.
 */
export const Sfx: React.FC<{
  chars: string; t: number; out?: number; x: number; y: number; size: number; dir?: number; gap?: number; rot?: number; jitter?: number; fill?: string; stroke?: string; frame: number; seed?: string;
}> = ({chars, t, out = -1, x, y, size, dir = 0, gap = 0.9, rot = -8, jitter = 4, fill = C.ink, stroke = C.white, frame, seed = 'sfx'}) => {
  if (t < 0) return null;
  const e = out < 0 ? 0 : prog(out, 0, 0.22);
  if (e >= 1) return null;
  const list = Array.from(chars);
  const step = Math.floor(frame / 2);
  return (
    <svg width={1920} height={1080} style={{...FULL, opacity: Math.min(0.999, 1 - e), willChange: 'opacity'}}>
      {list.map((ch, i) => {
        const ti = t - i * 0.07;
        if (ti < 0) return null;
        const f = ti * 50;
        const s = (f < 3 ? 1 + 0.35 * Math.pow(1 - f / 3, 2) : 1) * (1 + 0.15 * e);
        const d = i * size * gap;
        const jx = jitter * (rnd(`${seed}x${i}-${step}`) * 2 - 1), jy = jitter * (rnd(`${seed}y${i}-${step}`) * 2 - 1);
        const cx = x + Math.cos(dir) * d + jx, cy = y + Math.sin(dir) * d + jy;
        return (
          <g key={i} transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${rot + (i % 2 ? 4 : -3)}) skewX(-10) scale(${s.toFixed(4)})`}>
            <Txt text={ch} size={size} font={HEAD} spacing={0} p={{fill, stroke, strokeW: size * 0.13}} />
          </g>
        );
      })}
    </svg>
  );
};

/** Anime subtitle: white rounded type with a black outline, slides in with a skew (-8 deg -> 0); fades out sideways. */
export const Subtitle: React.FC<{text: string; t: number; out?: number; x: number; y: number; size?: number; color?: string}> = ({text, t, out = -1, x, y, size = 54, color = C.white}) => {
  if (t < 0) return null;
  const a = out3(prog(t, 0, 0.32));
  const e = out < 0 ? 0 : inOut(prog(out, 0, 0.35));
  if (e >= 1) return null;
  const sk = -8 * (1 - a), dx = -40 * (1 - a) + 30 * e;
  return (
    <svg width={1920} height={1080} style={{...FULL, opacity: Math.min(0.999, a * (1 - e)), willChange: 'opacity'}}>
      <g transform={`translate(${(x + dx).toFixed(1)} ${y}) skewX(${sk.toFixed(2)})`}>
        <g transform="translate(3 4)">
          <Txt text={text} size={size} font={BODY} spacing={1} p={{fill: 'rgba(14,14,20,0.35)', stroke: 'rgba(14,14,20,0.35)', strokeW: size * 0.2}} />
        </g>
        <Txt text={text} size={size} font={BODY} spacing={1} p={{fill: color, stroke: C.ink, strokeW: size * 0.2}} />
      </g>
    </svg>
  );
};

/** Plain label in M PLUS Rounded (stat names, card titles). Positioned by its centre. */
export const Label: React.FC<{text: string; x: number; y: number; size: number; color?: string; anchor?: 'start' | 'middle' | 'end'; spacing?: number; stroke?: string; strokeW?: number}> = ({
  text, x, y, size, color = C.ink, anchor = 'middle', spacing = 1, stroke, strokeW = 0,
}) => (
  <text
    x={x}
    y={y}
    textAnchor={anchor}
    dominantBaseline="central"
    fontFamily={BODY}
    fontSize={size}
    letterSpacing={spacing}
    fill={color}
    stroke={stroke}
    strokeWidth={strokeW}
    strokeLinejoin="round"
    paintOrder="stroke"
    textRendering="geometricPrecision"
  >
    {text}
  </text>
);
```
#### `kit/Hero.tsx`
```tsx
import React from 'react';
import {C} from './theme';

// The original hero, drawn as a cel silhouette (ink body + a rim of light on one side): spiky hair, a long scarf, a coat
// and a sword. Joint-based, so limbs keep their length: knees and elbows come from 2-bone IK and bend the right way.
// Units: feet on y = 0, up is negative, about 620 tall.

export type V = [number, number];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
const unit = (a: V): V => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
const perp = (a: V): V => [-a[1], a[0]];
const P = (p: V[]) => 'M' + p.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L') + 'Z';

/** Two-bone IK: the middle joint for a chain a -> target with lengths l1, l2; bend +1 / -1 picks the side. */
export const ik = (a: V, t: V, l1: number, l2: number, bend: 1 | -1): V => {
  const dx = t[0] - a[0], dy = t[1] - a[1];
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const c = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const ang = Math.atan2(dy, dx) + bend * Math.acos(c);
  return [a[0] + l1 * Math.cos(ang), a[1] + l1 * Math.sin(ang)];
};

export type Pose = {
  head: V; neck: V; chest: V; hip: V;
  shA: V; elA: V; haA: V; shB: V; elB: V; haB: V; // A = far side, B = near side
  hpA: V; knA: V; ftA: V; hpB: V; knB: V; ftB: V;
  face: 1 | -1; // which way the hero looks (+1 = right)
  coat: V[]; // coat outline
  hair: number; // how far the hair is swept back (0..1)
  scarf: {from: V; dir: number; len: number; wave: number; phase: number}[];
  sword?: {grip: V; ang: number};
};

/** Standing hero, three-quarter view facing left, sword resting on the shoulder; breathes and the coat flaps. */
export const standPose = (t: number, wind = 1): Pose => {
  const br = Math.sin((t * 2 * Math.PI) / 3.2) * 3;
  const fl = Math.sin(t * 5.1) * 7 * wind, fl2 = Math.sin(t * 6.3 + 1) * 9 * wind;
  const hip: V = [0, -305], chest: V = [-4, -440 + br * 0.5], neck: V = [-8, -492 + br * 0.7], head: V = [-14, -542 + br * 0.8];
  const shA: V = [50, -466 + br * 0.6], shB: V = [-64, -462 + br * 0.6];
  const haA: V = [36, -434 + br * 0.6], haB: V = [-94, -298];
  const hpA: V = [32, -300], hpB: V = [-30, -300];
  const ftA: V = [60, -2], ftB: V = [-88, -2];
  return {
    head, neck, chest, hip, face: -1,
    shA, elA: ik(shA, haA, 100, 96, -1), haA, shB, elB: ik(shB, haB, 100, 96, -1), haB,
    hpA, knA: ik(hpA, ftA, 152, 150, 1), ftA, hpB, knB: ik(hpB, ftB, 152, 150, 1), ftB,
    coat: [
      [shB[0] - 4, shB[1] - 2], [shA[0] + 6, shA[1] - 4], [60, -350], [74, -300], [104 + fl2, -150], [52 + fl, -168], [20, -200],
      [-14, -196], [-60 + fl * 0.5, -156], [-84, -170], [-70, -300], [-62, -350],
    ],
    hair: 0.55 + 0.1 * Math.sin(t * 4.4) * wind,
    scarf: [
      {from: [6, -488], dir: -0.18, len: 330, wave: 26 * wind, phase: t * 7.5},
      {from: [4, -480], dir: 0.12, len: 250, wave: 22 * wind, phase: t * 7.5 + 1.7},
    ],
    sword: {grip: haA, ang: -0.95},
  };
};

/**
 * Side-view sprint facing right: a real cycle (stance, toe-off, heel kick, knee drive, reach), hip bob, forward lean,
 * arms opposite the legs. Feed it time on twos (onTwos) for the anime feel.
 */
export const runPose = (t: number, T = 0.5): Pose => {
  const p = (((t / T) % 1) + 1) % 1;
  const bob = 9 * Math.cos(4 * Math.PI * (p - 0.19));
  const lean = 0.28;
  const hip: V = [0, -226 + bob];
  const up = (k: number): V => [hip[0] + Math.sin(lean) * k, hip[1] - Math.cos(lean) * k];
  const chest = up(140), neck = up(192), head = add(up(238), [6, 0]);
  const shA = add(chest, [-8, -14]), shB = add(chest, [4, -12]);
  const foot = (q: number): V => {
    if (q < 0.38) return [62 - (120 * q) / 0.38, 0];
    const K: V[] = [[-58, 0], [-74, -104], [-6, -138], [72, -78], [62, 0]];
    const u = ((q - 0.38) / 0.62) * 4, i = Math.min(3, Math.floor(u)), f = u - i;
    const p0 = K[Math.max(0, i - 1)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(4, i + 2)];
    const cr = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (-a + 3 * b - 3 * c + d) * f * f * f);
    return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
  };
  const fA = foot(p), fB = foot((p + 0.5) % 1);
  const hpA = add(hip, [-6, 0]), hpB = add(hip, [6, 0]);
  const ftA: V = [hip[0] + fA[0] - 6, fA[1]], ftB: V = [hip[0] + fB[0] + 6, fB[1]];
  const arm = (sh: V, sw: number): [V, V] => {
    const d: V = [Math.sin(sw), Math.cos(sw)];
    const el = add(sh, mul(d, 96));
    const a = Math.atan2(d[1], d[0]) - 1.75;
    return [el, add(el, [Math.cos(a) * 88, Math.sin(a) * 88])];
  };
  const sw = Math.sin(2 * Math.PI * p) * 0.95;
  const [elA, haA] = arm(shA, sw), [elB, haB] = arm(shB, -sw);
  const fl = Math.sin(t * 31) * 10;
  return {
    head, neck, chest, hip, face: 1,
    shA, elA, haA, shB, elB, haB,
    hpA, knA: ik(hpA, ftA, 132, 132, -1), ftA, hpB, knB: ik(hpB, ftB, 132, 132, -1), ftB,
    coat: [add(shA, [-10, -6]), add(shB, [16, -4]), add(chest, [30, 20]), add(hip, [26, 4]), add(hip, [10, 40]), add(hip, [-74 - fl, 30 + fl * 0.4]), add(hip, [-30, -10]), add(chest, [-34, 10])],
    hair: 1,
    scarf: [
      {from: add(neck, [-6, 4]), dir: Math.PI + 0.08, len: 300, wave: 18, phase: t * 16},
      {from: add(neck, [-4, 10]), dir: Math.PI - 0.06, len: 230, wave: 16, phase: t * 16 + 1.9},
    ],
  };
};

const limb = (a: V, b: V, wa: number, wb: number) => {
  const n = perp(unit(sub(b, a)));
  return P([add(a, mul(n, wa / 2)), add(b, mul(n, wb / 2)), add(b, mul(n, -wb / 2)), add(a, mul(n, -wa / 2))]);
};
const dot = (c: V, r: number) => `M${(c[0] - r).toFixed(1)} ${c[1].toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/**
 * Every shape of the silhouette, each as its own path. They must stay separate: joined into one path, overlapping
 * shapes with opposite winding cancel out (nonzero rule) and cut holes that show the rim through the body.
 */
const shapes = (q: Pose): string[] => {
  const s: string[] = [];
  const j = q.face;
  const legs: [V, V, V][] = [[q.hpA, q.knA, q.ftA], [q.hpB, q.knB, q.ftB]];
  legs.forEach(([h, k, f]) => {
    s.push(limb(h, k, 64, 46), limb(k, f, 46, 32), dot(k, 23), dot(h, 32));
    const toe: V = [f[0] + j * 54, f[1]];
    s.push(P([[f[0] - j * 20, f[1] - 40], [f[0] + j * 12, f[1] - 44], [toe[0] - j * 6, f[1] - 18], [toe[0], f[1] - 4], [toe[0] - j * 4, f[1] + 3], [f[0] - j * 24, f[1] + 3]]));
  });
  const arms: [V, V, V][] = [[q.shA, q.elA, q.haA], [q.shB, q.elB, q.haB]];
  arms.forEach(([sh, el, ha]) => s.push(limb(sh, el, 44, 36), limb(el, ha, 36, 28), dot(el, 18), dot(sh, 24), dot(ha, 19)));
  // torso with shoulder pads, so the shoulders read broad
  const u = unit(sub(q.shB, q.shA)), sg = Math.sign(u[0]) || 1;
  const pa = add(q.shA, mul(u, -26)), pb = add(q.shB, mul(u, 26));
  s.push(P([add(pa, [0, -6]), add(pb, [0, -6]), add(pb, [0, 26]), add(q.hip, [sg * 40, 0]), add(q.hip, [-sg * 40, 0]), add(pa, [0, 26])]));
  s.push(P(q.coat));
  s.push(limb(q.neck, q.chest, 34, 50));
  // head with a jaw toward the face
  s.push(dot(q.head, 42));
  s.push(P([add(q.head, [j * 31, 4]), add(q.head, [j * 36, 30]), add(q.head, [j * 12, 48]), add(q.head, [-j * 20, 36])]));
  // hair: one mass with bangs over the forehead and long spikes swept back (angles for a hero facing right,
  // 0 = front, -90 = up, -180 = back; mirrored by j). Wind (q.hair) sweeps the spikes further back.
  const H: [number, number, number, number][] = [
    // base angle, length, sweep, half width (deg)
    [-12, 30, 40, 13], [-40, 44, 26, 14], [-72, 66, -34, 15], [-102, 92, -40, 16], [-132, 104, -36, 16], [-160, 92, -28, 15], [-188, 70, -18, 14], [-214, 42, -10, 12],
  ];
  const R0 = 46, wind = q.hair;
  const at = (deg: number, r: number): V => {
    const a = (deg * Math.PI) / 180;
    return add(q.head, [j * Math.cos(a) * r, Math.sin(a) * r]);
  };
  const hair: V[] = [add(q.head, [j * 20, 14])];
  H.forEach(([b, L, sw, w], i) => {
    const sweep = sw - (i > 1 ? wind * 14 : 0);
    hair.push(at(b + w, R0), at(b + sweep, R0 + L * (0.92 + 0.12 * wind)), at(b - w, R0));
  });
  hair.push(add(q.head, [-j * 30, 30]));
  s.push(P(hair));
  // scarf tails: ribbons along a waving centre line, tapering
  q.scarf.forEach((sc) => {
    const n = 14, L: V[] = [], R: V[] = [];
    for (let i = 0; i <= n; i++) {
      const uu = i / n;
      const base: V = add(sc.from, [Math.cos(sc.dir) * sc.len * uu, Math.sin(sc.dir) * sc.len * uu]);
      const w: V = mul(perp([Math.cos(sc.dir), Math.sin(sc.dir)]), sc.wave * uu * Math.sin(sc.phase - uu * 5.2));
      const c = add(base, w);
      const hw = 18 * (1 - uu) + 7 * uu;
      const nn = perp([Math.cos(sc.dir), Math.sin(sc.dir)]);
      L.push(add(c, mul(nn, hw)));
      R.push(add(c, mul(nn, -hw)));
    }
    s.push(P([...L, ...R.reverse()]));
  });
  if (q.sword) {
    const {grip, ang} = q.sword;
    const d: V = [Math.cos(ang), Math.sin(ang)], n = perp(d);
    const g0 = add(grip, mul(d, -62)), g1 = add(grip, mul(d, 18)), tip = add(grip, mul(d, 340));
    s.push(limb(g0, g1, 17, 17));
    s.push(P([add(g1, mul(n, 28)), add(g1, mul(n, -28)), add(add(g1, mul(d, 10)), mul(n, -28)), add(add(g1, mul(d, 10)), mul(n, 28))]));
    s.push(P([add(add(g1, mul(d, 10)), mul(n, 10)), add(add(tip, mul(d, -40)), mul(n, 8)), tip, add(add(g1, mul(d, 10)), mul(n, -9))]));
  }
  return s;
};

/**
 * Draw the hero. `rim` is the light colour on the edge facing the light (`light` = direction it comes from); `glint`
 * lights one eye (0..1, a small slash with a fixed-radius glow).
 */
export const Hero: React.FC<{pose: Pose; x: number; y: number; s: number; color?: string; rim?: string; light?: V; rimW?: number; glint?: number; opacity?: number}> = ({
  pose, x, y, s, color = C.ink, rim, light = [-1, -0.6], rimW = 6, glint = 0, opacity = 1,
}) => {
  const parts = shapes(pose);
  const L = unit(light);
  const eye = add(pose.head, [pose.face * 22, -2]);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(4)})`} opacity={opacity}>
      {rim ? (
        <g fill={rim} transform={`translate(${(L[0] * rimW).toFixed(2)} ${(L[1] * rimW).toFixed(2)})`}>
          {parts.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      ) : null}
      <g fill={color}>
        {parts.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      {glint > 0 ? (
        <g opacity={glint}>
          <ellipse cx={eye[0]} cy={eye[1]} rx={30} ry={14} fill={C.yellow} opacity={0.35} filter="url(#hero-glow)" />
          <path d={P([add(eye, [-12, -3]), add(eye, [12, -6]), add(eye, [12, 0]), add(eye, [-12, 3])])} fill={C.yellow} />
        </g>
      ) : null}
    </g>
  );
};

/** Put once in any <svg> that draws a Hero with a glint. */
export const HeroDefs: React.FC = () => (
  <defs>
    <filter id="hero-glow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
  </defs>
);
```
#### `kit/Eye.tsx`
```tsx
import React from 'react';
import {C, lerp} from './theme';

// A dramatic anime eye in SVG, about 1000 x 700 around its centre: arched upper lid with a thick liner and an outer
// flick, lashes, a lid shadow on the white, a big gradient iris with a dark rim and fine radial fibres, a pupil that can
// shrink in shock, two fixed highlights and a bottom reflection. `mono` draws it in ink + screentone for manga panels.

type V = [number, number];
const IN: V = [-470, 34], OUT: V = [468, -26];
const lower: [V, V] = [[-250, 176], [250, 168]];
const upOpen: [V, V] = [[-330, -250], [250, -300]];
const upShut: [V, V] = [[-250, 150], [250, 140]];
const bez = (a: V, b: V, c: V, d: V, u: number): V => {
  const m = 1 - u;
  return [m * m * m * a[0] + 3 * m * m * u * b[0] + 3 * m * u * u * c[0] + u * u * u * d[0], m * m * m * a[1] + 3 * m * m * u * b[1] + 3 * m * u * u * c[1] + u * u * u * d[1]];
};
const f = (p: V) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

export const Eye: React.FC<{
  id: string; x: number; y: number; s: number; open: number; pupil?: number; look?: V; spin?: number; mono?: boolean; brow?: number; jitter?: V;
}> = ({id, x, y, s, open, pupil = 1, look = [0, 0], spin = 0, mono = false, brow = 1, jitter = [0, 0]}) => {
  const up: [V, V] = [
    [lerp(upShut[0][0], upOpen[0][0], open), lerp(upShut[0][1], upOpen[0][1], open)],
    [lerp(upShut[1][0], upOpen[1][0], open), lerp(upShut[1][1], upOpen[1][1], open)],
  ];
  const upperD = `M${f(IN)}C${f(up[0])} ${f(up[1])} ${f(OUT)}`;
  const sclera = `${upperD}C${f(lower[1])} ${f(lower[0])} ${f(IN)}Z`;
  // liner: the upper curve, thick toward the outer corner, ending in a flick
  const N = 24, top: V[] = [], bot: V[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const p = bez(IN, up[0], up[1], OUT, u);
    const q = bez(IN, up[0], up[1], OUT, Math.min(1, u + 0.01));
    const d: V = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(d[0], d[1]) || 1;
    const n: V = [d[1] / L, -d[0] / L];
    const w = (8 + 46 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.05)), 0.7) * (0.45 + 0.55 * u)) * (0.35 + 0.65 * open);
    top.push([p[0] + n[0] * w, p[1] + n[1] * w]);
    bot.push([p[0] - n[0] * 4, p[1] - n[1] * 4]);
  }
  const flick: V[] = [[OUT[0] - 30, OUT[1] - 34 * open - 8], [OUT[0] + 110, OUT[1] - 70 * open - 10], [OUT[0] + 8, OUT[1] + 8]];
  const liner = 'M' + top.map(f).join('L') + 'L' + flick.map(f).join('L') + 'L' + bot.reverse().map(f).join('L') + 'Z';
  const lash = (u: number, len: number, ang: number) => {
    const p = bez(IN, up[0], up[1], OUT, u);
    const a = (ang * Math.PI) / 180;
    return `M${f([p[0] - 14, p[1] - 6])}L${f([p[0] + Math.cos(a) * len * open, p[1] + Math.sin(a) * len * open])}L${f([p[0] + 14, p[1] - 10])}Z`;
  };
  const ic: V = [20 + look[0] + jitter[0], 18 + look[1] + jitter[1]];
  const ink = C.ink;
  const lowLine = Array.from({length: 13}, (_, i) => bez(IN, lower[0], lower[1], OUT, 0.28 + (i / 12) * 0.68));
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(4)})`}>
      <defs>
        <clipPath id={`${id}-sc`}>
          <path d={sclera} />
        </clipPath>
        <linearGradient id={`${id}-ir`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.irisDeep} />
          <stop offset="0.45" stopColor="#D2481C" />
          <stop offset="1" stopColor={C.iris} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.62" r="0.5">
          <stop offset="0" stopColor="#FFE9A0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFE9A0" stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-tone`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="6" cy="6" r="3.1" fill={ink} />
        </pattern>
      </defs>
      {brow > 0 ? <path d="M-452 -292C-250 -372 100 -444 486 -454C134 -398 -206 -324 -444 -254Z" fill={ink} opacity={brow} /> : null}
      <path d={sclera} fill={mono ? C.white : '#FBFBFF'} />
      <g clipPath={`url(#${id}-sc)`}>
        <ellipse cx={ic[0]} cy={ic[1]} rx={232} ry={262} fill={mono ? `url(#${id}-tone)` : `url(#${id}-ir)`} />
        {mono ? null : <ellipse cx={ic[0]} cy={ic[1] + 70} rx={180} ry={150} fill={`url(#${id}-glow)`} opacity={0.75} />}
        {Array.from({length: 40}, (_, i) => {
          const a = (i / 40) * Math.PI * 2 + spin;
          const r0 = 110, r1 = 220;
          return <path key={i} d={`M${f([ic[0] + Math.cos(a) * r0, ic[1] + Math.sin(a) * r0 * 1.12])}L${f([ic[0] + Math.cos(a) * r1, ic[1] + Math.sin(a) * r1 * 1.12])}`} stroke={mono ? C.white : '#FFD27A'} strokeWidth={i % 3 ? 2 : 4} opacity={mono ? 0.5 : 0.32} />;
        })}
        <ellipse cx={ic[0]} cy={ic[1]} rx={232} ry={262} fill="none" stroke={ink} strokeWidth={16} />
        <ellipse cx={ic[0]} cy={ic[1]} rx={92 * pupil + 22} ry={122 * pupil + 24} fill="none" stroke={mono ? C.white : '#FFE08A'} strokeWidth={6} opacity={0.45} />
        <ellipse cx={ic[0]} cy={ic[1]} rx={92 * pupil} ry={122 * pupil} fill={ink} />
        {/* lid shadow over the white and the iris */}
        <path d={upperD} fill="none" stroke={mono ? `url(#${id}-tone)` : '#3A3F6A'} strokeWidth={120} opacity={mono ? 0.9 : 0.42} />
        {/* highlights stay put while the pupil shrinks */}
        <ellipse cx={ic[0] + 88} cy={ic[1] - 104} rx={60} ry={44} fill={C.white} transform={`rotate(-22 ${ic[0] + 88} ${ic[1] - 104})`} />
        <circle cx={ic[0] - 98} cy={ic[1] + 86} r={22} fill={C.white} />
        <path d={`M${f([ic[0] - 150, ic[1] + 150])}Q${f([ic[0], ic[1] + 236])} ${f([ic[0] + 150, ic[1] + 150])}`} fill="none" stroke={C.white} strokeWidth={10} strokeLinecap="round" opacity={0.55} />
      </g>
      <path d={liner} fill={ink} />
      <path d={lash(0.8, 92, -64)} fill={ink} />
      <path d={lash(0.9, 110, -40)} fill={ink} />
      <path d={lash(0.68, 70, -86)} fill={ink} />
      <path d={'M' + lowLine.map(f).join('L')} fill="none" stroke={ink} strokeWidth={9} strokeLinecap="round" opacity={0.85} />
      <path d={`M${f([OUT[0] - 60, OUT[1] + 30])}L${f([OUT[0] + 40, OUT[1] + 6])}`} stroke={ink} strokeWidth={12} strokeLinecap="round" />
    </g>
  );
};
```
#### `kit/Manga.tsx`
```tsx
import React, {useMemo} from 'react';
import {BODY, C, rnd} from './theme';

type V = [number, number];
const pts = (p: V[]) => p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');

/** Screentone patterns (halftone dots at 45 deg). Put once in an <svg>; fill with url(#tone-l|tone-m|tone-d). */
export const ToneDefs: React.FC<{color?: string}> = ({color = C.ink}) => (
  <defs>
    {[
      ['tone-l', 1.5],
      ['tone-m', 2.4],
      ['tone-d', 3.3],
    ].map(([id, r]) => (
      <pattern key={id as string} id={id as string} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx="4" cy="4" r={r as number} fill={color} />
      </pattern>
    ))}
    <linearGradient id="tone-fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
      <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
    </linearGradient>
    <mask id="tone-fade-m" maskContentUnits="objectBoundingBox">
      <rect width="1" height="1" fill="url(#tone-fade)" />
    </mask>
  </defs>
);

/**
 * A manga panel: any polygon, white inside, a thick ink border, content clipped to it. `dx, dy` slide it (it keeps its
 * own clip, so content moves with the frame). Ghost copies trail it while it moves fast (`ghost` = px per frame).
 */
export const Panel: React.FC<{id: string; poly: V[]; dx?: number; dy?: number; border?: number; bg?: string; ghost?: V; ghostColor?: string; children?: React.ReactNode}> = ({
  id, poly, dx = 0, dy = 0, border = 7, bg = C.white, ghost, ghostColor = C.ink, children,
}) => {
  const body = (
    <>
      <defs>
        <clipPath id={`${id}-clip`}>
          <polygon points={pts(poly)} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <polygon points={pts(poly)} fill={bg} />
        {children}
      </g>
      <polygon points={pts(poly)} fill="none" stroke={C.ink} strokeWidth={border} strokeLinejoin="miter" />
    </>
  );
  const moving = ghost && Math.hypot(ghost[0], ghost[1]) > 6;
  return (
    <>
      {moving
        ? [3, 1.6].map((k, i) => (
            <g key={i} transform={`translate(${(dx - ghost![0] * k).toFixed(1)} ${(dy - ghost![1] * k).toFixed(1)})`} opacity={(i ? 0.3 : 0.14) * (ghostColor === C.ink ? 1 : 2)}>
              <polygon points={pts(poly)} fill={ghostColor} />
            </g>
          ))
        : null}
      <g transform={`translate(${dx.toFixed(1)} ${dy.toFixed(1)})`}>{body}</g>
    </>
  );
};

/** Speech balloon: a white ellipse with an ink outline and a tail toward `tail`; text in M PLUS Rounded 800. */
export const Balloon: React.FC<{x: number; y: number; rx: number; ry: number; tail: V; text: string[]; size?: number; a?: number}> = ({x, y, rx, ry, tail, text, size = 46, a = 1}) => {
  const ang = Math.atan2(tail[1] - y, tail[0] - x);
  const b1: V = [x + Math.cos(ang - 0.22) * rx * 0.86, y + Math.sin(ang - 0.22) * ry * 0.86];
  const b2: V = [x + Math.cos(ang + 0.22) * rx * 0.86, y + Math.sin(ang + 0.22) * ry * 0.86];
  return (
    <g opacity={a}>
      <polygon points={pts([b1, tail, b2])} fill={C.white} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={C.white} stroke={C.ink} strokeWidth={5} />
      <polygon points={pts([[b1[0] + (x - b1[0]) * 0.12, b1[1] + (y - b1[1]) * 0.12], tail, [b2[0] + (x - b2[0]) * 0.12, b2[1] + (y - b2[1]) * 0.12]])} fill={C.white} />
      {text.map((t, i) => (
        <text key={i} x={x} y={y + (i - (text.length - 1) / 2) * size * 1.12} textAnchor="middle" dominantBaseline="central" fontFamily={BODY} fontSize={size} fill={C.ink} textRendering="geometricPrecision" letterSpacing={1}>
          {t}
        </text>
      ))}
    </g>
  );
};

/** A jagged impact star (the burst behind a hit). */
export const ImpactStar: React.FC<{x: number; y: number; r: number; spikes?: number; seed?: string; fill?: string; stroke?: string; sw?: number}> = ({x, y, r, spikes = 14, seed = 'star', fill = C.white, stroke = C.ink, sw = 6}) => {
  const p = useMemo(() => {
    const out: V[] = [];
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const k = i % 2 ? 0.48 + 0.1 * rnd(`${seed}i${i}`) : 0.85 + 0.3 * rnd(`${seed}o${i}`);
      out.push([Math.cos(a) * r * k, Math.sin(a) * r * k]);
    }
    return out;
  }, [r, spikes, seed]);
  return <polygon points={pts(p.map(([a, b]) => [a + x, b + y]))} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="miter" />;
};
```
#### `kit/Ambient.tsx`
```tsx
import React, {useMemo} from 'react';
import {CloudColors} from './Sky';
import {rnd} from './theme';

/**
 * Sakura petals: few and slow. Each drifts down-left, sways, spins and tumbles (scaleX = cos) so it reads as a thin petal
 * turning in the air. Positions wrap inside a margin box, so any `t` is valid.
 */
export const Petals: React.FC<{t: number; n?: number; seed?: string; opacity?: number; speed?: number}> = ({t, n = 20, seed = 'pt', opacity = 1, speed = 1}) => {
  const P = useMemo(
    () =>
      Array.from({length: n}, (_, i) => ({
        x0: rnd(`${seed}x${i}`) * 2400 - 200,
        y0: rnd(`${seed}y${i}`) * 1480 - 200,
        vx: -(36 + 50 * rnd(`${seed}vx${i}`)),
        vy: 34 + 40 * rnd(`${seed}vy${i}`),
        sw: 18 + 34 * rnd(`${seed}sw${i}`),
        fq: 0.5 + 0.6 * rnd(`${seed}f${i}`),
        rot: rnd(`${seed}r${i}`) * 360,
        vr: (rnd(`${seed}vr${i}`) - 0.5) * 120,
        flip: 0.6 + 0.9 * rnd(`${seed}fl${i}`),
        s: 1.1 + 1.2 * rnd(`${seed}s${i}`),
        ph: rnd(`${seed}p${i}`) * 6.28,
      })),
    [n, seed],
  );
  if (opacity <= 0.001) return null;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: Math.min(0.999, opacity)}}>
      <defs>
        <linearGradient id="petal-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE3EA" />
          <stop offset="1" stopColor="#F59AB4" />
        </linearGradient>
      </defs>
      {P.map((p, i) => {
        const tt = t * speed;
        const x = ((((p.x0 + p.vx * tt + p.sw * Math.sin(p.fq * tt * 6.28 + p.ph) + 200) % 2400) + 2400) % 2400) - 200;
        const y = ((((p.y0 + p.vy * tt + 200) % 1480) + 1480) % 1480) - 200;
        const fx = Math.cos(p.flip * tt * 6.28 + p.ph);
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(p.rot + p.vr * tt).toFixed(1)}) scale(${(p.s * (0.25 + 0.75 * Math.abs(fx))).toFixed(3)} ${p.s.toFixed(3)})`}>
            <path d="M-4 -13L0 -8L4 -13C10 -10 12 3 0 14C-12 3 -10 -10 -4 -13Z" fill="url(#petal-g)" />
          </g>
        );
      })}
    </svg>
  );
};

/**
 * A wall of cloud that sweeps across the frame (a transition). Built like a real cumulus mass: scalloped leading and
 * trailing edges, and inside, rows of cel-shaded billows (each a shade puff with its lit side pushed up-left), lower rows
 * overlapping upper ones, so even the moment it covers the whole frame has form and depth, never a flat colour.
 * `x` = left edge of the wall in px; the wall is `w` wide (make it > 1920 + 700 to fully cover).
 */
export const CloudWall: React.FC<{x: number; w: number; col: CloudColors; seed?: string}> = ({x, w, col, seed = 'wall'}) => {
  const {edge, inner} = useMemo(() => {
    const e: {x: number; y: number; r: number}[] = [];
    [0, 1].forEach((side) => {
      for (let k = 0; k < 11; k++) {
        e.push({x: side ? w - 360 + rnd(`${seed}${side}x${k}`) * 120 : 360 - rnd(`${seed}${side}x${k}`) * 120, y: -160 + k * 150 + rnd(`${seed}${side}y${k}`) * 60, r: 170 + 140 * rnd(`${seed}${side}r${k}`)});
      }
    });
    const n: {x: number; y: number; r: number}[] = [];
    for (let r = 0; r < 5; r++) {
      const cols = Math.ceil((w - 420) / 340);
      for (let c = 0; c < cols; c++) {
        if (rnd(`${seed}skip${r}-${c}`) < 0.16) continue; // gaps become deeper valleys
        n.push({
          x: 320 + c * 340 + (r % 2) * 170 + (rnd(`${seed}ix${r}-${c}`) - 0.5) * 260,
          y: -170 + r * 300 + (rnd(`${seed}iy${r}-${c}`) - 0.5) * 220,
          r: 200 + 210 * Math.pow(rnd(`${seed}ir${r}-${c}`), 0.8),
        });
      }
    }
    n.sort((a, b) => a.y + a.r * 0.3 - (b.y + b.r * 0.3)); // lower billows overlap the ones above
    return {edge: e, inner: n};
  }, [w, seed]);
  const vis = (px: number, r: number) => x + px + r > -40 && x + px - r < 1960;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs>
        <clipPath id={`${seed}-sil`}>
          <rect x={x + 330} y={-400} width={w - 660} height={1900} />
          {edge.map((p, i) => (
            <circle key={i} cx={x + p.x} cy={p.y} r={p.r} />
          ))}
        </clipPath>
        <linearGradient id={`${seed}-under`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.55" stopColor={col.deep} stopOpacity="0" />
          <stop offset="1" stopColor={col.deep} stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${seed}-sil)`}>
        <rect x={Math.max(-40, x - 400)} y={-400} width={Math.min(w + 800, 2000)} height={1900} fill={col.shade} />
        {inner.map((p, i) =>
          vis(p.x, p.r) ? (
            <g key={i}>
              <circle cx={x + p.x} cy={p.y} r={p.r} fill={col.shade} />
              <circle cx={x + p.x - p.r * 0.15} cy={p.y - p.r * 0.21} r={p.r * 0.78} fill={col.lit} />
            </g>
          ) : null,
        )}
        {edge.map((p, i) =>
          vis(p.x, p.r) ? (
            <g key={'e' + i}>
              <circle cx={x + p.x} cy={p.y} r={p.r} fill={col.shade} />
              <circle cx={x + p.x - p.r * 0.12} cy={p.y - p.r * 0.16} r={p.r * 0.86} fill={col.lit} />
            </g>
          ) : null,
        )}
        <rect x={-40} y={0} width={2000} height={1080} fill={`url(#${seed}-under)`} />
      </g>
    </svg>
  );
};
```
#### `kit/ImpactFrame.tsx`
```tsx
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {Hero, Pose, runPose} from './Hero';
import {ImpactStar} from './Manga';
import {C, rnd} from './theme';

/** The hero mid-slash: a lunge (from the run cycle) with the sword swung forward. */
export const slashPose = (): Pose => {
  const p = runPose(0.13);
  return {...p, sword: {grip: p.haB, ang: -0.42}, hair: 1};
};

/**
 * An anime impact frame: two frames of pure black and white that hit right before the colour shot. Black ground, sharp
 * white speed wedges converging on the hit, a jagged white burst and the hero mid-slash in black with a heavy white rim.
 * Show it for 2 frames only, at most once every 2 seconds.
 */
export const ImpactFrame: React.FC<{cx: number; cy: number; seed?: string; hx?: number; hy?: number; s?: number}> = ({cx, cy, seed = 'if', hx, hy, s = 1.0}) => {
  const wedges = useMemo(
    () =>
      Array.from({length: 54}, (_, i) => {
        const a = (i / 54) * Math.PI * 2 + (rnd(`${seed}a${i}`) - 0.5) * 0.09;
        const w = 0.006 + 0.022 * Math.pow(rnd(`${seed}w${i}`), 2);
        const r0 = 230 + 260 * rnd(`${seed}r${i}`);
        return {a, w, r0};
      }),
    [seed],
  );
  const pose = useMemo(() => slashPose(), []);
  const R = 2400;
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {wedges.map((q, i) => (
          <path
            key={i}
            d={`M${(cx + Math.cos(q.a) * q.r0).toFixed(1)} ${(cy + Math.sin(q.a) * q.r0).toFixed(1)}L${(cx + Math.cos(q.a - q.w) * R).toFixed(1)} ${(cy + Math.sin(q.a - q.w) * R).toFixed(1)}L${(cx + Math.cos(q.a + q.w) * R).toFixed(1)} ${(cy + Math.sin(q.a + q.w) * R).toFixed(1)}Z`}
            fill={C.white}
          />
        ))}
        <ImpactStar x={cx} y={cy} r={330} spikes={16} seed={`${seed}star`} fill={C.white} stroke="none" sw={0} />
        <g transform={`rotate(-8 ${cx} ${cy})`}>
          <Hero pose={pose} x={hx ?? cx - 40} y={hy ?? cy + 300} s={s} color={C.ink} rim={C.white} light={[-1, -0.4]} rimW={16} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
```
#### `kit/Transitions.tsx`
```tsx
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {in3, inOut, prog} from './theme';

/**
 * Anime panel split: the outgoing scene is slashed along a diagonal (a white slash line flashes first) and the two halves
 * slide apart, revealing the next scene underneath. Render the NEXT scene first, then <Split p angle cx>{current}</Split>
 * with p going 0 -> 1 over the last ~0.42 s of the beat. angle in degrees (62 = steep "/", 118 = steep "\").
 */
export const Split: React.FC<{p: number; angle: number; cx: number; children: React.ReactNode}> = ({p, angle, cx, children}) => {
  const a = (angle * Math.PI) / 180;
  const d = [Math.cos(a), Math.sin(a)], n = [-Math.sin(a), Math.cos(a)];
  const c = [cx, 540];
  const poly = (sgn: number) =>
    [
      [c[0] - d[0] * 3000, c[1] - d[1] * 3000],
      [c[0] + d[0] * 3000, c[1] + d[1] * 3000],
      [c[0] + d[0] * 3000 + sgn * n[0] * 3000, c[1] + d[1] * 3000 + sgn * n[1] * 3000],
      [c[0] - d[0] * 3000 + sgn * n[0] * 3000, c[1] - d[1] * 3000 + sgn * n[1] * 3000],
    ]
      .map(([x, y]) => `${x.toFixed(0)}px ${y.toFixed(0)}px`)
      .join(',');
  const sep = 1250 * inOut(p) + 40 * prog(p, 0, 0.12);
  const slide = 160 * in3(p);
  const slash = 1 - prog(p, 0.08, 0.3);
  return (
    <>
      {[-1, 1].map((sgn) => (
        <AbsoluteFill key={sgn} style={{clipPath: `polygon(${poly(sgn)})`, transform: `translate(${(sgn * (n[0] * sep + d[0] * slide)).toFixed(1)}px, ${(sgn * (n[1] * sep + d[1] * slide)).toFixed(1)}px)`}}>
          {children}
        </AbsoluteFill>
      ))}
      {slash > 0 ? (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: Math.min(0.999, slash)}}>
          <line x1={c[0] - d[0] * 1500} y1={c[1] - d[1] * 1500} x2={c[0] + d[0] * 1500} y2={c[1] + d[1] * 1500} stroke="#FFFFFF" strokeWidth={16 * (1 - p)} strokeLinecap="round" />
        </svg>
      ) : null}
    </>
  );
};

/** Light flood: a warm white bloom that fills the frame toward the sun side, then opens on the next scene. a = 0..1. */
export const Bloom: React.FC<{a: number; cx: number}> = ({a, cx}) =>
  a > 0.001 ? (
    <AbsoluteFill style={{opacity: Math.min(0.999, a), background: `radial-gradient(ellipse 90% 90% at ${((cx + 520) / 19.2).toFixed(1)}% 46%, #FFFFFF 0%, #FFF4DE 45%, #FFE2B8 100%)`, willChange: 'opacity'}} />
  ) : null;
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
One timeline, one scene component per beat, and a table that says how each beat hands over to the next.
```tsx
type SceneProps = {t: number; dur: number; cx: number; frame: number; total: number; webcam: boolean};
const BEATS = [{id: 'open', sec: 4}, {id: 'eye', sec: 4}, {id: 'ranking', sec: 6}, {id: 'impact', sec: 3}, {id: 'sunset', sec: 4.5}];
const SCENES: Record<string, React.FC<SceneProps>> = {open: Open, eye: EyeShot, ranking: Ranking, impact: Impact, sunset: Sunset};
const HAND: Record<string, {type: 'split' | 'under' | 'cut' | 'light'; d: number; angle?: number}> = {
  open: {type: 'split', d: 0.42, angle: 62}, eye: {type: 'cut', d: 0}, ranking: {type: 'split', d: 0.42, angle: 118},
  impact: {type: 'cut', d: 0}, sunset: {type: 'cut', d: 0},
};
export const MyVideo: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const {cx} = getLayout(webcam);
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const i = Math.max(0, BEATS.findIndex((b) => frame >= T.start(b.id) && frame < T.end(b.id)));
  const beat = BEATS[i], next = BEATS[i + 1];
  const t = (frame - T.start(beat.id)) / 50, dur = T.dur(beat.id) / 50;
  const props = (id: string, tt: number): SceneProps => ({t: tt, dur: T.dur(id) / 50, cx, frame, total: T.total, webcam});
  const Scene = SCENES[beat.id], hand = HAND[beat.id];
  const cur = <Scene {...props(beat.id, t)} />;
  let body: React.ReactNode = cur;
  if (next && hand.d > 0 && t > dur - hand.d) {
    const Next = SCENES[next.id];
    if (hand.type === 'split') body = (<><Next {...props(next.id, t - dur)} /><Split p={prog(t, dur - hand.d, dur)} angle={hand.angle ?? 62} cx={cx}>{cur}</Split></>);
    if (hand.type === 'under') body = (<><Next {...props(next.id, t - dur)} />{cur}</>);
  }
  if (hand.type === 'light') body = (<>{cur}<Bloom a={inOut(prog(t, dur - hand.d, dur))} cx={cx} /></>);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.ink}}>
      {body}
      <FilmGrain strength={0.55} />
    </AbsoluteFill>
  );
};
```
**Stretchable beats:** inside each scene, scale its key moments with `const sc = Math.min(1, dur / NOMINAL)` (slam at
`1.55 * sc`, cards at `[1.1, 2.1, 3.1].map((v) => v * sc)`, ...). A shortened beat compresses its entrances, a longer
beat just holds longer, so every beat survives 0.75x to 1.5x and text still holds 1.3 s.

**Seamless loop:** anything driven by the global `frame` must complete whole cycles per loop: clouds drift exactly one
tile per loop (`(frame / total) * tile`), rays rotate by whole ray spacings, wisps wrap once. The last beat ends on the
exact first frame (the sky with nothing on it), so the first beat starts with 0.4 s of empty sky.

## Recipes
- **Title slam (open):** `Sky` with a slow `camX` pan. At 0.45 s the 第1話 / EPISODE 1 card slides in (a skewed white
  plate with a red stripe and an ink offset shadow). At 1.55 s `SlamText` "THE FINAL ARC" (red) lands; at the same
  moment white `SpeedLines` burst in (inner radius 330) and fade, `shakeAt(t, [1.55])` shakes the whole frame, and the
  card lifts 120 px out of the way. Exit: `Split` at 62°.
- **The eye (shock):** dark violet radial ground with a faded white screentone. `Eye open` eases with `outExpo` over
  0.3-0.72 s. ゴゴゴ (`Sfx`, white with an ink stroke, one glyph every 0.07 s, jittering on twos) rises beside it at
  1.0 s and 1.25 s. At 2.0 s the pupil drops to 0.42 in 3 frames, the iris trembles, white speed lines appear, and the
  camera punches in 8%. Exit: a fast push (x3.4) with `ZoomGhosts`, then a hard cut.
- **Manga page:** four panels cut by one slanted horizontal gutter and two slanted vertical ones (20 px gutters). Each
  panel slides in from its own side (left, top, bottom, right; 0.34 s apart, `outExpo`) with ink smear ghosts, and the
  paper behind the page is cut along the same lines so it leaves with the panels. Panel ideas: a city skyline in
  silhouette with a caption box and the hero on a rooftop; the `mono` eye with speed lines; an `ImpactStar` with red
  バン lettered over the border; the hero from behind with a `Balloon`. A slow 3.5% push over the whole page. Exit:
  the panels fly apart (paper-coloured smears) over the next scene ("under").
- **Ranking cards:** a rotating sunburst on yellow. "TOP 3" slams in red, "FIGHT SCENES" in ink under it. Cards land
  #3 (right), #2 (left), #1 (centre, 10% bigger and higher), one per second, each with a slam, a white flash, a little
  shake and its own speed lines; only #1 gets the full-screen impact frame (the scene inverts for 2 frames with the #1
  card as a white slab). Each card: a coloured header with the rank, a mini illustration (the hero in a scene), a
  title, stars. A "SAMPLE RANKING" tag unless the ranking is real.
- **Stat card:** the hero in silhouette (big, cropped at the top, facing the card) slides in during the hand-over with
  ghosts and gets an eye glint. A skewed white card: each bar fills over 0.55 s, then its number slams in (never a
  rolling counter). The name slams above the card with a RANK badge.
- **Impact hit:** frame 0-1 `ImpactFrame`, then a red ground with a yellow core, ink speed lines, a giant ドン and
  "UNSTOPPABLE" (yellow) 0.75 s later, a shake on both. Exit: a fast push with zoom ghosts and a hard cut.
- **Sprint:** `runPose` fed time on twos, two fading trail copies, `Streaks` behind and in front at different speeds, a
  slow 42% push, a white halo behind the hero. Exit: `Bloom` floods the frame and opens on the next scene.
- **Calm sunset:** `Sky dusk={1}` with the sun low, layered mountains in the haze (parallax), a hill, a cherry tree
  (lit and shaded blossom clumps that sway), the hero small on the hill with a warm rim, `Petals`, and a `Subtitle`
  ("Every arc ends somewhere.") at 1.0 s.
- **Cloud sweep home (loop):** one continuous sweep, no stop: a `CloudWall` 3600 px wide rolls in from the right over
  the sunset (smoothstep), covers the frame for about half a second while its colours turn from dusk to day and the
  scene behind swaps to the opening sky, then passes on to reveal it.

## Workflow
1. Split the script into beats of 3-6 s, one idea each. Shape the energy like an opening: a hit, a build, a bigger hit,
   a breath, a hit, calm. Never two big hits in a row without a breath.
2. Pick a recipe for each beat and write `BEATS` with what is on screen. Choose the hand-overs: a split after a title,
   a hard cut into an impact, "under" when a scene can break apart, a light flood into calm.
3. Put each hit exactly where the voice hits (the word that matters), and keep text away from the shake peaks.
4. QA with stills: every second, both sides of every hand-over, each impact frame, the last 3 and first 3 frames
   (the loop), at full size for the hero and the eye, and the webcam zone.
5. Render only when the user approves.

## Talking-head mode (`webcam: true`)
Webcam card top-right (x 1520-1880, y 40-490). Centre on x = 760 (`getLayout(true).cx`). Backgrounds, speed lines and
clouds may pass behind the card; titles, cards, numbers and SFX stay out of x > 1470 && y < 530.

## Rules
- [ ] Original only: invent every character, title, city and line. Never copy a real anime's characters, designs,
      logos, title cards or quotes.
- [ ] Ink `#0E0E14` for every dark; flat cel colours; the rim light comes from one side per shot.
- [ ] Text >= 44 px (tags >= 32 px), holds >= 1.3 s. No rolling counters: bars fill, then the number slams. Rankings
      and stats are labelled SAMPLE unless they are real.
- [ ] Impact frames: 2 frames, at most one every 2 s. No strobing faster than 3 per second. Shakes <= 12 px, <= 0.2 s.
- [ ] Slams scale DOWN onto their place (140% -> 100%); springs never overshoot more than 4%.
- [ ] Each silhouette shape is its own `<path>`: joined into one path, overlapping shapes cancel and cut holes.
- [ ] Glow radii are fixed; animate opacity, never blur size.
- [ ] Deterministic: remotion `random()` only; everything is a function of the frame; loop-exact drifts.
- [ ] Everything that enters leaves: by a split, a cut, a push, a flood or the cloud sweep.
