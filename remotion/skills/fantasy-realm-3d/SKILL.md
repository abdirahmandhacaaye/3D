---
name: fantasy-realm-3d
description: >-
  Stylized 3D fantasy video-game worlds in Remotion (three.js) with original game UI: hand-painted floating islands at
  golden hour over a sea of painted clouds, a watchtower, beacons that ignite, a treasure chest that opens, a glowing
  rune circle with crystals, a parchment map with a route; painted toon shading, soft sun shadows, bloom on fire and
  crystals, a warm grade, film grain and canvas texture. Game HUD: "new region discovered" zone titles, landmark
  callouts, quest trackers with counters and ticks, item tooltips with rarity, an XP bar and LEVEL UP. Use it when the
  user wants a fantasy game look, "make it look like a video game", RPG / MMO / adventure game style, quest, loot,
  level-up or skill-tree metaphors, a stylized or Ghibli-like painted 3D world, floating islands, a "game world"
  explainer or intro, with or without a talking-head webcam. Also covers making stylized 3D props (GLB) with
  Higgsfield and animating a START frame into an END frame of your own scene with Happy Wan.
---

# Fantasy Realm 3D

A floating valley above the clouds at golden hour, seen through a slow drone camera, with a game HUD laid over it. Every
idea in the script becomes something the player would see: a new region, a landmark, a quest with a counter, loot, a
map route, a spell, a level up. The world is code (islands, trees, clouds, magic), the hero props are stylized GLBs,
and everything is painted by one shader so it reads as one hand-painted game.

## The look
- **World:** floating grass islands with layered rock undersides (strata, dark crevices, a violet underside), round and
  tall stylized trees in green and autumn orange, rocks, a waterfall falling off the cliff, small islets drifting and
  bobbing, faceted lavender mountains in haze, a sea of painted cumulus below and a cloud bank above.
- **Palette:** sky coral `#D9675C` over orange `#E8845C` with a peach horizon glow `#F7A274`, mauve `#8A4F86` and
  indigo `#2A1F5C` high up; grass `#6FA34A` / `#B9D46A`; sandstone `#E3CFAA`; lavender shade `#8E7FA6`; crystal cyan
  `#6FF3FF`; fire `#FFD27A` / `#FF8A3A`. UI: gold `#E9B949` (light `#FFF1B8`, deep `#9C6B1F`), panel `#140D08` /
  `#2B2118`, text `#F3E6CC`, legendary `#FF9F1C`, bonus green `#7EE07A`.
- **Type:** Cinzel 900 / 700 for titles and names (gold gradient, round dark outline, soft fixed glow); Alegreya Sans
  800 / 500 for every UI line, 500 italic for flavour text.
- **Light and paint:** one low warm sun from the side (soft shadows), a violet sky fill, a toon material with a
  triplanar brush texture, a warm rim on the sun side and aerial haze toward the sky colour. Bloom only on flames,
  crystals and the sun. A soft S-curve grade, warm highlights, violet shadows, a vignette, then static film grain and a
  painted canvas texture over the whole frame.
- **Motion:** a drone camera that flies through named shots on monotone cubic keys: a dive through parting clouds, a
  slow orbit, a swoop down to the ground, a crane up. Holds keep drifting. Directional motion blur comes from the
  camera's own screen motion, so it appears only on fast moves. Clouds drift and islets bob on whole loops.
- **Game UI:** gold titles that reveal letter by letter with a light sweep; dark panels with gold double frames and
  corner studs; numbers swap (the old one leaves before the new one arrives); check boxes tick; leader lines draw from
  a pin on the 3D object. Every element enters and exits.
- **Magic:** beacons whose fire catches with a short flash, a rune circle that draws itself stroke by stroke, crystals
  rising out of the ground, light beams with soft sides, a few slow embers. No sparks, bolts or particle storms.
- **Props:** stylized GLBs (watchtower, chest) made with Higgsfield, re-shaded by the same paint material; a Happy Wan
  flyover generated from two frames of the scene itself.

## Setup
1. New project: `npx create-video@latest --blank` (or use the user's Remotion 4 project).
2. `npx remotion add @remotion/three @remotion/google-fonts @remotion/layout-utils @remotion/media` (matches your
   Remotion version), then `npm i three@0.186 @react-three/fiber@9` and `npm i -D @types/three@0.186`.
3. In `remotion.config.ts` add `Config.setChromiumOpenGlRenderer('angle');` and pass `--gl=angle` to `npx remotion
   still` / `render` (the 3D needs the GPU path). In `tsconfig.json` use `"lib": ["DOM", "ES2022"]`.
4. Put the kit below in `src/fantasy-realm-3d/kit/` (keep the file names: they import each other). Fonts load at module
   level in `theme.ts`; `AssetGate` waits for them before anything draws text into a canvas.
5. Composition: 1920x1080, 50 fps, duration = the sum of the beats. GLBs, stills and clips go in `public/` and are
   loaded with `staticFile()`.

## The kit
`timing.ts` beats, easing, keyed tracks, seeded hash. `theme.ts` fonts, palette, webcam/full layout. `paint.ts` the
painted toon material (shared sun and haze), canvas helpers. `post.ts` NaN guard, bloom, tone map, grade, motion blur.
`Stage.tsx` camera rig with lens shift, sky dome, sun. `assets.tsx` GLB/image loading that holds the frame, `Prop`
(auto-scaled, re-painted GLB), `splitAtHeight` (cut a lid off a model). `film.tsx` grain + canvas texture. `clouds.tsx`
painted cumulus sprites. `land.tsx` floating islands, trees, rocks, mountains, waterfall. `magic.tsx` glows, crystals,
flames, rune circle, light beams, embers. `ui.tsx` game UI: gold titles, ornaments, panel frames, ticks, number swaps.

#### `kit/timing.ts`
```ts
// Timing: beats -> seconds, easing, smooth keyed tracks (monotone cubic: never overshoots) and seeded noise.
// Everything is a pure function of time. No clocks, no Math.random, no CSS animation.

export type Beat = {id: string; sec: number; onScreen: string};

/** The beat clock. All times are in seconds from frame 0. */
export const makeTimeline = (beats: Beat[], fps: number) => {
  const starts: Record<string, number> = {};
  let acc = 0;
  for (const b of beats) {
    starts[b.id] = acc;
    acc += b.sec;
  }
  const len = (id: string) => {
    const b = beats.find((x) => x.id === id);
    if (!b) throw new Error(`unknown beat ${id}`);
    return b.sec;
  };
  const start = (id: string) => {
    if (!(id in starts)) throw new Error(`unknown beat ${id}`);
    return starts[id];
  };
  return {
    total: acc,
    fps,
    start,
    len,
    end: (id: string) => start(id) + len(id),
    /** s >= 0: s seconds after the beat starts; s < 0: |s| seconds before it ends */
    at: (id: string, s: number) => (s >= 0 ? start(id) + s : start(id) + len(id) + s),
    /** a fraction of the beat (stretches with it) */
    u: (id: string, f: number) => start(id) + f * len(id),
  };
};
export type Timeline = ReturnType<typeof makeTimeline>;

// ---- easing --------------------------------------------------------------------------------------------------------
export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** 0..1 between a and b (seconds) */
export const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
/** cubic in-out: weighty starts and stops (camera, panels, lids) */
export const inOut = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
/** a soft settle: arrives a touch fast, then eases in (no bounce, no overshoot) */
export const settle = (x: number) => 1 - Math.pow(1 - clamp01(x), 4);
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** an eased 0..1 from a to b (seconds) */
export const eased = (t: number, a: number, b: number, fn = inOut) => fn(ramp(t, a, b));
/** in at a..a+fade, out at b-fade..b (0..1, in-out eased) */
export const window01 = (t: number, a: number, b: number, fadeIn = 0.5, fadeOut = fadeIn) => inOut(ramp(t, a, a + fadeIn)) * (1 - inOut(ramp(t, b - fadeOut, b)));

// ---- keyed tracks --------------------------------------------------------------------------------------------------
export type Key = {t: number; v: number[]; stop?: boolean};

/** Monotone cubic (Fritsch-Carlson) per component: smooth through every key, never overshoots, rests (zero speed) at
 *  the first and last key and at keys marked `stop`. Keys sorted by t. */
export const track = (keys: Key[], t: number): number[] => {
  const n = keys.length;
  if (t <= keys[0].t) return keys[0].v.slice();
  if (t >= keys[n - 1].t) return keys[n - 1].v.slice();
  let i = 0;
  while (i < n - 2 && t > keys[i + 1].t) i++;
  const k0 = keys[i];
  const k1 = keys[i + 1];
  const h = k1.t - k0.t;
  const s = (t - k0.t) / h;
  const tangent = (k: number, c: number) => {
    if (k === 0 || k === n - 1 || keys[k].stop) return 0;
    const dPrev = (keys[k].v[c] - keys[k - 1].v[c]) / (keys[k].t - keys[k - 1].t);
    const dNext = (keys[k + 1].v[c] - keys[k].v[c]) / (keys[k + 1].t - keys[k].t);
    if (dPrev * dNext <= 0) return 0;
    const m = (dPrev + dNext) / 2;
    const lim = 3 * Math.min(Math.abs(dPrev), Math.abs(dNext));
    return Math.sign(m) * Math.min(Math.abs(m), lim);
  };
  const h00 = 2 * s * s * s - 3 * s * s + 1;
  const h10 = s * s * s - 2 * s * s + s;
  const h01 = -2 * s * s * s + 3 * s * s;
  const h11 = s * s * s - s * s;
  return k0.v.map((v0, c) => h00 * v0 + h10 * h * tangent(i, c) + h01 * k1.v[c] + h11 * h * tangent(i + 1, c));
};

// ---- seeded noise --------------------------------------------------------------------------------------------------
/** deterministic hash -> 0..1 */
export const hash01 = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};
/** a seeded generator (mulberry32) -> () => 0..1 */
export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** a loop-safe wobble: `cycles` whole turns over `total` seconds, so t = 0 and t = total match */
export const loopSin = (t: number, total: number, cycles: number, phase = 0) => Math.sin((t / total) * Math.PI * 2 * cycles + phase);
```
#### `kit/theme.ts`
```ts
// Fantasy Realm 3D: fonts, palette and the webcam / full layout.
import {useMemo} from 'react';
import {loadFont as loadCinzel} from '@remotion/google-fonts/Cinzel';
import {loadFont as loadAlegreya} from '@remotion/google-fonts/AlegreyaSans';

const cinzel = loadCinzel('normal', {weights: ['700', '900'], subsets: ['latin']});
const sans = loadAlegreya('normal', {weights: ['500', '800'], subsets: ['latin']});
const sansItalic = loadAlegreya('italic', {weights: ['500'], subsets: ['latin']});

export const FONT = {
  /** Cinzel 700 / 900: titles, names, banners (gold) */
  title: cinzel.fontFamily,
  /** Alegreya Sans 500 / 800 (+ 500 italic for flavour text): every UI line */
  ui: sans.fontFamily,
};
/** resolves when the fonts can be measured and drawn into canvases */
export const fontsReady = () =>
  Promise.all([cinzel.waitUntilDone(), sans.waitUntilDone(), sansItalic.waitUntilDone()]).then(() =>
    Promise.all(
      [`700 64px "${FONT.title}"`, `900 64px "${FONT.title}"`, `500 64px "${FONT.ui}"`, `800 64px "${FONT.ui}"`, `italic 500 64px "${FONT.ui}"`].map((f) => document.fonts.load(f)),
    ),
  );

export const C = {
  // golden-hour sky
  skyTop: '#2A1F5C',
  skyMid: '#8A4F86',
  horizon: '#E8845C',
  sun: '#FFE2A6',
  haze: '#D9957F',
  // the land
  grassLight: '#B9D46A',
  grass: '#6FA34A',
  grassDeep: '#3E7D3A',
  leafShadow: '#2C5A3C',
  stone: '#E3CFAA',
  stoneShade: '#8E7FA6',
  rock: '#9A7C76',
  rockDeep: '#4A3A63',
  bark: '#6B4A35',
  water: '#8BE7EE',
  foam: '#F4FFFF',
  crystal: '#6FF3FF',
  ember: '#FF8A3A',
  flame: '#FFD27A',
  // the UI
  parchment: '#2B2118',
  parchmentLight: '#3D2F22',
  gold: '#E9B949',
  goldLight: '#FFF1B8',
  goldDeep: '#9C6B1F',
  ink: '#140D08',
  text: '#F3E6CC',
  muted: '#BFAE90',
  legendary: '#FF9F1C',
  rare: '#3FA7FF',
  bonus: '#7EE07A',
};

/** Webcam layout: the card sits at x 1520-1880, y 40-490 -> content centres on x = 760 and the 3D picture shifts left
 *  200 px (a lens shift, see Stage). Full layout: centre 960. */
export const useLayout = (webcam: boolean) =>
  useMemo(
    () => ({
      webcam,
      cx: webcam ? 760 : 960,
      /** screen shift of the 3D picture (px, negative = left) */
      lensDx: webcam ? -200 : 0,
      /** camera distance factor: a touch closer when the whole frame is ours */
      zoom: webcam ? 1 : 0.94,
      safeLeft: 96,
      safeRight: webcam ? 1424 : 1824,
    }),
    [webcam],
  );
export type Layout = ReturnType<typeof useLayout>;
```
#### `kit/paint.ts`
```ts
// The hand-painted look, shared by every surface: a toon ramp (soft terminator, lifted shadows), a world-space brush
// texture that breaks every colour into painted dabs, a warm rim light on the sun side and an aerial haze (warm toward
// the sun, mauve away from it). Plus seeded canvas helpers (brush tile, cached canvas textures).
import * as THREE from 'three';
import {C} from './theme';
import {rng} from './timing';

export const makeCanvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/** a 512 px tileable tile of soft brush dabs round mid grey (seeded: identical on every load) */
let BRUSH: HTMLCanvasElement | null = null;
export const brushCanvas = () => {
  if (BRUSH) return BRUSH;
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgb(128,128,128)';
  g.fillRect(0, 0, S, S);
  const r = rng(77);
  g.filter = 'blur(1.2px)';
  for (let i = 0; i < 2600; i++) {
    const x = r() * S;
    const y = r() * S;
    const len = 8 + r() * 26;
    const wid = 3 + r() * 7;
    const a = r() * Math.PI;
    const v = r() < 0.5 ? 255 : 0;
    g.fillStyle = `rgba(${v},${v},${v},${(0.04 + r() * 0.07).toFixed(3)})`;
    // draw the dab and its wrapped copies so the tile repeats seamlessly
    for (const ox of [-S, 0, S])
      for (const oy of [-S, 0, S]) {
        if (x + ox < -40 || x + ox > S + 40 || y + oy < -40 || y + oy > S + 40) continue;
        g.save();
        g.translate(x + ox, y + oy);
        g.rotate(a);
        g.beginPath();
        g.ellipse(0, 0, len / 2, wid / 2, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
  }
  g.filter = 'none';
  BRUSH = c;
  return c;
};

let RAMP: THREE.DataTexture | null = null;
/** the toon ramp, indexed by half-lambert (0.5 = terminator): lifted shadow, a soft painted step, full light */
const ramp = () => {
  if (RAMP) return RAMP;
  const N = 256;
  const d = new Uint8Array(N * 4);
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    const s = Math.min(1, Math.max(0, (u - 0.37) / 0.2));
    const v = 0.16 + 0.84 * s * s * (3 - 2 * s) + 0.06 * Math.max(0, (u - 0.8) / 0.2);
    const b = Math.round(255 * Math.min(1, v));
    d.set([b, b, b, 255], i * 4);
  }
  RAMP = new THREE.DataTexture(d, N, 1, THREE.RGBAFormat);
  RAMP.magFilter = THREE.LinearFilter;
  RAMP.minFilter = THREE.LinearFilter;
  RAMP.generateMipmaps = false;
  RAMP.needsUpdate = true;
  return RAMP;
};

let BRUSH_TEX: THREE.CanvasTexture | null = null;
const brushTex = () => {
  if (BRUSH_TEX) return BRUSH_TEX;
  BRUSH_TEX = new THREE.CanvasTexture(brushCanvas());
  BRUSH_TEX.wrapS = BRUSH_TEX.wrapT = THREE.RepeatWrapping;
  BRUSH_TEX.anisotropy = 8;
  return BRUSH_TEX;
};

/** shared uniforms: the Stage sets the sun and haze once per frame, every painted material reads them */
export const PAINT = {
  sun: {value: new THREE.Vector3(-0.8, 0.38, 0.32).normalize()},
  rim: {value: new THREE.Color('#FFC27A')},
  haze: {value: new THREE.Color('#C79CB0')},
  hazeSun: {value: new THREE.Color('#FFC890')},
  hazeNear: {value: 70},
  hazeDensity: {value: 0.0028},
};

export type PaintOpts = {
  color?: string;
  map?: THREE.Texture | null;
  vertexColors?: boolean;
  /** rim light strength (0 = none) */
  rim?: number;
  /** brush dab contrast (0 = flat colour) */
  brush?: number;
  /** brush tile repeats per world unit */
  brushScale?: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  side?: THREE.Side;
  /** aerial haze amount (1 = full) */
  haze?: number;
};

const HEAD = /* glsl */ `
varying vec3 vFrWorld; varying vec3 vFrNormal;
uniform vec3 frSun; uniform vec3 frRimColor; uniform vec3 frHaze; uniform vec3 frHazeSun; uniform float frHazeNear;
uniform float frHazeDensity; uniform sampler2D frBrush; uniform float frRimK; uniform float frBrushK; uniform float frBrushScale;
uniform float frHazeK;
`;

/** a painted toon material (see the header). Every option can be changed later through `mat.userData.paint`. */
export const paintMat = (o: PaintOpts = {}) => {
  const m = new THREE.MeshToonMaterial({
    color: o.color ?? '#ffffff',
    map: o.map ?? null,
    vertexColors: !!o.vertexColors,
    gradientMap: ramp(),
    transparent: !!o.transparent,
    opacity: o.opacity ?? 1,
    side: o.side ?? THREE.FrontSide,
  });
  if (o.emissive) {
    m.emissive.set(o.emissive);
    m.emissiveIntensity = o.emissiveIntensity ?? 1;
  }
  m.fog = false;
  const u = {
    frRimK: {value: o.rim ?? 0.5},
    frBrushK: {value: o.brush ?? 0.13},
    frBrushScale: {value: o.brushScale ?? 0.32},
    frHazeK: {value: o.haze ?? 1},
  };
  m.userData.paint = u;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u, {
      frSun: PAINT.sun,
      frRimColor: PAINT.rim,
      frHaze: PAINT.haze,
      frHazeSun: PAINT.hazeSun,
      frHazeNear: PAINT.hazeNear,
      frHazeDensity: PAINT.hazeDensity,
      frBrush: {value: brushTex()},
    });
    sh.vertexShader =
      'varying vec3 vFrWorld; varying vec3 vFrNormal;\n' +
      sh.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec4 frP = vec4(transformed, 1.0);
        vec3 frN = objectNormal;
        #ifdef USE_INSTANCING
          frP = instanceMatrix * frP; frN = mat3(instanceMatrix) * frN;
        #endif
        frP = modelMatrix * frP;
        vFrWorld = frP.xyz;
        vFrNormal = mat3(modelMatrix) * frN;`,
      );
    sh.fragmentShader =
      HEAD +
      sh.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          vec3 frNw = normalize(vFrNormal + vec3(0.0, 1e-6, 0.0));
          vec3 frBw = abs(frNw) + 1e-3; frBw *= frBw; frBw *= frBw; frBw /= (frBw.x + frBw.y + frBw.z);
          vec3 frQ = vFrWorld * frBrushScale;
          float frB = texture2D(frBrush, frQ.yz).r * frBw.x + texture2D(frBrush, frQ.xz).r * frBw.y + texture2D(frBrush, frQ.xy).r * frBw.z;
          diffuseColor.rgb *= 1.0 + frBrushK * (frB - 0.5) * 2.0;`,
        )
        .replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>
          vec3 frV = normalize(cameraPosition - vFrWorld);
          float frRim = 1.0 - clamp(dot(frNw, frV), 0.0, 1.0); frRim = frRim * frRim * frRim;
          float frLit = clamp(dot(frNw, frSun) * 0.6 + 0.45, 0.0, 1.0);
          totalEmissiveRadiance += frRimColor * (diffuseColor.rgb + 0.15) * frRim * frRimK * frLit * 1.6;`,
        )
        .replace(
          '#include <fog_fragment>',
          `{
            vec3 frD = vFrWorld - cameraPosition;
            float frDist = length(frD);
            float frF = (1.0 - exp(-max(frDist - frHazeNear, 0.0) * frHazeDensity)) * frHazeK;
            float frSw = max(dot(frD / max(frDist, 1e-3), frSun), 0.0); frSw = frSw * frSw * frSw * frSw * frSw;
            gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(frHaze, frHazeSun, frSw), clamp(frF, 0.0, 1.0));
          }`,
        );
  };
  m.customProgramCacheKey = () => 'fr-paint-v1';
  return m;
};

/** a GLB's material turned painted: keeps its colour map, drops metal/roughness (the paint carries the look) */
export const paintFrom = (src: THREE.Material, o: PaintOpts = {}) => {
  const s = src as THREE.MeshStandardMaterial;
  return paintMat({map: s.map ?? null, color: s.color ? '#' + s.color.getHexString() : '#ffffff', brush: 0.06, rim: 0.45, ...o});
};

// ---- cached canvas textures ----------------------------------------------------------------------------------------
type Entry = {canvas: HTMLCanvasElement; tex: THREE.CanvasTexture; state: string};
const TEX = new Map<string, Entry>();
/** a canvas texture keyed by `key`, redrawn only when `state` changes (e.g. a rune circle that draws itself) */
export const canvasTexture = (key: string, w: number, h: number, state: string, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true) => {
  let e = TEX.get(key);
  if (!e) {
    const canvas = makeCanvas(w, h);
    const tex = new THREE.CanvasTexture(canvas);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    e = {canvas, tex, state: '\u0000'};
    TEX.set(key, e);
  }
  if (e.state !== state) {
    const g = e.canvas.getContext('2d')!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    draw(g, w, h);
    e.tex.needsUpdate = true;
    e.state = state;
  }
  return e.tex;
};
```
#### `kit/post.ts`
```ts
// The finish of the 3D picture: scene -> bloom (crystals, flames, the sun: high threshold) -> tone map (Neutral keeps
// the painted colours) -> grade in display space (soft S-curve, warm highlights / violet shadows, vignette on the
// content centre, directional blur for fast camera moves, fade). Deterministic: no noise, no time uniforms. Grain and
// the painted canvas texture are 2D layers on top (film.tsx).
import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';

export type Look = {
  /** directional blur in px (at 1080p): the picture's motion this frame, [dx, dy]; 0 when slow */
  motion: [number, number];
  /** 0..1 to black */
  fade: number;
  /** vignette centre x in 0..1 (the content centre) */
  vx: number;
  /** bloom strength multiplier (1 = normal) */
  bloom?: number;
  /** 0..1 lift toward warm white (a soft flash, e.g. a loot reveal) */
  glow?: number;
};

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

const GRADE_FRAG = /* glsl */ `
uniform sampler2D tDiffuse; uniform vec2 texel; uniform vec2 motion; uniform float fade; uniform float vx; uniform float glow;
varying vec2 vUv;
vec3 tex(vec2 uv){ return texture2D(tDiffuse, uv).rgb; }
void main(){
  vec3 c;
  if (length(motion) > 0.75) {
    vec3 a = vec3(0.0);
    for (int i = 0; i < 24; i++) { float t = float(i) / 23.0 - 0.5; a += tex(vUv + motion * t * texel); }
    c = a / 24.0;
  } else c = tex(vUv);
  // soft S-curve, then a painterly split tone: warm gold highlights, violet shadows
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(c, c * vec3(1.05, 1.0, 0.9), smoothstep(0.45, 1.0, l));
  c = mix(c, c * vec3(0.96, 0.92, 1.12), 1.0 - smoothstep(0.05, 0.45, l));
  // a little extra colour (stylized), lifted blacks (never pure black)
  c = mix(vec3(l), c, 1.08);
  c = c * 0.96 + vec3(0.05, 0.035, 0.07) * (1.0 - c);
  c = mix(c, vec3(1.0, 0.93, 0.8), glow * 0.35);
  vec2 d = (vUv - vec2(vx, 0.5)) * vec2(1.0, 0.68);
  c *= 1.0 - 0.42 * smoothstep(0.25, 0.8, length(d));
  c *= 1.0 - fade;
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

const SAFE_FRAG = /* glsl */ `
uniform sampler2D tDiffuse; varying vec2 vUv;
void main(){
  vec4 c = texture2D(tDiffuse, vUv);
  if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0, 0.0, 0.0, 1.0);
  gl_FragColor = clamp(c, 0.0, 64.0);
}`;

/** build the chain for a renderer / scene / camera; call render(look) once per frame */
export const makePost = (gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) => {
  const size = gl.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, {type: THREE.HalfFloatType, samples: 4});
  const composer = new EffectComposer(gl, rt);
  composer.setPixelRatio(1);
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.5, 0.6, 0.9);
  const grade = new ShaderPass({
    uniforms: {tDiffuse: {value: null}, texel: {value: new THREE.Vector2()}, motion: {value: new THREE.Vector2()}, fade: {value: 0}, vx: {value: 0.5}, glow: {value: 0}},
    vertexShader: VERT,
    fragmentShader: GRADE_FRAG,
  });
  composer.addPass(new RenderPass(scene, camera));
  // safety net: one NaN pixel would spread through the bloom and black out the frame
  composer.addPass(new ShaderPass({uniforms: {tDiffuse: {value: null}}, vertexShader: VERT, fragmentShader: SAFE_FRAG}));
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  composer.addPass(grade);
  const render = (look: Look) => {
    const s = gl.getDrawingBufferSize(new THREE.Vector2());
    if (s.x !== size.x || s.y !== size.y) {
      composer.setSize(s.x, s.y);
      size.copy(s);
    }
    const k = size.y / 1080;
    bloom.strength = 0.5 * (look.bloom ?? 1);
    const g = grade.uniforms;
    g.texel.value.set(1 / size.x, 1 / size.y);
    g.motion.value.set(look.motion[0] * k, -look.motion[1] * k);
    g.fade.value = look.fade;
    g.vx.value = look.vx;
    g.glow.value = look.glow ?? 0;
    // the same start on every draw (deterministic ping-pong)
    composer.readBuffer = composer.renderTarget2;
    composer.writeBuffer = composer.renderTarget1;
    composer.render();
  };
  const dispose = () => {
    bloom.dispose();
    grade.dispose();
    composer.dispose();
    rt.dispose();
  };
  return {render, dispose};
};
```
#### `kit/Stage.tsx`
```tsx
// The stage: one ThreeCanvas with an orbit camera rig (+ lens shift for the webcam layout), a golden-hour sky dome
// (gradient, sun glow, faint painted bands, dithered), a low warm sun with soft shadows, a violet sky fill and the
// post chain (post.ts). World units: 1 = about a metre; y up.
import React, {useEffect, useLayoutEffect, useMemo} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {makePost, type Look} from './post';
import {PAINT} from './paint';
import {C} from './theme';

export type V3 = [number, number, number];
/** camera = orbit around a target: distance, azimuth / elevation (deg; az 0 = from +z, el 90 = straight down), fov */
export type Pose = {target: V3; dist: number; az: number; el: number; fov: number};
export const poseVec = (p: Pose) => [p.target[0], p.target[1], p.target[2], Math.log(p.dist), p.az, p.el, p.fov];
export const vecPose = (v: number[]): Pose => ({target: [v[0], v[1], v[2]], dist: Math.exp(v[3]), az: v[4], el: v[5], fov: v[6]});

const D2R = Math.PI / 180;
export const poseBasis = (p: Pose) => {
  const az = p.az * D2R;
  const el = p.el * D2R;
  const dir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  const pos = new THREE.Vector3(...p.target).addScaledVector(dir, p.dist);
  const f = dir.clone().negate();
  const r = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az));
  const u = new THREE.Vector3().crossVectors(r, f);
  return {pos, r, u, f};
};
/** a world point -> frame px (1920 x 1080) for this pose; lensDx = the webcam lens shift */
export const project = (p: Pose, w: V3, lensDx = 0) => {
  const {pos, r, u, f} = poseBasis(p);
  const d = new THREE.Vector3(...w).sub(pos);
  const z = d.dot(f);
  const k = 540 / (Math.tan((p.fov * D2R) / 2) * Math.max(z, 1e-4));
  return {x: 960 + d.dot(r) * k + lensDx, y: 540 - d.dot(u) * k, z};
};

const Rig: React.FC<{pose: Pose; lensDx: number}> = ({pose, lensDx}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    const {pos, r, u, f} = poseBasis(pose);
    c.position.copy(pos);
    c.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, u, f.clone().negate()));
    c.fov = pose.fov;
    c.near = 0.25;
    c.far = 5000;
    c.setViewOffset(1920, 1080, -lensDx, 0, 1920, 1080);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
  });
  return null;
};

const PostFx: React.FC<{look: Look}> = ({look}) => {
  const {gl, scene, camera} = useThree();
  const post = useMemo(() => makePost(gl, scene, camera), [gl, scene, camera]);
  useEffect(() => () => post.dispose(), [post]);
  useFrame(() => {
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = 1;
    post.render(look);
  }, 1);
  return null;
};

/** when the canvas goes away its WebGL context goes too (no piling up while scrubbing) */
const ReleaseGL: React.FC = () => {
  const {gl} = useThree();
  useEffect(
    () => () => {
      gl.dispose();
      gl.forceContextLoss();
    },
    [gl],
  );
  return null;
};

// ---- sky -----------------------------------------------------------------------------------------------------------
const SKY_FRAG = /* glsl */ `
uniform vec3 sunDir; uniform vec3 top; uniform vec3 mid; uniform vec3 horizon; uniform vec3 glow; uniform vec3 coral; uniform vec3 sunCol; uniform vec3 below;
varying vec3 vDir;
float h21(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 d = normalize(vDir);
  float h = d.y;
  // a light peach glow on the horizon, orange, coral, then mauve and indigo high up
  vec3 c = mix(glow, horizon, smoothstep(-0.01, 0.06, h));
  c = mix(c, coral, smoothstep(0.08, 0.3, h));
  c = mix(c, mid, smoothstep(0.25, 0.5, h));
  c = mix(c, top, smoothstep(0.42, 0.9, h));
  c = mix(c, below, smoothstep(0.0, -0.2, h));
  float s = max(dot(d, sunDir), 0.0);
  c += sunCol * (0.55 * pow(s, 9.0) + 0.22 * pow(s, 2.5));
  c += sunCol * smoothstep(0.9988, 0.9996, s) * 4.0;
  // faint painted bands (static), strongest low in the sky
  float az = atan(d.x, d.z);
  float band = sin(h * 46.0 + sin(az * 2.0 + h * 9.0) * 2.2);
  c *= 1.0 + 0.03 * band * smoothstep(0.0, 0.08, h) * (1.0 - smoothstep(0.35, 0.7, h));
  // static dither against banding
  c += (h21(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}`;
const SKY_VERT = 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

const lin = (hex: string) => new THREE.Color(hex);
export const Sky: React.FC<{at: THREE.Vector3}> = ({at}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          sunDir: PAINT.sun,
          top: {value: lin(C.skyTop)},
          mid: {value: lin(C.skyMid)},
          horizon: {value: lin(C.horizon)},
          glow: {value: lin('#F7A274')},
          coral: {value: lin('#D9675C')},
          below: {value: lin('#E39A7A')},
          sunCol: {value: lin(C.sun)},
        },
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <mesh position={at} material={mat} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[3000, 48, 24]} />
    </mesh>
  );
};

// ---- light ---------------------------------------------------------------------------------------------------------
/** the low sun (warm key, soft PCF shadows over `area` units round `focus`) + the violet sky fill */
export const Sun: React.FC<{focus: V3; area?: number; k?: number}> = ({focus, area = 46, k = 1}) => {
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight('#FFD8A2', 0);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    l.shadow.radius = 4;
    l.shadow.bias = -0.0004;
    l.shadow.normalBias = 0.04;
    return l;
  }, []);
  const target = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => () => light.dispose(), [light]);
  const cam = light.shadow.camera;
  cam.left = -area;
  cam.right = area;
  cam.top = area;
  cam.bottom = -area;
  cam.near = 1;
  cam.far = 400;
  cam.updateProjectionMatrix();
  light.intensity = 2.9 * k;
  light.target = target;
  const s = PAINT.sun.value;
  return (
    <>
      <primitive object={light} position={[focus[0] + s.x * 160, focus[1] + s.y * 160, focus[2] + s.z * 160]} />
      <primitive object={target} position={focus} />
      <hemisphereLight args={['#A99CE6', '#C9875F', 1.55 * k]} />
    </>
  );
};

// ---- the stage -----------------------------------------------------------------------------------------------------
export const Stage: React.FC<{pose: Pose; look: Look; lensDx: number; children?: React.ReactNode}> = ({pose, look, lensDx, children}) => {
  const {pos} = poseBasis(pose);
  return (
    <ThreeCanvas
      width={1920}
      height={1080}
      shadows="percentage"
      gl={{antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}}
      camera={{fov: pose.fov, near: 0.25, far: 5000, position: [0, 10, 40]}}
      style={{position: 'absolute', left: 0, top: 0}}
    >
      <color attach="background" args={[C.skyTop]} />
      <Rig pose={pose} lensDx={lensDx} />
      <PostFx look={look} />
      <ReleaseGL />
      <Sky at={pos} />
      {children}
    </ThreeCanvas>
  );
};
```
#### `kit/assets.tsx`
```tsx
// Loading: fonts + images + Higgsfield GLBs, once per url. The frame is held (delayRender) until everything is loaded
// AND drawn, so no frame ever misses a model. A missing file stops the render with its url (never a silent blank).
// GLB props are re-dressed in the painted material so they sit in the world like everything else.
import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {useThree} from '@react-three/fiber';
import {cancelRender, continueRender, delayRender} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader, type GLTF} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {fontsReady} from './theme';
import {paintFrom, type PaintOpts} from './paint';
import type {V3} from './Stage';

const IMG = new Map<string, HTMLImageElement>();
const GLB = new Map<string, GLTF>();
const PENDING = new Map<string, Promise<void>>();
let fonts = false;

const once = (key: string, make: () => Promise<void>) => {
  let p = PENDING.get(key);
  if (!p) {
    p = make();
    PENDING.set(key, p);
  }
  return p;
};
const loadImage = (url: string) =>
  once('img:' + url, () =>
    new Promise<void>((res, rej) => {
      const im = new Image();
      im.onload = () => {
        IMG.set(url, im);
        res();
      };
      im.onerror = () => rej(new Error(`fantasy-realm-3d: missing image ${url}`));
      im.src = url;
    }),
  );
let loader: GLTFLoader | null = null;
const loadGlb = (url: string) =>
  once('glb:' + url, () => {
    loader ??= new GLTFLoader();
    return loader.loadAsync(url).then((g) => {
      g.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const mt = m.material as THREE.MeshStandardMaterial;
        if (mt.map) mt.map.anisotropy = 8;
      });
      GLB.set(url, g);
    });
  });

export const imageOf = (url: string) => IMG.get(url) ?? null;
export const glbOf = (url: string) => GLB.get(url) ?? null;

/** Renders its children only when fonts, images and GLBs are ready; holds the frame until they are drawn. */
export const AssetGate: React.FC<{images?: string[]; glbs?: string[]; children: React.ReactNode}> = ({images = [], glbs = [], children}) => {
  const {advance, invalidate} = useThree();
  const done = () => fonts && images.every((u) => IMG.has(u)) && glbs.every((u) => GLB.has(u));
  const [ready, setReady] = useState(done);
  const hold = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (ready) return;
    const h = delayRender('fantasy-realm-3d: fonts, images, models', {timeoutInMilliseconds: 120000});
    hold.current = h;
    let alive = true;
    Promise.all([fontsReady().then(() => void (fonts = true)), ...images.map(loadImage), ...glbs.map(loadGlb)]).then(
      () => alive && setReady(true),
      (e) => cancelRender(e instanceof Error ? e : new Error(String(e))),
    );
    return () => {
      alive = false;
      if (hold.current === h) {
        continueRender(h);
        hold.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // the children are in the scene now: draw once more, then let the frame go
  useEffect(() => {
    if (!ready || hold.current === null) return;
    invalidate();
    advance(performance.now());
    const h = hold.current;
    hold.current = null;
    continueRender(h);
  }, [ready, advance, invalidate]);
  return ready ? <>{children}</> : null;
};

/** the first mesh of a loaded GLB, its geometry and its painted material (one per url + options) */
const PAINTED = new Map<string, {geo: THREE.BufferGeometry; mat: THREE.MeshToonMaterial}>();
export const paintedMesh = (url: string, o: PaintOpts = {}) => {
  const key = url + JSON.stringify(o);
  let e = PAINTED.get(key);
  if (!e) {
    const g = glbOf(url);
    if (!g) return null;
    let mesh: THREE.Mesh | null = null;
    g.scene.traverse((x) => {
      if (!mesh && (x as THREE.Mesh).isMesh) mesh = x as THREE.Mesh;
    });
    if (!mesh) return null;
    const m = mesh as THREE.Mesh;
    m.updateWorldMatrix(true, false);
    const geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
    e = {geo, mat: paintFrom(m.material as THREE.Material, o)};
    PAINTED.set(key, e);
  }
  return e;
};

/** split a geometry by a horizontal plane (triangles go by their centre): the parts below and above `y` */
export const splitAtHeight = (geo: THREE.BufferGeometry, y: number) => {
  const src = geo.index ? geo.toNonIndexed() : geo;
  const pos = src.attributes.position;
  const parts = [[], []] as number[][];
  for (let i = 0; i < pos.count; i += 3) {
    const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    parts[cy > y ? 1 : 0].push(i);
  }
  const pick = (tris: number[]) => {
    const out = new THREE.BufferGeometry();
    for (const name of Object.keys(src.attributes)) {
      const a = src.attributes[name] as THREE.BufferAttribute;
      const arr = new Float32Array(tris.length * 3 * a.itemSize);
      tris.forEach((t, k) => {
        for (let j = 0; j < 3; j++) for (let c = 0; c < a.itemSize; c++) arr[(k * 3 + j) * a.itemSize + c] = a.getComponent(t + j, c);
      });
      out.setAttribute(name, new THREE.BufferAttribute(arr, a.itemSize));
    }
    out.computeBoundingBox();
    out.computeBoundingSphere();
    return out;
  };
  return {below: pick(parts[0]), above: pick(parts[1])};
};

/** A painted GLB prop standing on `position` (its bottom centre), scaled so its height = `height`. */
export const Prop: React.FC<{url: string; height: number; position?: V3; rotation?: V3; paint?: PaintOpts; shadow?: boolean; opacity?: number}> = ({url, height, position = [0, 0, 0], rotation = [0, 0, 0], paint = {}, shadow = true, opacity = 1}) => {
  const pm = paintedMesh(url, paint);
  const fit = useMemo(() => {
    if (!pm) return null;
    pm.geo.computeBoundingBox();
    const b = pm.geo.boundingBox!;
    const c = b.getCenter(new THREE.Vector3());
    return {k: height / (b.max.y - b.min.y), off: [-c.x, -b.min.y, -c.z] as V3};
  }, [pm, height]);
  if (!pm || !fit) return null;
  pm.mat.transparent = opacity < 0.999;
  pm.mat.opacity = opacity;
  return (
    <group position={position} rotation={rotation}>
      <group scale={fit.k}>
        <mesh geometry={pm.geo} material={pm.mat} position={fit.off} castShadow={shadow && opacity > 0.98} receiveShadow />
      </group>
    </group>
  );
};
```
#### `kit/film.tsx`
```tsx
// The 2D finish over everything (UI included): a static painted-canvas texture (brush dabs + a fine canvas weave +
// soft mottling, soft-light) and a subtle film grain: ONE grain tile baked once, drawn each frame at a seeded offset
// (overlay). Both are baked from seeded generators, so every frame is deterministic.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {brushCanvas, makeCanvas} from './paint';
import {rng} from './timing';

const TILE = 384;
let GRAIN: HTMLCanvasElement | null = null;
/** soft ~1.5 px clumps of mean-neutral noise, seamless */
const grainTile = () => {
  if (GRAIN) return GRAIN;
  const r = rng(9001);
  const S = TILE;
  const raw = new Float32Array(S * S).map(() => r() + r() + r() - 1.5);
  // soften with a 3x3 kernel (wrapping, so the tile repeats seamlessly), then scale to ~30 grey levels round 128
  const v = new Float32Array(S * S);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      let s = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) s += (dx === 0 ? 2 : 1) * (dy === 0 ? 2 : 1) * raw[((y + dy + S) % S) * S + ((x + dx + S) % S)];
      v[y * S + x] = s / 6; // the kernel's weights: sqrt(sum w^2) = 6, so v keeps the raw spread (sd 0.5)
    }
  const c = makeCanvas(S, S);
  const g = c.getContext('2d')!;
  const im = g.createImageData(S, S);
  for (let i = 0; i < S * S; i++) {
    const k = Math.max(0, Math.min(255, Math.round(128 + v[i] * 60)));
    im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = k;
    im.data[i * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  GRAIN = c;
  return c;
};

let CANVAS: HTMLCanvasElement | null = null;
/** the painted canvas: big brush dabs, a fine weave, soft blotches (half size, drawn enlarged) */
const canvasTexture = () => {
  if (CANVAS) return CANVAS;
  const W = 960;
  const H = 540;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgb(128,128,128)';
  g.fillRect(0, 0, W, H);
  const r = rng(5150);
  for (let i = 0; i < 180; i++) {
    const x = r() * W;
    const y = r() * H;
    const rad = 30 + r() * 110;
    const v = r() < 0.5 ? 255 : 0;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${v},${v},${v},${(0.035 + r() * 0.04).toFixed(3)})`);
    gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = gr;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.globalAlpha = 0.55;
  const b = brushCanvas();
  for (let y = 0; y < H; y += 256) for (let x = 0; x < W; x += 256) g.drawImage(b, x, y, 256, 256);
  g.globalAlpha = 1;
  // canvas weave: faint crossing threads
  for (let y = 0; y < H; y += 2) {
    g.fillStyle = `rgba(${y % 4 === 0 ? 255 : 0},${y % 4 === 0 ? 255 : 0},${y % 4 === 0 ? 255 : 0},0.025)`;
    g.fillRect(0, y, W, 1);
  }
  for (let x = 0; x < W; x += 2) {
    g.fillStyle = `rgba(${x % 4 === 0 ? 0 : 255},${x % 4 === 0 ? 0 : 255},${x % 4 === 0 ? 0 : 255},0.02)`;
    g.fillRect(x, 0, 1, H);
  }
  CANVAS = c;
  return c;
};

const layer = (blend: React.CSSProperties['mixBlendMode'], opacity: number): React.CSSProperties => ({
  position: 'absolute',
  left: 0,
  top: 0,
  width: '100%',
  height: '100%',
  mixBlendMode: blend,
  opacity,
  pointerEvents: 'none',
});

/** film grain: the baked tile at a new seeded offset every frame */
export const Grain: React.FC<{strength?: number}> = ({strength = 0.14}) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    const r = rng(frame * 7919 + 13);
    const p = g.createPattern(grainTile(), 'repeat')!;
    p.setTransform(new DOMMatrix().translateSelf(Math.floor(r() * TILE), Math.floor(r() * TILE)));
    g.fillStyle = p;
    g.fillRect(0, 0, 1920, 1080);
  }, [frame]);
  return <canvas ref={ref} width={1920} height={1080} style={layer('overlay', strength)} />;
};

/** the static painted-canvas texture */
export const PaintTexture: React.FC<{strength?: number}> = ({strength = 0.4}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    g.imageSmoothingQuality = 'high';
    g.drawImage(canvasTexture(), 0, 0, 1920, 1080);
  }, []);
  return <canvas ref={ref} width={1920} height={1080} style={layer('soft-light', strength)} />;
};

/** the finish: canvas texture, then grain, on top of everything */
export const Film: React.FC<{grain?: number; texture?: number}> = ({grain = 0.14, texture = 0.4}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <PaintTexture strength={texture} />
    <Grain strength={grain} />
  </AbsoluteFill>
);
```
#### `kit/clouds.tsx`
```tsx
// Painted puffy clouds: each variant is baked once on a canvas (overlapping puffs lit from the upper left: cream light,
// peach mid, lavender shade, a flat violet underside, brush dabs), then drawn as camera-facing sprites. The cloud sea,
// the layer the camera dives through, and wisps round the islands all use these.
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {brushCanvas, makeCanvas} from './paint';
import {rng} from './timing';
import {poseBasis, type Pose, type V3} from './Stage';

const W = 1024;
const H = 576;
/** One painted cumulus: the silhouette is a union of puffs (flat base, a dome, small bumps along the top), then it is
 *  shaded as ONE form (top-lit gradient, soft billow shadows, a warm rim on the sunny upper left, brush dabs), so the
 *  puffs never read as separate balls. */
const paintCloud = (seed: number) => {
  const r = rng(seed * 977 + 3);
  const S = W / 640;
  let base = H * 0.74;
  const puffs: [number, number, number][] = [];
  const x0 = W * 0.1;
  const x1 = W * 0.9;
  for (let i = 0; i < 11; i++) {
    const rad = (34 + r() * 26) * S;
    puffs.push([x0 + (x1 - x0) * (i / 10) + (r() - 0.5) * 20 * S, base - rad * 0.55, rad]);
  }
  const dome: [number, number, number][] = [];
  for (let i = 0; i < 8; i++) {
    const u = 0.12 + 0.76 * (i / 7) + (r() - 0.5) * 0.06;
    const k = Math.sin(Math.PI * u);
    const rad = (44 + 58 * k + r() * 18) * S;
    dome.push([W * u, base - (24 + 80 * k) * S - rad * 0.5, rad]);
  }
  const bumps: [number, number, number][] = [];
  for (const [x, y, rad] of dome)
    for (let j = 0; j < 2; j++) {
      const a = -Math.PI * (0.25 + 0.5 * r());
      bumps.push([x + Math.cos(a) * rad * 0.82, y + Math.sin(a) * rad * 0.82, rad * (0.3 + r() * 0.18)]);
    }
  const all = [...puffs, ...dome, ...bumps];
  // fit the whole form inside the canvas (no puff may touch an edge, or the sprite shows a straight cut)
  let fit = 1;
  {
    const m = 10 * S;
    const left = Math.min(...all.map(([x, , rad]) => x - rad));
    const right = Math.max(...all.map(([x, , rad]) => x + rad));
    const top = Math.min(...all.map(([, y, rad]) => y - rad));
    const bottom = base + 28 * S;
    const k = Math.min(1, (W - 2 * m) / (right - left), (H - 2 * m) / (bottom - top));
    const tx = (W - k * (left + right)) / 2;
    const ty = H - m - k * bottom;
    for (const p of all) {
      p[0] = p[0] * k + tx;
      p[1] = p[1] * k + ty;
      p[2] *= k;
    }
    base = base * k + ty;
    fit = k;
  }
  // the silhouette
  const mask = makeCanvas(W, H);
  const mg = mask.getContext('2d')!;
  mg.fillStyle = '#fff';
  for (const [x, y, rad] of all) {
    mg.beginPath();
    mg.arc(x, y, rad, 0, Math.PI * 2);
    mg.fill();
  }
  // flat, soft base
  mg.globalCompositeOperation = 'destination-out';
  const cut = mg.createLinearGradient(0, base - 6 * S * fit, 0, base + 26 * S * fit);
  cut.addColorStop(0, 'rgba(0,0,0,0)');
  cut.addColorStop(1, 'rgba(0,0,0,1)');
  mg.fillStyle = cut;
  mg.fillRect(0, base - 6 * S * fit, W, H);
  const c = makeCanvas(W, H);
  const g = c.getContext('2d')!;
  g.filter = `blur(${(1.2 * S).toFixed(1)}px)`;
  g.drawImage(mask, 0, 0);
  g.filter = 'none';
  // one top-lit form
  g.globalCompositeOperation = 'source-in';
  const top = base - 230 * S * fit;
  const fill = g.createLinearGradient(0, top, 0, base);
  fill.addColorStop(0, '#FFF4E4');
  fill.addColorStop(0.38, '#FAD8BA');
  fill.addColorStop(0.68, '#E1A9B2');
  fill.addColorStop(1, '#8F7CC2');
  g.fillStyle = fill;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-atop';
  // shading: the whole form gets a soft shadow along its lower-right edge (the silhouette minus itself shifted toward
  // the sun), and each big dome puff a faint crescent on its lower-right side, so it reads as a few big rounded
  // billows instead of flat blotches or busy outlines
  const shade = makeCanvas(W, H);
  const sg = shade.getContext('2d')!;
  sg.drawImage(mask, 0, 0);
  sg.globalCompositeOperation = 'destination-out';
  sg.drawImage(mask, -26 * S * fit, -34 * S * fit);
  sg.globalCompositeOperation = 'source-in';
  sg.fillStyle = '#7A5FAA';
  sg.fillRect(0, 0, W, H);
  g.filter = `blur(${(14 * S * fit).toFixed(1)}px)`;
  g.globalAlpha = 0.34;
  g.drawImage(shade, 0, 0);
  const cres = makeCanvas(W, H);
  const cg = cres.getContext('2d')!;
  cg.fillStyle = '#7A5FAA';
  for (const [x, y, rad] of dome) {
    cg.save();
    cg.beginPath();
    cg.arc(x, y, rad, 0, Math.PI * 2);
    cg.clip();
    cg.beginPath();
    cg.arc(x, y, rad, 0, Math.PI * 2);
    cg.arc(x - rad * 0.1, y - rad * 0.15, rad * 0.97, 0, Math.PI * 2);
    cg.fill('evenodd');
    cg.restore();
  }
  g.filter = `blur(${(7 * S * fit).toFixed(1)}px)`;
  g.globalAlpha = 0.2;
  g.drawImage(cres, 0, 0);
  g.globalAlpha = 1;
  g.filter = 'none';
  for (const [x, y, rad] of [...dome, ...bumps]) {
    const hi = g.createRadialGradient(x - rad * 0.35, y - rad * 0.4, 0, x - rad * 0.35, y - rad * 0.4, rad * 0.75);
    hi.addColorStop(0, 'rgba(255,251,240,0.26)');
    hi.addColorStop(1, 'rgba(255,251,240,0)');
    g.fillStyle = hi;
    g.fillRect(x - rad * 1.2, y - rad * 1.2, rad * 2.4, rad * 2.4);
  }
  // a warm rim on the upper-left edges (the silhouette minus itself shifted toward the sun)
  const rim = makeCanvas(W, H);
  const rg = rim.getContext('2d')!;
  rg.drawImage(mask, 0, 0);
  rg.globalCompositeOperation = 'destination-out';
  rg.drawImage(mask, -5 * S, -6 * S);
  rg.globalCompositeOperation = 'source-in';
  rg.fillStyle = 'rgba(255,236,200,0.85)';
  rg.fillRect(0, 0, W, H);
  g.filter = `blur(${(2 * S).toFixed(1)}px)`;
  g.drawImage(rim, 0, 0);
  g.filter = 'none';
  // brush dabs, masked to the cloud
  const dabs = makeCanvas(W, H);
  const dg = dabs.getContext('2d')!;
  dg.drawImage(brushCanvas(), -((r() * 200) | 0), -((r() * 120) | 0), W * 0.7, W * 0.7);
  dg.drawImage(brushCanvas(), W * 0.45, -((r() * 100) | 0), W * 0.7, W * 0.7);
  dg.globalCompositeOperation = 'destination-in';
  dg.drawImage(c, 0, 0);
  g.globalCompositeOperation = 'soft-light';
  g.globalAlpha = 0.7;
  g.drawImage(dabs, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
const TEX: THREE.CanvasTexture[] = [];
export const cloudTexture = (v: number) => {
  const i = ((v % 5) + 5) % 5;
  return (TEX[i] ??= paintCloud(i + 1));
};

export type CloudSpec = {pos: V3; w: number; v: number; tint?: string; opacity?: number};
/** sprite height / width of every cloud */
export const CLOUD_ASPECT = H / W;

/** one painted cloud sprite (`w` = width in units; aspect fixed). Glows, flames and beams draw after the clouds
 *  (renderOrder 2-5), so a cloud that passes in front of lit magic needs `order` 6 to cover it. */
export const Cloud: React.FC<CloudSpec & {offset?: V3; order?: number}> = ({pos, w, v, tint = '#ffffff', opacity = 1, offset = [0, 0, 0], order = 1}) => {
  const mat = useMemo(() => new THREE.SpriteMaterial({map: cloudTexture(v), transparent: true, depthWrite: false, fog: false}), [v]);
  useEffect(() => () => mat.dispose(), [mat]);
  mat.color.set(tint);
  mat.opacity = opacity;
  if (opacity <= 0.002) return null;
  return <sprite material={mat} position={[pos[0] + offset[0], pos[1] + offset[1], pos[2] + offset[2]]} scale={[w, (w * H) / W, 1]} renderOrder={order} />;
};

/** lit magic for `cloudOrders`: a centre and a radius (units) that covers its glow */
export type Spot = {c: V3; r: number};
/** renderOrder for each cloud in `list` (same order). Glows, flames and beams draw after the clouds (renderOrder 2-5), so
 *  a cloud gets 6 (drawn after them) when lit magic behind it overlaps its rectangle on screen, or when a cloud behind
 *  it that draws late overlaps it (so clouds keep their depth order); else 1. An order only flips while something
 *  crosses a rectangle's edge, where the sprite is clear, so it never pops. */
export const cloudOrders = (list: {pos: V3; w: number; opacity?: number}[], pose: Pose, spots: Spot[]) => {
  const {pos: cam, r, u, f} = poseBasis(pose);
  const view = (q: V3) => {
    const d = new THREE.Vector3(q[0] - cam.x, q[1] - cam.y, q[2] - cam.z);
    const z = d.dot(f);
    return {x: d.dot(r) / z, y: d.dot(u) / z, z};
  };
  const lit = spots.map((s) => {
    const v = view(s.c);
    return {...v, r: s.r / v.z};
  });
  const cl = list.map((c) => {
    const v = view(c.pos);
    return {...v, hw: c.w / 2 / v.z, hh: (c.w * CLOUD_ASPECT) / 2 / v.z, on: (c.opacity ?? 1) > 0.002 && v.z > 1};
  });
  const order = list.map(() => 1);
  const late: number[] = [];
  const byDepth = cl.map((_, i) => i).filter((i) => cl[i].on).sort((a, b) => cl[b].z - cl[a].z); // far to near
  for (const i of byDepth) {
    const c = cl[i];
    const overSpot = lit.some((s) => s.z > c.z && Math.abs(s.x - c.x) < c.hw + s.r && Math.abs(s.y - c.y) < c.hh + s.r);
    const overLate = late.some((j) => Math.abs(cl[j].x - c.x) < c.hw + cl[j].hw && Math.abs(cl[j].y - c.y) < c.hh + cl[j].hh);
    if (overSpot || overLate) {
      order[i] = 6;
      late.push(i);
    }
  }
  return order;
};

/** a seeded ring of clouds (the sea below the islands, or a ring of wisps) */
export const cloudRing = (seed: number, n: number, r0: number, r1: number, y0: number, y1: number, w0: number, w1: number, tint?: string): CloudSpec[] => {
  const r = rng(seed);
  return Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2 + r() * 0.5;
    const rad = r0 + (r1 - r0) * r();
    return {pos: [Math.cos(a) * rad, y0 + (y1 - y0) * r(), Math.sin(a) * rad] as V3, w: w0 + (w1 - w0) * r(), v: Math.floor(r() * 5), tint};
  });
};
```
#### `kit/land.tsx`
```tsx
// The land, all code-built with painted vertex colours: floating islands (grass top with an overhanging lip, a stone
// cliff, a rocky underside that tapers to a tip), lollipop / teardrop trees, chunky rocks, far mountains and a
// waterfall that pours off an island's edge. Every builder is seeded: same seed, same shape, on every frame.
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries, mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {paintMat} from './paint';
import {C} from './theme';
import {hash01} from './timing';
import type {V3} from './Stage';

// ---- noise ---------------------------------------------------------------------------------------------------------
const fade = (t: number) => t * t * (3 - 2 * t);
/** 3D value noise, -1..1 */
export const vnoise3 = (x: number, y: number, z: number, seed = 0) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const h = (a: number, b: number, c: number) => hash01(a * 157.31 + b * 113.97 + c * 271.53 + seed * 19.19) * 2 - 1;
  const fx = fade(x - xi);
  const fy = fade(y - yi);
  const fz = fade(z - zi);
  const l = (a: number, b: number, k: number) => a + (b - a) * k;
  const x00 = l(h(xi, yi, zi), h(xi + 1, yi, zi), fx);
  const x10 = l(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), fx);
  const x01 = l(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), fx);
  const x11 = l(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), fx);
  return l(l(x00, x10, fy), l(x01, x11, fy), fz);
};
const col = (hex: string) => new THREE.Color(hex);
const lerpC = (a: THREE.Color, b: THREE.Color, k: number) => a.clone().lerp(b, Math.min(1, Math.max(0, k)));

// ---- floating island -----------------------------------------------------------------------------------------------
export type IslandSpec = {seed: number; radius: number; depth: number};
/** the island outline (radius factor round the angle a), periodic */
const outline = (s: IslandSpec, a: number) => {
  let o = 1;
  for (let k = 2; k <= 6; k++) o += (0.11 / k) * 1.6 * Math.sin(k * a + hash01(s.seed * 7 + k) * 6.283);
  return o;
};
/** the height of the grass top at a local point (gentle swells) */
export const islandTop = (s: IslandSpec, x: number, z: number) => 0.32 * vnoise3(x * 0.07, 0.5, z * 0.07, s.seed) + 0.12 * vnoise3(x * 0.2, 1.5, z * 0.2, s.seed + 3);
/** the distance from the centre to the grass edge at angle a (local, radians from +x toward +z) */
export const islandEdge = (s: IslandSpec, a: number) => s.radius * outline(s, a) * 0.985;
/** a painted top texture covers x, z in +-radius * TOP_SPAN round the island centre */
export const TOP_SPAN = 1.3;

const islandGeo = (s: IslandSpec) => {
  const A = 160;
  const R = s.radius;
  // the profile: [radius factor, y] from the centre of the top, over the lip, down the cliff, under to the tip
  const prof: [number, number, string][] = [];
  for (const f of [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.72, 0.8, 0.87, 0.92, 0.96, 0.985]) prof.push([f, 0, 'top']);
  prof.push([1.005, -0.12, 'lip'], [1.03, -0.45, 'lip'], [1.035, -0.85, 'lipU'], [1.0, -1.15, 'lipU']);
  prof.push([0.975, -1.35, 'cliff'], [0.965, -2.2, 'cliff'], [0.95, -3.1, 'cliff'], [0.93, -3.9, 'cliff']);
  const U = 24;
  for (let j = 1; j <= U; j++) {
    const u = j / U;
    prof.push([0.9 * Math.pow(1 - u, 0.8) + 0.004, -3.9 - s.depth * Math.pow(u, 1.1), 'under']);
  }
  const rows = prof.length;
  const nTop = prof.filter((q) => q[2] === 'top').length;
  const pos = new Float32Array(rows * A * 3);
  const cols = new Float32Array(rows * A * 3);
  const uvs = new Float32Array(rows * A * 2);
  const span = R * TOP_SPAN;
  const c = {
    grass: col(C.grass),
    light: col(C.grassLight),
    deep: col(C.grassDeep),
    shadow: col(C.leafShadow),
    stone: col(C.stone),
    stoneShade: col(C.stoneShade),
    rock: col('#C2977F'),
    rockDeep: col(C.rockDeep),
    crevice: col('#3A2C52'),
  };
  for (let j = 0; j < rows; j++) {
    const [f, y0, kind] = prof[j];
    for (let i = 0; i < A; i++) {
      const a = (i / A) * Math.PI * 2;
      const o = outline(s, a);
      let r = R * f * o;
      let x = Math.cos(a) * r;
      let z = Math.sin(a) * r;
      let y = y0;
      let ridge = 0.5;
      const deep = kind === 'under' ? (-3.9 - y0) / s.depth : 0; // 0 at the foot of the cliff .. 1 at the tip
      if (kind === 'top') y += islandTop(s, x, z);
      else if (kind === 'lip' || kind === 'lipU') y += islandTop(s, x, z) * 0.6;
      if (kind === 'cliff' || kind === 'under') {
        // rock columns: sharp ridges round the angle that wobble with height; lumps; a few lobes hang lower
        const ph = a * 13 + vnoise3(Math.cos(a) * 2.5, y * 0.1, Math.sin(a) * 2.5, s.seed + 13) * 2.4;
        ridge = 1 - Math.abs(Math.sin(ph));
        const lob = 1 + 0.25 * Math.sin(3 * a + s.seed) * deep;
        const n = vnoise3(x * 0.16, y * 0.22, z * 0.16, s.seed + 11) * 0.55 + vnoise3(x * 0.45, y * 0.5, z * 0.45, s.seed + 5) * 0.25;
        r *= lob * (1 + n * (kind === 'under' ? 0.2 : 0.05) + (ridge - 0.5) * (kind === 'under' ? 0.09 : 0.035));
        x = Math.cos(a) * r;
        z = Math.sin(a) * r;
        if (kind === 'under') y += vnoise3(x * 0.2, 0.3, z * 0.2, s.seed + 9) * s.depth * 0.07;
      }
      const k = (j * A + i) * 3;
      pos[k] = x;
      pos[k + 1] = y;
      pos[k + 2] = z;
      // a top-down map for a painted top texture (x, z in -span..span -> 0..1; canvas rows run along +z)
      uvs[(j * A + i) * 2] = x / (2 * span) + 0.5;
      uvs[(j * A + i) * 2 + 1] = 0.5 - z / (2 * span);
      // painted colour
      const n1 = vnoise3(x * 0.11, y * 0.11, z * 0.11, s.seed + 21);
      const n2 = vnoise3(x * 0.37, y * 0.37, z * 0.37, s.seed + 23);
      let cc: THREE.Color;
      if (kind === 'top') {
        cc = lerpC(c.grass, c.light, 0.25 + 0.55 * Math.pow(f, 3) + 0.3 * n1);
        cc = lerpC(cc, c.deep, Math.max(0, -n2) * 0.45);
      } else if (kind === 'lip') cc = lerpC(c.light, c.grass, 0.4 + 0.3 * n1);
      else if (kind === 'lipU') cc = lerpC(c.deep, c.shadow, 0.6);
      else if (kind === 'cliff') {
        const band = 0.5 + 0.5 * Math.sin(y * 2.3 + n1 * 2);
        cc = lerpC(c.stone, c.stoneShade, 0.12 + 0.3 * band + 0.2 * n2 + (y0 < -3 ? 0.12 : 0));
        cc = lerpC(cc, c.crevice, (1 - ridge) * 0.25);
      } else {
        // warm rock under the cliff, deepening to violet at the tip; strata bands; light ridges, dark crevices
        const band = 0.5 + 0.5 * Math.sin(y * 0.9 + n1 * 2.5);
        cc = lerpC(lerpC(c.rock, c.stoneShade, 0.2 + 0.3 * band), c.rockDeep, Math.pow(deep, 0.75) * 0.9 + 0.12 * n2);
        cc = lerpC(cc, c.crevice, Math.pow(1 - ridge, 2) * 0.55);
        cc = lerpC(cc, c.stone, Math.pow(ridge, 3) * 0.22 * (1 - deep));
      }
      cols[k] = cc.r;
      cols[k + 1] = cc.g;
      cols[k + 2] = cc.b;
    }
  }
  const idx: number[] = [];
  for (let j = 0; j < rows - 1; j++)
    for (let i = 0; i < A; i++) {
      const a = j * A + i;
      const b = j * A + ((i + 1) % A);
      const c2 = (j + 1) * A + i;
      const d = (j + 1) * A + ((i + 1) % A);
      idx.push(a, b, c2, b, d, c2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  g.setIndex(idx);
  // group 0 = the grass top (can take a painted top texture), group 1 = lip, cliff and underside
  const topIdx = (nTop - 1) * A * 6;
  g.addGroup(0, topIdx, 0);
  g.addGroup(topIdx, idx.length - topIdx, 1);
  g.computeVertexNormals();
  return g;
};
const GEO = new Map<string, THREE.BufferGeometry>();
const cached = (key: string, make: () => THREE.BufferGeometry) => {
  let g = GEO.get(key);
  if (!g) {
    g = make();
    GEO.set(key, g);
  }
  return g;
};
const useMat = (make: () => THREE.Material, deps: unknown[] = []) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const m = useMemo(make, deps);
  useEffect(() => () => m.dispose(), [m]);
  return m;
};

/** a floating island; `top` = an optional painted texture for the grass (see TOP_SPAN for its mapping) */
export const Island: React.FC<{spec: IslandSpec; position?: V3; rotationY?: number; top?: THREE.Texture; children?: React.ReactNode}> = ({spec, position = [0, 0, 0], rotationY = 0, top, children}) => {
  const geo = cached(`island:${spec.seed}:${spec.radius}:${spec.depth}`, () => islandGeo(spec));
  const mat = useMat(() => paintMat({vertexColors: true, brush: 0.16, brushScale: 0.22, rim: 0.4}));
  const topMat = useMat(() => paintMat({map: top ?? null, brush: 0.14, brushScale: 0.22, rim: 0.4}), [top]);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={geo} material={top ? [topMat, mat] : mat} castShadow receiveShadow />
      {children}
    </group>
  );
};

// ---- grass tufts and flowers (instanced; lit like the ground so they melt into it) --------------------------------
const tuftGeo = () => {
  const r = hash01;
  const pos: number[] = [];
  const cs: number[] = [];
  const base = col('#3E7D3A');
  const tip = col('#C9DE7A');
  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2 + r(b * 3.1) * 0.8;
    const lean = 0.1 + r(b * 7.7) * 0.14;
    const h = 0.3 + r(b * 5.3) * 0.24;
    const w = 0.05;
    const ox = Math.cos(a) * 0.08;
    const oz = Math.sin(a) * 0.08;
    const px = -Math.sin(a) * w;
    const pz = Math.cos(a) * w;
    const tx = ox + Math.cos(a) * lean;
    const tz = oz + Math.sin(a) * lean;
    pos.push(ox - px, 0, oz - pz, ox + px, 0, oz + pz, tx, h, tz);
    for (const c of [base, base, tip]) cs.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cs), 3));
  // every blade faces up: it takes the ground's light instead of showing dark backs
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return g;
};
const flowerGeo = () => {
  const g0 = new THREE.IcosahedronGeometry(1, 1);
  g0.scale(1, 0.45, 1);
  return g0;
};
export type Scatter = {pos: V3; s: number; ry: number; color?: string};
/** instanced grass tufts (`kind` tuft) or flower heads (`kind` flower, coloured per item) */
export const Scattered: React.FC<{kind: 'tuft' | 'flower'; items: Scatter[]}> = ({kind, items}) => {
  const geo = cached(kind, kind === 'tuft' ? tuftGeo : flowerGeo);
  const mat = useMat(() =>
    kind === 'tuft' ? paintMat({vertexColors: true, side: THREE.DoubleSide, brush: 0.08, brushScale: 1.5, rim: 0.25}) : paintMat({color: '#ffffff', brush: 0.05, rim: 0.6}),
  );
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(geo, mat, items.length);
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(...it.pos);
      o.rotation.set(0, it.ry, 0);
      o.scale.setScalar(it.s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      if (kind === 'flower') m.setColorAt(i, c.set(it.color ?? '#ffffff'));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    return m;
  }, [geo, mat, items, kind]);
  useEffect(() => () => mesh.dispose(), [mesh]);
  return <primitive object={mesh} />;
};

// ---- trees ---------------------------------------------------------------------------------------------------------
export type TreeKind = 'round' | 'tall';
const LEAVES: [string, string, string][] = [
  [C.leafShadow, C.grass, C.grassLight],
  ['#2A4E3A', '#4F8A43', '#9CC45E'],
  ['#5A4A2E', '#C08A3A', '#F2C76A'],
];
const treeGeo = (seed: number, kind: TreeKind, palette = 0) => {
  const parts: THREE.BufferGeometry[] = [];
  const blobs: [number, number, number, number][] =
    kind === 'round'
      ? [
          [0, 3.4, 0, 1.75],
          [0.9, 3.0, 0.4, 1.2],
          [-0.8, 3.1, -0.3, 1.25],
          [0.1, 4.4, -0.2, 1.15],
        ]
      : [
          [0, 3.0, 0, 1.25],
          [0, 4.1, 0, 1.05],
          [0, 5.0, 0, 0.75],
        ];
  const sun = new THREE.Vector3(-0.8, 0.38, 0.32).normalize();
  const [cShadow, cMid, cLight] = LEAVES[palette].map(col);
  blobs.forEach(([bx, by, bz, br], bi) => {
    const g = new THREE.IcosahedronGeometry(br, 3);
    const p = g.attributes.position;
    const cs = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
      const n = v.clone().normalize();
      // lumpy leaf clumps
      const d = 1 + 0.16 * vnoise3(n.x * 2.2, n.y * 2.2, n.z * 2.2, seed + bi) + 0.07 * vnoise3(n.x * 5, n.y * 5, n.z * 5, seed + bi + 7);
      v.multiplyScalar(d);
      if (kind === 'tall') v.y *= 1.25 + (n.y > 0 ? 0.25 * n.y : 0);
      p.setXYZ(i, v.x + bx, v.y + by, v.z + bz);
      // baked: darker underneath and inside, warm light on the sun side
      const up = 0.5 + 0.5 * n.y;
      const lit = Math.max(0, n.dot(sun));
      let cc = lerpC(cShadow, cMid, 0.25 + 0.75 * up);
      cc = lerpC(cc, cLight, lit * 0.55 + Math.max(0, n.y) * 0.2);
      cs.set([cc.r, cc.g, cc.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(cs, 3));
    g.deleteAttribute('uv');
    g.deleteAttribute('normal');
    // weld the sphere's duplicate corners so the normals come out smooth
    const w = mergeVertices(g);
    g.dispose();
    w.computeVertexNormals();
    parts.push(w);
  });
  const leaves = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  // a short, slightly bent trunk
  const trunk = new THREE.CylinderGeometry(0.22, 0.42, kind === 'round' ? 3.2 : 3.0, 9, 4);
  const tp = trunk.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const y = tp.getY(i);
    tp.setX(i, tp.getX(i) + 0.12 * Math.sin(y * 1.3 + seed));
    tp.setY(i, y + 1.5);
  }
  trunk.computeVertexNormals();
  return {leaves, trunk};
};
const TREES = new Map<string, {leaves: THREE.BufferGeometry; trunk: THREE.BufferGeometry}>();

/** a painted tree; `palette` 0 green, 1 deep green, 2 golden autumn */
export const Tree: React.FC<{seed: number; kind?: TreeKind; position: V3; scale?: number; rotationY?: number; palette?: number}> = ({seed, kind = 'round', position, scale = 1, rotationY = 0, palette = 0}) => {
  const key = `${seed % 4}:${kind}:${palette}`;
  let t = TREES.get(key);
  if (!t) {
    t = treeGeo(seed % 4, kind, palette);
    TREES.set(key, t);
  }
  const leaf = useMat(() => paintMat({vertexColors: true, brush: 0.2, brushScale: 0.6, rim: 0.7}));
  const bark = useMat(() => paintMat({color: C.bark, brush: 0.18, brushScale: 1.2, rim: 0.3}));
  return (
    <group position={position} rotation={[0, rotationY + seed, 0]} scale={scale}>
      <mesh geometry={t.leaves} material={leaf} castShadow receiveShadow />
      <mesh geometry={t.trunk} material={bark} castShadow receiveShadow />
    </group>
  );
};

// ---- rocks ---------------------------------------------------------------------------------------------------------
const rockGeo = (seed: number) => {
  const g0 = new THREE.IcosahedronGeometry(1, 2);
  g0.deleteAttribute('uv');
  g0.deleteAttribute('normal');
  const g = mergeVertices(g0);
  g0.dispose();
  const p = g.attributes.position;
  const cs = new Float32Array(p.count * 3);
  const a = col(C.stone);
  const b = col(C.stoneShade);
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
    v.multiplyScalar(1 + 0.25 * vnoise3(v.x * 1.7, v.y * 1.7, v.z * 1.7, seed));
    v.y = v.y > 0 ? v.y * 0.75 : v.y * 0.4;
    p.setXYZ(i, v.x, v.y, v.z);
    const cc = lerpC(b, a, 0.35 + 0.5 * (v.y + 0.4));
    cs.set([cc.r, cc.g, cc.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(cs, 3));
  g.computeVertexNormals();
  return g;
};
export const Rock: React.FC<{seed: number; position: V3; scale?: number | V3; rotationY?: number}> = ({seed, position, scale = 1, rotationY = 0}) => {
  const geo = cached(`rock:${seed % 5}`, () => rockGeo(seed % 5));
  const mat = useMat(() => paintMat({vertexColors: true, brush: 0.2, brushScale: 0.8, rim: 0.45}));
  return <mesh geometry={geo} material={mat} position={position} scale={scale} rotation={[0, rotationY + seed, 0]} castShadow receiveShadow />;
};

// ---- far mountains (they rise out of the cloud sea; the haze paints them mauve) -----------------------------------
export const Mountains: React.FC<{seed?: number; count?: number; radius?: [number, number]}> = ({seed = 3, count = 11, radius = [560, 860]}) => {
  const geo = cached(`mountains:${seed}:${count}`, () => {
    const parts: THREE.BufferGeometry[] = [];
    const snow = col('#F6E7EA');
    const rock = col('#8A78A8');
    const deep = col('#544A7E');
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + hash01(seed + i) * 0.4;
      const R = radius[0] + (radius[1] - radius[0]) * hash01(seed + i * 3.1);
      // a main peak and two shoulders
      for (let q = 0; q < 3; q++) {
        const h = (130 + 160 * hash01(seed + i * 5.7)) * (q === 0 ? 1 : 0.55 + 0.2 * hash01(seed + i + q));
        const w = h * (0.75 + 0.35 * hash01(seed + i * 2.3 + q));
        const off = q === 0 ? 0 : (q === 1 ? -1 : 1) * w * (0.55 + 0.2 * hash01(seed + i * 9 + q));
        const g = new THREE.ConeGeometry(w, h, 16, 10);
        g.deleteAttribute('uv');
        const p = g.attributes.position;
        const cs = new Float32Array(p.count * 3);
        const cx = Math.cos(a) * R - Math.sin(a) * off;
        const cz = Math.sin(a) * R + Math.cos(a) * off;
        for (let k = 0; k < p.count; k++) {
          const v = new THREE.Vector3(p.getX(k), p.getY(k), p.getZ(k));
          const up = (v.y + h / 2) / h;
          const n = vnoise3(v.x * 0.03 + i, v.y * 0.03, v.z * 0.03, seed + i + q) + 0.5 * vnoise3(v.x * 0.09, v.y * 0.09, v.z * 0.09, seed + 7);
          const sc = 1 + 0.35 * n * (0.3 + 0.7 * (1 - up));
          v.x *= sc;
          v.z *= sc;
          v.y += n * h * 0.06 * up;
          p.setXYZ(k, v.x + cx, v.y + h / 2 - 110, v.z + cz);
          const cc = up > 0.74 + 0.1 * n ? snow : lerpC(deep, rock, up * 1.2);
          cs.set([cc.r, cc.g, cc.b], k * 3);
        }
        g.setAttribute('color', new THREE.BufferAttribute(cs, 3));
        parts.push(g.toNonIndexed());
        g.dispose();
      }
    }
    const m = mergeGeometries(parts);
    m.computeVertexNormals();
    return m;
  });
  const mat = useMat(() => paintMat({vertexColors: true, brush: 0.12, brushScale: 0.03, rim: 0.35, haze: 0.62}));
  return <mesh geometry={geo} material={mat} />;
};

// ---- waterfall -----------------------------------------------------------------------------------------------------
const WATER_FRAG = /* glsl */ `
uniform float t; uniform vec3 water; uniform vec3 foam; uniform float k;
varying vec2 vUv;
float h11(float x){ return fract(sin(x * 91.7) * 43758.5453); }
float n11(float x){ float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h11(i), h11(i + 1.0), f); }
void main(){
  float x = vUv.x; float y = vUv.y;
  // streaks: columns of different speed and brightness, scrolling down (t in whole loops)
  float colm = n11(x * 18.0) * 0.6 + n11(x * 47.0) * 0.4;
  float s1 = fract(y * 3.0 - t * (1.0 + floor(colm * 3.0)) + colm * 7.0);
  float streak = smoothstep(0.55, 0.95, s1) * (0.4 + 0.6 * colm);
  vec3 c = mix(water, foam, clamp(streak * 0.9 + smoothstep(0.08, 0.0, y) * 0.9, 0.0, 1.0));
  float edge = smoothstep(0.0, 0.18, x) * smoothstep(1.0, 0.82, x);
  float a = edge * (1.0 - smoothstep(0.55, 1.0, y)) * (0.78 + 0.22 * streak) * k;
  if (a < 0.12) discard;
  gl_FragColor = vec4(c * 1.25, a);
}`;
const WATER_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
/** a sheet of water from `lip` falling outward along `out` (horizontal unit vector); `loops` = whole scroll loops so far */
export const Waterfall: React.FC<{lip: V3; out: [number, number]; width?: number; drop?: number; loops: number; k?: number}> = ({lip, out, width = 3.4, drop = 60, loops, k = 1}) => {
  const geo = useMemo(() => {
    const W = 6;
    const H = 48;
    const pos = new Float32Array((W + 1) * (H + 1) * 3);
    const uv = new Float32Array((W + 1) * (H + 1) * 2);
    const side = [-out[1], out[0]];
    for (let j = 0; j <= H; j++) {
      const v = j / H;
      const fwd = 2.2 * Math.sqrt(v) + v * 1.5;
      const down = drop * Math.pow(v, 1.5);
      const w = width * (1 + 0.6 * v);
      for (let i = 0; i <= W; i++) {
        const u = i / W - 0.5;
        const q = (j * (W + 1) + i) * 3;
        // the sheet bows a little outward in the middle
        const bow = 0.35 * (1 - 4 * u * u) * Math.min(1, v * 4);
        pos[q] = lip[0] + out[0] * (fwd + bow) + side[0] * u * w;
        pos[q + 1] = lip[1] - down;
        pos[q + 2] = lip[2] + out[1] * (fwd + bow) + side[1] * u * w;
        uv.set([i / W, v], (j * (W + 1) + i) * 2);
      }
    }
    const idx: number[] = [];
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const a = j * (W + 1) + i;
        idx.push(a, a + W + 1, a + 1, a + 1, a + W + 1, a + W + 2);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }, [lip, out, width, drop]);
  useEffect(() => () => geo.dispose(), [geo]);
  const mat = useMat(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {t: {value: 0}, water: {value: col(C.water)}, foam: {value: col(C.foam)}, k: {value: 1}},
        vertexShader: WATER_VERT,
        fragmentShader: WATER_FRAG,
        transparent: true,
        depthWrite: true,
        side: THREE.DoubleSide,
      }),
  ) as THREE.ShaderMaterial;
  mat.uniforms.t.value = loops;
  mat.uniforms.k.value = k;
  return <mesh geometry={geo} material={mat} renderOrder={0} />;
};
```
#### `kit/magic.tsx`
```tsx
// Light and magic: faceted glowing crystals, a procedural flame (smooth at 50 fps, driven by time only), a rune circle
// that draws itself stroke by stroke, a cone of light, soft glow sprites, and slow embers stretched along their motion.
// Light = gradients and beams with fixed sizes; nothing sparkles, nothing storms.
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {canvasTexture, makeCanvas, paintMat} from './paint';
import {C} from './theme';
import {hash01, rng} from './timing';
import type {V3} from './Stage';

const useMat = <T extends THREE.Material>(make: () => T) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const m = useMemo(make, []);
  useEffect(() => () => m.dispose(), [m]);
  return m;
};
const lin = (hex: string) => new THREE.Color(hex);

// ---- glow sprite (a fixed-size radial gradient; animate its opacity, never its blur) --------------------------------
let GLOW: THREE.CanvasTexture | null = null;
const glowTex = () => {
  if (GLOW) return GLOW;
  const c = makeCanvas(256, 256);
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.2, 'rgba(255,255,255,0.45)');
  gr.addColorStop(0.55, 'rgba(255,255,255,0.1)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  GLOW = new THREE.CanvasTexture(c);
  return GLOW;
};
export const Glow: React.FC<{position: V3; size: number; color: string; k: number}> = ({position, size, color, k}) => {
  const mat = useMat(() => new THREE.SpriteMaterial({map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}));
  mat.color.set(color);
  mat.opacity = Math.min(1, k);
  if (k <= 0.002) return null;
  return <sprite material={mat} position={position} scale={[size, size, 1]} renderOrder={3} />;
};

// ---- crystals ------------------------------------------------------------------------------------------------------
/** a cluster of hexagonal crystals with pointed tips; facets baked as vertex colours (deep teal base -> bright tip) */
const crystalGeo = (seed: number) => {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const light = new THREE.Vector3(-0.5, 0.8, 0.4).normalize();
  const base = lin('#0E4D6B');
  const tip = lin(C.crystal);
  for (let i = 0; i < 5; i++) {
    const h = i === 0 ? 2.6 : 1.1 + r() * 1.2;
    const rad = i === 0 ? 0.42 : 0.2 + r() * 0.16;
    const body = new THREE.CylinderGeometry(rad * 0.92, rad, h, 6, 1);
    body.translate(0, h / 2, 0);
    const cap = new THREE.ConeGeometry(rad * 0.92, rad * 1.8, 6, 1);
    cap.translate(0, h + rad * 0.9, 0);
    const g = mergeGeometries([body.toNonIndexed(), cap.toNonIndexed()].map((x) => {
      x.deleteAttribute('uv');
      return x;
    }));
    body.dispose();
    cap.dispose();
    const tilt = i === 0 ? 0 : 0.35 + r() * 0.35;
    const a = r() * Math.PI * 2;
    g.rotateZ(tilt);
    g.rotateY(a);
    g.translate(i === 0 ? 0 : Math.cos(a) * 0.45, 0, i === 0 ? 0 : Math.sin(a) * 0.45);
    g.computeVertexNormals();
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const cs = new Float32Array(p.count * 3);
    const top = h + rad * 1.8;
    for (let k = 0; k < p.count; k++) {
      const facet = 0.55 + 0.45 * Math.max(0, new THREE.Vector3(n.getX(k), n.getY(k), n.getZ(k)).dot(light));
      const up = Math.min(1, Math.max(0, p.getY(k) / top));
      const cc = base.clone().lerp(tip, Math.pow(up, 0.7)).multiplyScalar(facet);
      cs.set([cc.r, cc.g, cc.b], k * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(cs, 3));
    parts.push(g);
  }
  return mergeGeometries(parts);
};
const CRYSTALS = new Map<number, THREE.BufferGeometry>();
/** `glow` 0..1+ (HDR: above ~0.6 it blooms); `scale` 0 hides it */
export const Crystal: React.FC<{seed: number; position: V3; scale?: number; glow?: number; rotationY?: number}> = ({seed, position, scale = 1, glow = 1, rotationY = 0}) => {
  let geo = CRYSTALS.get(seed);
  if (!geo) {
    geo = crystalGeo(seed);
    CRYSTALS.set(seed, geo);
  }
  const mat = useMat(() => new THREE.MeshBasicMaterial({vertexColors: true}));
  mat.color.setScalar(0.75 + 1.6 * glow);
  if (scale <= 0.001) return null;
  return <mesh geometry={geo} material={mat} position={position} scale={scale} rotation={[0, rotationY, 0]} />;
};

// ---- flame (procedural billboard, upright, faces the camera round y) ------------------------------------------------
const FLAME_FRAG = /* glsl */ `
uniform float t; uniform float k; uniform float seed;
varying vec2 vUv;
float h21(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float n21(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec2 p = vUv - vec2(0.5, 0.0);
  float y = p.y;
  float tt = t + seed * 7.0;
  p.x += (0.06 * sin(tt * 5.1 + y * 7.0) + 0.06 * (n21(vec2(y * 3.0 - tt * 2.0, seed)) - 0.5)) * y;
  float width = 0.36 * pow(max(0.0, 1.0 - y), 0.85) * (0.78 + 0.22 * smoothstep(0.0, 0.25, y));
  // licks: the edge breaks up more the higher it goes, and tongues rise through the body
  float lick = n21(vec2(p.x * 9.0 + seed * 3.0, y * 5.0 - tt * 5.0));
  float d = abs(p.x) / max(width, 1e-3) + 0.32 * (lick - 0.5) * smoothstep(0.08, 0.6, y);
  float tongues = n21(vec2(p.x * 7.0 + seed, y * 4.0 - tt * 4.2));
  float body = smoothstep(1.0, 0.6, d) * smoothstep(0.95, 0.5, y + 0.36 * (tongues - 0.5));
  float core = smoothstep(0.5, 0.0, d) * smoothstep(0.5, 0.06, y);
  vec3 c = mix(vec3(0.92, 0.2, 0.04), vec3(1.0, 0.5, 0.1), smoothstep(0.1, 0.8, body));
  c = mix(c, vec3(1.0, 0.86, 0.5), core);
  // painted over the sky (not added to it), so the fire keeps its colour against a bright sunset; the hot core goes
  // above 1.0 and blooms
  float a = clamp(body * 1.15, 0.0, 1.0) * k;
  gl_FragColor = vec4(c * (1.15 + 0.9 * core), a);
}`;
const FLAME_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
/** a flame standing on `position`, `height` tall (`width` = its width / height); `k` 0..1 = lit amount; `t` seconds;
 *  `camAz` turns it to the camera */
export const Flame: React.FC<{position: V3; height: number; width?: number; k: number; t: number; seed?: number; camAz: number}> = ({position, height, width = 0.75, k, t, seed = 0, camAz}) => {
  const mat = useMat(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {t: {value: 0}, k: {value: 0}, seed: {value: 0}},
        vertexShader: FLAME_VERT,
        fragmentShader: FLAME_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        side: THREE.DoubleSide,
      }),
  );
  mat.uniforms.t.value = t;
  mat.uniforms.k.value = k;
  mat.uniforms.seed.value = seed;
  if (k <= 0.002) return null;
  return (
    <mesh material={mat} position={[position[0], position[1] + height / 2, position[2]]} rotation={[0, (camAz * Math.PI) / 180, 0]} scale={[height * width, height, 1]} renderOrder={4}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
};

// ---- beacon: a stone pillar with an iron brazier on top that can be lit ---------------------------------------------
const bowlGeo = () => {
  const pts = [
    [0.0, 0.0],
    [0.5, 0.0],
    [0.62, 0.12],
    [0.7, 0.4],
    [1.15, 0.62],
    [1.32, 0.95],
    [1.22, 1.0],
    [1.05, 0.78],
    [0.0, 0.7],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 20);
};
let BOWL: THREE.LatheGeometry | null = null;
/** a beacon: a stepped stone plinth, a stout column and a big iron brazier. `k` 0..1 = how lit it is (flame, glow,
 *  warm light on the stone, a soft beam into the sky); `flash` 0..1 = the brief bloom as it catches; `t` seconds;
 *  `camAz` turns the flames to the camera. About 6.5 units to the bowl rim; the fire adds ~6. */
export const Beacon: React.FC<{position: V3; k: number; flash?: number; t: number; seed: number; camAz: number}> = ({position, k, flash = 0, t, seed, camAz}) => {
  BOWL ??= bowlGeo();
  const stone = useMat(() => paintMat({color: '#D9C4A0', brush: 0.22, brushScale: 0.9, rim: 0.5}));
  const dark = useMat(() => paintMat({color: '#B8A27E', brush: 0.22, brushScale: 0.9, rim: 0.4}));
  const iron = useMat(() => paintMat({color: '#4B3A34', brush: 0.15, brushScale: 1.4, rim: 0.6}));
  const gold = useMat(() => paintMat({color: C.gold, brush: 0.1, brushScale: 1.4, rim: 0.8}));
  const coal = useMat(() => new THREE.MeshBasicMaterial({color: '#2A1410'}));
  coal.color.set('#3A1A10').lerp(new THREE.Color('#FF7A2A'), Math.min(1, k)).multiplyScalar(1 + 1.5 * k);
  const rot = hash01(seed * 5) * 6;
  const bowlY = 4.55;
  const B = 1.9;
  const ca = (camAz * Math.PI) / 180;
  const side = (o: number): V3 => [Math.cos(ca) * o, bowlY + 0.66 * B, -Math.sin(ca) * o];
  return (
    <group position={position}>
      <mesh material={dark} position={[0, 0.35, 0]} rotation={[0, rot, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.3, 2.55, 0.7, 8]} />
      </mesh>
      <mesh material={stone} position={[0, 1.0, 0]} rotation={[0, rot + 0.39, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.7, 1.9, 0.6, 8]} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh key={i} material={stone} position={[(hash01(seed * 9 + i) - 0.5) * 0.08, 1.3 + 0.7 + i * 1.4, 0]} rotation={[0, rot + i, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.9 - i * 0.06, 0.96 - i * 0.06, 1.36, 8]} />
        </mesh>
      ))}
      <mesh material={dark} position={[0, 4.3, 0]} rotation={[0, rot, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.45, 0.95, 0.45, 8]} />
      </mesh>
      <mesh geometry={BOWL} material={iron} position={[0, bowlY, 0]} scale={B} castShadow receiveShadow />
      <mesh material={gold} position={[0, bowlY + 0.81 * B, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.06 * B, 0.07, 6, 32]} />
      </mesh>
      <mesh material={coal} position={[0, bowlY + 0.74 * B, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.0 * B, 24]} />
      </mesh>
      <pointLight position={[0, bowlY + 3, 0]} color="#FFB060" intensity={70 * k + 80 * flash} distance={40} decay={2} />
      <Flame position={[0, bowlY + 0.62 * B, 0]} height={6.6} width={1.25} k={k} t={t} seed={seed} camAz={camAz} />
      <Flame position={side(-0.85 * B)} height={3.6} width={1.15} k={k} t={t} seed={seed + 11} camAz={camAz} />
      <Flame position={side(0.8 * B)} height={4.2} width={1.15} k={k} t={t} seed={seed + 23} camAz={camAz} />
      <Glow position={[0, bowlY + 2.6, 0]} size={15} color="#FFB45A" k={0.42 * k + 0.5 * flash} />
      <Glow position={[0, bowlY + 2.4, 0]} size={34} color="#FF9A4A" k={0.12 * k + 0.35 * flash} />
      <LightCone position={[0, bowlY + 1.6, 0]} height={26} r0={1.1} r1={2.8} k={0.32 * k} color="#FFC46A" />
    </group>
  );
};

// ---- rune circle (draws itself) ------------------------------------------------------------------------------------
type Stroke = {pts: [number, number][]; a: number; b: number};
/** original glyphs: each rune = 3-4 straight strokes picked from a 3x4 grid (seeded, so every rune is the same each run) */
const runeStrokes = (): Stroke[] => {
  const S = 1024;
  const cx = S / 2;
  const out: Stroke[] = [];
  const circle = (r: number, a: number, b: number, n = 160) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= n; i++) {
      const th = -Math.PI / 2 + (i / n) * Math.PI * 2;
      pts.push([cx + Math.cos(th) * r, cx + Math.sin(th) * r]);
    }
    out.push({pts, a, b});
  };
  circle(470, 0, 0.32);
  circle(436, 0.04, 0.36);
  circle(300, 0.22, 0.52);
  circle(150, 0.4, 0.66);
  // a seven-pointed star joining the inner rings
  const star: [number, number][] = [];
  for (let i = 0; i <= 7; i++) {
    const th = -Math.PI / 2 + ((i * 3) % 7) * ((Math.PI * 2) / 7);
    star.push([cx + Math.cos(th) * 300, cx + Math.sin(th) * 300]);
  }
  out.push({pts: star, a: 0.5, b: 0.82});
  // runes in the band between the two outer rings
  const r = rng(4242);
  const N = 18;
  for (let i = 0; i < N; i++) {
    const th = -Math.PI / 2 + (i / N) * Math.PI * 2;
    const ux = [-Math.sin(th), Math.cos(th)];
    const uy = [Math.cos(th), Math.sin(th)];
    const at = (gx: number, gy: number): [number, number] => {
      const lx = (gx - 1) * 9;
      const ly = 368 + gy * 10;
      return [cx + uy[0] * ly + ux[0] * lx, cx + uy[1] * ly + ux[1] * lx];
    };
    const n = 3 + Math.floor(r() * 2);
    for (let s = 0; s < n; s++) {
      const g0 = [Math.floor(r() * 3), Math.floor(r() * 4)];
      let g1 = [Math.floor(r() * 3), Math.floor(r() * 4)];
      if (g1[0] === g0[0] && g1[1] === g0[1]) g1 = [(g0[0] + 1) % 3, (g0[1] + 2) % 4];
      const a = 0.3 + (i / N) * 0.5 + s * 0.012;
      out.push({pts: [at(g0[0], g0[1]), at(g1[0], g1[1])], a, b: a + 0.08});
    }
  }
  return out;
};
let STROKES: Stroke[] | null = null;
/** draw every stroke up to progress k (0..1), each along its own length, sampled at fixed steps */
const drawRunes = (g: CanvasRenderingContext2D, k: number) => {
  STROKES ??= runeStrokes();
  g.strokeStyle = '#ffffff';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const s of STROKES) {
    const f = Math.min(1, Math.max(0, (k - s.a) / (s.b - s.a)));
    if (f <= 0) continue;
    const len: number[] = [0];
    for (let i = 1; i < s.pts.length; i++) len.push(len[i - 1] + Math.hypot(s.pts[i][0] - s.pts[i - 1][0], s.pts[i][1] - s.pts[i - 1][1]));
    const upto = len[len.length - 1] * f;
    g.lineWidth = s.pts.length > 3 ? 7 : 6;
    g.beginPath();
    g.moveTo(s.pts[0][0], s.pts[0][1]);
    for (let i = 1; i < s.pts.length; i++) {
      if (len[i] <= upto) g.lineTo(s.pts[i][0], s.pts[i][1]);
      else {
        const q = (upto - len[i - 1]) / Math.max(1e-6, len[i] - len[i - 1]);
        g.lineTo(s.pts[i - 1][0] + (s.pts[i][0] - s.pts[i - 1][0]) * q, s.pts[i - 1][1] + (s.pts[i][1] - s.pts[i - 1][1]) * q);
        break;
      }
    }
    g.stroke();
  }
};
/** a glowing rune circle lying on the ground (`radius` units); `k` 0..1 draws it, `glow` sets its brightness */
export const RuneCircle: React.FC<{position: V3; radius: number; k: number; glow: number; color?: string}> = ({position, radius, k, glow, color = C.crystal}) => {
  const step = Math.round(Math.min(1, k) * 300);
  const tex = canvasTexture('runes', 1024, 1024, String(step), (g) => drawRunes(g, step / 300), false);
  const mat = useMat(() => new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4}));
  mat.map = tex;
  mat.color.set(color).multiplyScalar(0.45 + 1.15 * glow);
  if (step === 0 || glow <= 0.001) return null;
  return (
    <mesh material={mat} position={position} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
      <planeGeometry args={[radius * 2, radius * 2]} />
    </mesh>
  );
};
/** the same circle cut into the stone (always there, dark): the glowing lines then trace its grooves */
export const RuneEtch: React.FC<{position: V3; radius: number; opacity?: number}> = ({position, radius, opacity = 0.5}) => {
  const tex = canvasTexture('runes-etched', 1024, 1024, 'full', (g) => drawRunes(g, 1), false);
  const mat = useMat(() => new THREE.MeshBasicMaterial({color: '#241B36', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}));
  mat.map = tex;
  mat.opacity = opacity;
  return (
    <mesh material={mat} position={position} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
      <planeGeometry args={[radius * 2, radius * 2]} />
    </mesh>
  );
};

// ---- a cone of light (open chest, shrine) --------------------------------------------------------------------------
const CONE_VERT = /* glsl */ `
varying vec2 vUv; varying float vFacing;
void main(){
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vFacing = abs(dot(normalize(mat3(modelMatrix) * normal), normalize(cameraPosition - wp.xyz)));
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const CONE_FRAG = /* glsl */ `
uniform vec3 col; uniform float k;
varying vec2 vUv; varying float vFacing;
void main(){
  float streak = 0.65 + 0.35 * sin(vUv.x * 6.2831 * 9.0) * sin(vUv.x * 6.2831 * 4.0 + 1.3);
  float fade = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 1.6) * smoothstep(0.0, 0.08, vUv.y);
  // a beam is brightest through its middle and has no hard sides: fade where the surface turns away from the view
  float edge = smoothstep(0.05, 0.75, vFacing);
  float aa = fade * streak * edge * k * 0.55;
  gl_FragColor = vec4(col * aa * 2.0, aa);
}`;
/** a soft beam of light: an open cone `height` tall from radius `r0` (bottom) to `r1` (top), fading upward and at its
 *  sides; `k` 0..1 = strength (times `gain`) */
export const LightCone: React.FC<{position: V3; height: number; r0: number; r1: number; k: number; gain?: number; color?: string}> = ({position, height, r0, r1, k, gain = 1, color = '#FFD27A'}) => {
  const mat = useMat(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {col: {value: lin('#FFD27A')}, k: {value: 0}},
        vertexShader: CONE_VERT,
        fragmentShader: CONE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
  );
  (mat.uniforms.col.value as THREE.Color).set(color);
  mat.uniforms.k.value = k * gain;
  if (k <= 0.002) return null;
  return (
    <mesh material={mat} position={[position[0], position[1] + height / 2, position[2]]} renderOrder={3}>
      <cylinderGeometry args={[r1, r0, height, 48, 1, true]} />
    </mesh>
  );
};

// ---- embers (few, slow, stretched along their motion) ---------------------------------------------------------------
const EMBER_VERT = /* glsl */ `
attribute vec4 seed;
uniform float u; uniform float cycles; uniform vec3 box; uniform float size;
varying float vA; varying vec2 vUv;
vec3 at(float ph){
  return vec3((seed.x - 0.5) * box.x + sin(ph * 6.2831 * 2.0 + seed.y * 9.0) * 1.2,
              ph * box.y,
              (seed.z - 0.5) * box.z + cos(ph * 6.2831 * 1.0 + seed.x * 7.0) * 1.2);
}
void main(){
  float ph = fract(seed.w + u * cycles);
  vec4 vp = viewMatrix * modelMatrix * vec4(at(ph), 1.0);
  vec4 vq = viewMatrix * modelMatrix * vec4(at(ph - 0.006), 1.0);
  vec2 dir = vp.xy - vq.xy; float len = length(dir);
  dir = len > 1e-5 ? dir / len : vec2(0.0, 1.0);
  vec2 side = vec2(-dir.y, dir.x);
  float s = size * (0.6 + 0.8 * seed.y);
  vec2 off = side * position.x * s + dir * position.y * (s + len * 1.5);
  gl_Position = projectionMatrix * (vp + vec4(off, 0.0, 0.0));
  // fade in and out over each rise, and away near the lens (a close ember would be a big soft blob)
  vA = sin(3.14159 * ph) * smoothstep(2.5, 7.0, -vp.z);
  vUv = position.xy + 0.5;
}`;
const EMBER_FRAG = /* glsl */ `
uniform vec3 col; uniform float k;
varying float vA; varying vec2 vUv;
void main(){
  vec2 d = vUv - 0.5; float r = length(d * vec2(1.0, 0.6)) * 2.0;
  float a = smoothstep(1.0, 0.0, r) * vA * k;
  gl_FragColor = vec4(col * a * 2.2, a);
}`;
/** `n` embers rising through a box (w, h, d) above `position`; `u` = t / total, `cycles` whole rises per loop */
export const Embers: React.FC<{position: V3; box: V3; n?: number; u: number; cycles?: number; k?: number; size?: number}> = ({position, box, n = 26, u, cycles = 3, k = 1, size = 0.09}) => {
  const geo = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry();
    const q = new THREE.PlaneGeometry(1, 1);
    g.index = q.index;
    g.setAttribute('position', q.attributes.position);
    const s = new Float32Array(n * 4);
    for (let i = 0; i < n * 4; i++) s[i] = hash01(i * 3.17 + 0.5);
    g.setAttribute('seed', new THREE.InstancedBufferAttribute(s, 4));
    g.instanceCount = n;
    return g;
  }, [n]);
  useEffect(() => () => geo.dispose(), [geo]);
  const mat = useMat(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {u: {value: 0}, cycles: {value: 3}, box: {value: new THREE.Vector3()}, size: {value: 0.09}, col: {value: lin(C.ember)}, k: {value: 1}},
        vertexShader: EMBER_VERT,
        fragmentShader: EMBER_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
  );
  mat.uniforms.u.value = u;
  mat.uniforms.cycles.value = cycles;
  (mat.uniforms.box.value as THREE.Vector3).set(...box);
  mat.uniforms.size.value = size;
  mat.uniforms.k.value = k;
  return <mesh geometry={geo} material={mat} position={position} frustumCulled={false} renderOrder={5} />;
};
```
#### `kit/ui.tsx`
```tsx
// Original fantasy-game UI, drawn in code: gold Cinzel titles (dark outline, fixed glow, letters fade up, a light
// sweep crosses them), ornament lines that draw from the centre, dark-parchment panels with gold filigree, a world
// nameplate, a quest tracker with a clean-swap counter, an item tooltip, an XP bar. All measured, all transform-moved.
import React, {useEffect, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {measureText} from '@remotion/layout-utils';
import {C, FONT, fontsReady} from './theme';
import {clamp01, inOut, ramp, settle} from './timing';

/** true once the fonts are in (measure nothing before that: measurements are cached) */
export const useFontsReady = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender('fantasy-realm-3d: fonts'));
  useEffect(() => {
    fontsReady().then(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

type Font = {family: string; size: number; weight: number; spacing?: number; italic?: boolean};
/** width of one line in px (letter spacing in em) */
export const textW = (text: string, f: Font) =>
  measureText({
    text,
    fontFamily: f.family,
    fontSize: f.size,
    fontWeight: String(f.weight),
    letterSpacing: f.spacing ? `${f.spacing * f.size}px` : undefined,
    additionalStyles: f.italic ? {fontStyle: 'italic'} : undefined,
  }).width;
/** the biggest size <= f.size (and >= min) at which `text` fits in `width` */
export const fitSize = (text: string, f: Font, width: number, min = 44) => Math.max(min, Math.min(f.size, Math.floor((f.size * width) / textW(text, f))));

const layer: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, willChange: 'opacity', pointerEvents: 'none'};
/** a full-frame layer for one UI element: its own compositing layer, opacity never exactly 1 */
export const Layer: React.FC<{opacity: number; children: React.ReactNode}> = ({opacity, children}) =>
  opacity <= 0.001 ? null : <div style={{...layer, opacity: Math.min(0.999, opacity), transform: 'translateZ(0)'}}>{children}</div>;

// ---- gold title ----------------------------------------------------------------------------------------------------
let uid = 0;
/** Cinzel letters in gold (top-lit gradient), a round dark outline, a fixed soft glow. `reveal(i)` 0..1 per letter
 *  (fade up); `sweep` = where the light band is, 0..1 across the word (outside = none). Drawn at its measured width,
 *  so centre it with `left: cx - width / 2`. */
export const GoldTitle: React.FC<{text: string; size: number; weight?: number; spacing?: number; reveal: (i: number, n: number) => number; sweep?: number; glow?: number; fill?: [string, string, string]; outline?: number}> = ({text, size, weight = 900, spacing = 0.06, reveal, sweep = -1, glow = 1, fill = ['#FFF6D2', C.gold, '#8F5E18'], outline}) => {
  const [id] = useState(() => `gt${uid++}`);
  const f = {family: FONT.title, size, weight, spacing};
  const chars = [...text];
  const xs = chars.map((_, i) => textW(chars.slice(0, i).join(''), f));
  const W = textW(text, f) - spacing * size;
  const pad = Math.round(size * 0.4);
  const H = Math.round(size * 1.5);
  const base = Math.round(size * 1.08);
  const sw = outline ?? Math.max(4, size * 0.075);
  const sx = sweep * W;
  const letters = (paint: React.SVGProps<SVGTextElement>, rise = true) =>
    chars.map((ch, i) => {
      const r = clamp01(reveal(i, chars.length));
      if (r <= 0.001 || ch === ' ') return null;
      return (
        <text key={i} x={pad + xs[i]} y={base + (rise ? (1 - settle(r)) * size * 0.2 : 0)} opacity={inOut(r)} {...paint}>
          {ch}
        </text>
      );
    });
  const font = {fontFamily: FONT.title, fontWeight: weight, fontSize: size, textRendering: 'geometricPrecision' as const};
  return (
    <svg width={W + pad * 2} height={H} style={{overflow: 'visible', display: 'block'}}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1={base - size * 0.72} x2="0" y2={base + size * 0.04} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={fill[0]} />
          <stop offset="0.55" stopColor={fill[1]} />
          <stop offset="1" stopColor={fill[2]} />
        </linearGradient>
        <linearGradient id={`${id}s`} x1={pad + sx - size * 1.2} y1="0" x2={pad + sx + size * 1.2} y2={size * 0.5} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFDF2" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FFFDF2" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFFDF2" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}g`} x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation={size * 0.16} />
        </filter>
      </defs>
      <g style={font} filter={`url(#${id}g)`} opacity={0.55 * glow}>
        {letters({fill: '#FFB347'})}
      </g>
      <g style={font}>{letters({fill: '#140D08', stroke: '#140D08', strokeWidth: sw * 2, strokeLinejoin: 'round'})}</g>
      <g style={font}>{letters({fill: `url(#${id}f)`})}</g>
      {sweep > -0.5 && sweep < 1.5 ? <g style={font}>{letters({fill: `url(#${id}s)`})}</g> : null}
    </svg>
  );
};
/** measured width of a GoldTitle (incl. its padding) */
export const goldTitleW = (text: string, size: number, weight = 900, spacing = 0.06) => textW(text, {family: FONT.title, size, weight, spacing}) - spacing * size + Math.round(size * 0.4) * 2;

// ---- ornament: a gold line that draws out from a centre gem ---------------------------------------------------------
export const Ornament: React.FC<{width: number; k: number; gem?: string}> = ({width, k, gem = C.legendary}) => {
  const [id] = useState(() => `or${uid++}`);
  const half = width / 2;
  const d = inOut(k) * (half - 18);
  const end = clamp01((k - 0.85) / 0.15);
  return (
    <svg width={width} height={28} style={{display: 'block', overflow: 'visible'}}>
      <defs>
        <linearGradient id={id} x1="0" x2={width} y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={C.gold} stopOpacity="0.1" />
          <stop offset="0.5" stopColor={C.goldLight} />
          <stop offset="1" stopColor={C.gold} stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${id})`} strokeLinecap="round" fill="none">
        <path d={`M ${half - 14} 14 L ${half - 14 - d} 14 M ${half + 14} 14 L ${half + 14 + d} 14`} strokeWidth={2.6} />
        <path d={`M ${half - 22} 8.5 L ${half - 22 - d * 0.62} 8.5 M ${half + 22} 8.5 L ${half + 22 + d * 0.62} 8.5`} strokeWidth={1.3} opacity={0.8} />
      </g>
      <g opacity={inOut(clamp01(k * 3))} transform={`translate(${half} 14) scale(${0.6 + 0.4 * settle(clamp01(k * 2.5))})`}>
        <path d="M 0 -11 L 11 0 L 0 11 L -11 0 Z" fill={C.ink} stroke={C.gold} strokeWidth={2} />
        <path d="M 0 -6 L 6 0 L 0 6 L -6 0 Z" fill={gem} />
      </g>
      {end > 0
        ? [-1, 1].map((s) => (
            <path key={s} d="M 0 -4.5 L 4.5 0 L 0 4.5 L -4.5 0 Z" fill={C.gold} opacity={inOut(end)} transform={`translate(${half + s * (half - 6)} 14)`} />
          ))
        : null}
    </svg>
  );
};

// ---- panel: dark parchment, a double gold frame, filigree corners ----------------------------------------------------
export const PanelFrame: React.FC<{w: number; h: number; accent?: string; glow?: number}> = ({w, h, accent = C.gold, glow = 0}) => {
  const [id] = useState(() => `pf${uid++}`);
  const corner = (x: number, y: number, sx: number, sy: number) => (
    <g transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
      <path d="M 4 26 L 4 10 Q 4 4 10 4 L 26 4" fill="none" stroke={accent} strokeWidth={2.4} />
      <path d="M 12 30 Q 12 12 30 12" fill="none" stroke={accent} strokeWidth={1.2} opacity={0.75} />
      <path d="M 4 0 L 8 4 L 4 8 L 0 4 Z" fill={C.goldLight} transform="translate(0 0)" />
    </g>
  );
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2={h} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3B2D21" />
          <stop offset="0.5" stopColor={C.parchment} />
          <stop offset="1" stopColor="#1E1610" />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2={w} y2={h} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={C.goldLight} />
          <stop offset="0.45" stopColor={accent} />
          <stop offset="1" stopColor={C.goldDeep} />
        </linearGradient>
        <filter id={`${id}x`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={14} />
        </filter>
      </defs>
      {glow > 0 ? <rect x={0} y={0} width={w} height={h} rx={16} fill={accent} opacity={0.5 * glow} filter={`url(#${id}x)`} /> : null}
      <rect x={0} y={0} width={w} height={h} rx={14} fill={`url(#${id}b)`} opacity={0.94} stroke="#120C07" strokeWidth={2} />
      <rect x={7} y={7} width={w - 14} height={h - 14} rx={9} fill="none" stroke={`url(#${id}g)`} strokeWidth={2} />
      <rect x={12} y={12} width={w - 24} height={h - 24} rx={6} fill="none" stroke={accent} strokeWidth={0.8} opacity={0.4} />
      {corner(0, 0, 1, 1)}
      {corner(w, 0, -1, 1)}
      {corner(0, h, 1, -1)}
      {corner(w, h, -1, -1)}
    </svg>
  );
};

// ---- a checkbox whose tick draws in ----------------------------------------------------------------------------------
export const Check: React.FC<{k: number; size?: number}> = ({k, size = 34}) => (
  <svg width={size} height={size} viewBox="0 0 34 34" style={{display: 'block'}}>
    <rect x={2} y={2} width={30} height={30} rx={5} fill={C.ink} stroke={C.gold} strokeWidth={2.4} />
    <rect x={6} y={6} width={22} height={22} rx={3} fill={C.gold} opacity={0.22 * inOut(k)} />
    <path d="M 8.5 17.5 L 14.5 23.5 L 26 10" fill="none" stroke={C.goldLight} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - inOut(k)} opacity={k > 0.001 ? 1 : 0} />
  </svg>
);

/** a number that changes by a clean swap: the old one lifts away while the new one rises in (no rolling digits) */
export const Swap: React.FC<{values: string[]; at: number[]; t: number; style: React.CSSProperties; dur?: number}> = ({values, at, t, style, dur = 0.36}) => {
  let i = 0;
  while (i < at.length && t >= at[i]) i++;
  const cur = values[i];
  const a = i > 0 ? at[i - 1] : -1e9;
  // the old value leaves first, the new one arrives just after (they barely overlap, and only when faint)
  const kOut = inOut(ramp(t, a, a + dur * 0.42));
  const kIn = i > 0 ? inOut(ramp(t, a + dur * 0.32, a + dur)) : 1;
  const prev = i > 0 ? values[i - 1] : null;
  return (
    <span style={{position: 'relative', display: 'inline-block', ...style}}>
      <span style={{display: 'inline-block', opacity: kIn, transform: `translateY(${(1 - kIn) * 0.32}em)`}}>{cur}</span>
      {prev !== null && kOut < 1 ? <span style={{position: 'absolute', right: 0, top: 0, opacity: 1 - kOut, transform: `translateY(${-kOut * 0.32}em)`}}>{prev}</span> : null}
    </span>
  );
};
```

## Wiring a video (the skeleton)
One pure function of time decides the camera pose and the state of every object; the scene only draws that state. All
times come from the beats, so a beat can be lengthened and everything after it follows.

```tsx
// src/fantasy-realm-3d/config.ts
import {makeTimeline, type Beat} from './kit/timing';
export const FPS = 50;
export const BEATS: Beat[] = [
  {id: 'open', sec: 5, onScreen: 'Above the clouds; they part, the camera dives to the island; NEW REGION title'},
  {id: 'spell', sec: 5, onScreen: 'The camera drifts down to the rune circle; it draws itself and the crystals glow'},
  {id: 'outro', sec: 4, onScreen: 'The camera rises back above the clouds (loops into frame 0)'},
];
export const DURATION_SEC = BEATS.reduce((a, b) => a + b.sec, 0);
export const TL = makeTimeline(BEATS, FPS);
```

```tsx
// src/fantasy-realm-3d/Video.tsx
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, TL} from './config';
import {C, useLayout} from './kit/theme';
import {Stage, Sun, poseVec, project, vecPose, type Pose, type V3} from './kit/Stage';
import {AssetGate} from './kit/assets';
import {Island, Mountains, Tree, islandTop, type IslandSpec} from './kit/land';
import {Cloud, cloudOrders, cloudRing} from './kit/clouds';
import {Crystal, RuneCircle} from './kit/magic';
import {Film} from './kit/film';
import {GoldTitle, Layer, goldTitleW, useFontsReady} from './kit/ui';
import {eased, ramp, track, window01, type Key} from './kit/timing';

const P = (target: V3, dist: number, az: number, el: number, fov = 40): Pose => ({target, dist, az, el, fov});
const HIGH = P([0, 40, 0], 170, 30, 12); // above the cloud bank: first and last frame (the loop)
const KEYS: Key[] = [
  [0, HIGH],
  [TL.at('open', 3), P([0, 4, 0], 80, 24, 22)], // the island, 3/4 from above
  [TL.at('spell', 1.2), P([10, 2, -6], 30, 8, 24)], // down to the rune circle
  [TL.at('spell', -0.2), P([10, 2, -6], 27, -6, 26)], // keep drifting
  [TL.total, HIGH],
].map(([t, p]) => ({t: t as number, v: poseVec(p as Pose)}));

const MAIN: IslandSpec = {seed: 1, radius: 30, depth: 30};
const on = (x: number, z: number): V3 => [x, islandTop(MAIN, x, z), z];
const SEA = cloudRing(5, 40, 60, 380, -64, -50, 70, 140, '#E9B6B6'); // the sea of clouds below (hazy pink)
const BANK = cloudRing(9, 34, 10, 110, 34, 50, 50, 90, '#F2E2DA'); // the bank the camera starts above
const TREES: [number, number][] = [[-14, -10], [8, -18], [18, 8], [-10, 14], [2, 20], [-20, 2]];

export const Video: React.FC<{webcam?: boolean}> = ({webcam = true}) => {
  const t = useCurrentFrame() / FPS;
  const L = useLayout(webcam);
  const ok = useFontsReady();
  const p0 = vecPose(track(KEYS, t));
  const pose = {...p0, dist: p0.dist * L.zoom};
  // motion blur = where the point the camera looked at one frame ago lands now (x 0.5, a 180 degree shutter)
  const a = project(pose, vecPose(track(KEYS, t - 1 / FPS)).target, L.lensDx);
  const b = project(pose, pose.target, L.lensDx);
  const part = eased(t, 0.2, TL.at('open', 2.6)) * (1 - eased(t, TL.at('outro', 0.5), TL.total)); // clouds open, close
  // the spell: drawn in the spell beat, dark again before the clouds close (so the last frame matches frame 0)
  const rune = eased(t, TL.at('spell', 0.6), TL.at('spell', 3.2)) * (1 - eased(t, TL.at('outro', 0.2), TL.at('outro', 1.4)));
  // each bank cloud slides away from the centre as `part` goes 0 -> 1
  const bank = BANK.map((c) => ({...c, pos: [c.pos[0] * (1 + 0.9 * part), c.pos[1] + 20 * part, c.pos[2] * (1 + 0.9 * part)] as V3}));
  const order = cloudOrders(bank, pose, [{c: [10, 3, -6], r: 9}]); // clouds in front of the lit circle draw over it
  const title = window01(t, TL.at('open', 1.8), TL.at('open', -0.2), 0.5, 0.6);
  const W = goldTitleW('SKYHOLLOW VALE', 110);
  return (
    <AbsoluteFill style={{backgroundColor: C.skyTop}}>
      <Stage pose={pose} look={{motion: [(a.x - b.x) * 0.5, (a.y - b.y) * 0.5], fade: 0, vx: L.cx / 1920}} lensDx={L.lensDx}>
        <AssetGate>
          <Sun focus={[0, 0, 0]} area={60} />
          <Mountains />
          {SEA.map((c, i) => <Cloud key={i} {...c} />)}
          {bank.map((c, i) => <Cloud key={`b${i}`} {...c} order={order[i]} />)}
          <Island spec={MAIN}>
            {TREES.map(([x, z], i) => <Tree key={i} seed={i} kind={i % 3 ? 'round' : 'tall'} position={[x, islandTop(MAIN, x, z) - 0.3, z]} scale={1.2} />)}
            <RuneCircle position={[10, on(10, -6)[1] + 0.05, -6]} radius={5} k={rune} glow={rune} />
            <Crystal seed={1} position={on(17, -4)} scale={1.4 * rune} glow={rune} />
          </Island>
        </AssetGate>
      </Stage>
      {ok ? (
        <Layer opacity={title}>
          <div style={{position: 'absolute', left: L.cx - W / 2, top: 190}}>
            <GoldTitle text="SKYHOLLOW VALE" size={110} reveal={(i, n) => ramp(t, TL.at('open', 1.8) + (i * 0.5) / n, TL.at('open', 2.4) + (i * 0.5) / n)} sweep={-0.3 + 1.6 * ramp(t, TL.at('open', 2.3), TL.at('open', 3.4))} />
          </div>
        </Layer>
      ) : null}
      <Film />
    </AbsoluteFill>
  );
};
```
Register `Video` as a 1920x1080, 50 fps composition with `durationInFrames = Math.round(DURATION_SEC * FPS)`, plus a
second one with `webcam: false`. Glows, flames and beams draw after the clouds (renderOrder 2-5) so they stay crisp,
so a cloud does not hide them by itself: every frame, pass the clouds and the lit magic (`{c: centre, r: radius}`) to
`cloudOrders` and give each `Cloud` its `order`, as the skeleton does. A cloud's order only flips while the magic
crosses the clear corner of its rectangle, so it never pops. When the camera sits above a closed bank (the loop frame),
also fade the glows out (`1 - clamp((cameraY - bankTop) / 20) * (1 - part)`).

## Recipes
Each recipe = what moves, for how long, which kit parts. Units are roughly metres; the main island (radius 30) has its
grass top at y ~ 0; `islandTop(spec, x, z)` gives the ground height for placing things. Camera poses are `{target,
dist, az, el, fov}` (az 0 = camera on +z, 90 = on +x).

- **Title (new region):** start above a closed cloud bank (`part` 0); the bank parts sideways over ~2.5 s while the
  camera dives (`dist` 170 -> 80, `el` 12 -> 22). At ~1.8 s: a 32 px letter-spaced label ("NEW REGION DISCOVERED"),
  the name as `GoldTitle` (<= 118 px, `fitSize`), letters rising one after another over 0.6 s, a light `sweep` after; an
  `Ornament` line draws out from the centre under it; an italic subtitle fades in last. A soft dark radial wash behind
  the text keeps it readable. Hold >= 2 s, exit with a fade and a 12 px lift.
- **Landmark (name a thing):** orbit the object slowly (`az` -30 deg over the beat, slight push in) and keep it off
  centre, away from the webcam. Each frame `project()` the object to the screen; draw a gold leader line from a diamond
  pin there to a label block (32 px "LANDMARK", the name in `GoldTitle` 56 px, a 34 px italic line). The line draws
  with a dash offset (0.5 s), the text follows; everything fades out together before the camera leaves.
- **List (steps, a checklist):** a quest tracker: `PanelFrame` (610 x 308) bottom left, a 32 px "QUEST" label, the
  title in `GoldTitle` (<= 54 px, `fitSize`), one 44 px row per objective with `Check` and a counter (`Swap` 0/3 -> 1/3
  -> ...). Let the row be read first (~0.5 s), then sync each step to a 3D event 1 s apart: a beacon's fire catches
  (with a short flash of its glow), the counter swaps 0.25 s later, the box ticks on the last one, and the finished
  state holds >= 1.3 s. The camera holds a wide view of all the events.
- **Reveal (the key fact, loot):** the camera swoops down to the ground (keep grass in frame on the way, no empty sky)
  and settles low on a chest GLB. Cut its lid off with `splitAtHeight` at the gold band and hinge it open (1.2 s);
  warm light from inside (`LightCone` + `Glow` + a point light, kept modest), the item rises 1.5 units and grows; a
  tooltip `PanelFrame` beside it: name in the rarity colour, "Legendary", a type line, a green stat line, an italic
  flavour quote, an icon. Hold >= 2 s.
- **Comparison:** two framed cards side by side (`PanelFrame` + image or a second camera still), 32 px labels above
  ("START FRAME" / "END FRAME", "BEFORE" / "AFTER"), a gold arrow between. Then one card fades out and the other grows
  (0.7 s) into the big 1280 x 720 frame. For numbers, two item tooltips side by side with their stats.
- **Chart (progress, a number that grows):** an XP bar on a dark HUD plate at the bottom (1000 px, gold gradient fill,
  nine tick marks): it fills (0.9 s), flashes, the level number swaps, the bar restarts from empty, "+250 XP" sits at
  the right. Several values: one bar per stat inside a `PanelFrame`, filling 0.3 s apart.
- **Diagram (map, route, process):** a parchment map drawn on a canvas (paper stains, fibres, burnt edges, a double
  ink border, islands as green-ochre washes with ink coasts and hatched undersides, tiny tower and keep glyphs, a
  compass rose, cloud curls). It unrolls from the centre between two wooden rollers with gold caps (1.2 s) while a
  dark radial scrim dims the world to about half; a red dotted route draws with a dash offset (2 s), the destination
  marker drops in with a small settle. Labels in Cinzel 32-36 px on the paper.
- **Magic moment (style signature):** a slate platform ringed by standing stones; the rune circle draws itself stroke
  by stroke (`RuneCircle` `k` 0 -> 1 over 2.6 s), glyphs on the stones light, crystals rise out of the ground (scale and
  height, 1.9 s) and glow; the camera pushes in slowly from a 3/4 high view.
- **Payoff (level up):** a column of light rises out of the circle (`LightCone` height 30 % -> 100 %, 0.8 s), the XP
  bar fills and flashes, then "LEVEL UP" in `GoldTitle` 132 px reveals letter by letter with two light streaks running
  out from the centre and "Level 12" under it. Hold 1.5 s.
- **Quote:** a dark wash and a `PanelFrame` with the line in Alegreya Sans italic 48 px, the speaker in Cinzel 32 px,
  an `Ornament` above. Behind it the camera drifts over the island. Hold one second per four words, at least 2 s.
- **Outro (loop):** the camera cranes up and back to the opening pose while the cloud bank closes (`part` 1 -> 0) and
  the glows fade above it, so the last frame equals frame 0. Ambient motion (cloud drift, islets bobbing, water) uses
  `loopSin` with whole cycles over the video.

## Workflow
1. Script -> beats: one idea per beat, 3-6 s each; write what is on screen in a few words (`onScreen`). Translate each
   idea into a game moment (a goal = quest, a result = loot, a plan = map route, mastery = level up).
2. Put the beats in `BEATS`. Every time in the director is `TL.at(beatId, seconds)` (negative = before the beat's end).
3. Name your shots (poses). One key where a move should arrive, one at the beat's end for the drift. Hold every
   readable moment >= 1.3 s. Add a phantom key one loop before and after (`t - total`, `t + total`) so the camera flows
   through the loop seam.
4. Build the world once (islands, trees, clouds, props), then the per-beat state (fires, lids, circles), then the UI.
   Facts: real facts need a source; otherwise make it clearly invented (made-up region, item and quest names).
5. QA stills: `npx remotion still src/index.ts <CompId> out/f300.png --frame=300 --scale=0.5 --gl=angle` for about one
   still per second; look at each. Then render every 2nd frame through each camera move and transition and look for
   pops, jumps, shaking text and popping 3D. Compare frame 0 with the last frame (loop), and check text at `--scale=1`.
6. Fix and repeat. Render the video only when the user says so: `npx remotion render src/index.ts <CompId> --gl=angle`.

## Talking-head mode (`webcam: true`)
- The webcam card sits top right: x 1520-1880, y 40-490. Keep everything meaningful out of x > 1470 && y < 530.
- Centre the picture on x = 760: the kit shifts the 3D frustum 200 px left (`lensDx = -200`, `camera.setViewOffset`),
  so poses stay the same in both modes. UI starts at x >= 96, right limit 1424 (`safeRight`).
- Full mode (`webcam: false`): centre 960, `zoom` 0.94 on the camera distance. Check both.
- Background (sky, clouds, islets) may pass under the card; a title, panel, label or focal object may not.

## Rules (checklist)
- [ ] One focal thing per moment, framed off centre on the side away from the UI.
- [ ] Original game UI only: invented names, no real game's logos, fonts-as-logos, UI layouts or characters.
- [ ] Text: designed text >= 44 px, labels >= 32 px, margins >= 96 px, measured (`textW`, `fitSize`, `goldTitleW`).
      Titles reveal letter by letter; panels slide or fade in; numbers swap one after the other, never overlapping.
- [ ] Every element enters and exits; holds keep drifting; every readable moment >= 1.3 s.
- [ ] Slow camera through named shots on monotone keys; blur only from real screen motion; no whips, shakes or bounces.
- [ ] Light is the sun, soft beams and fixed-size glows (animate their strength, never their blur). Bloom only on fire,
      crystals and the sun. Embers: few and slow. No sparks, bolts, confetti or particle storms.
- [ ] Fire against a bright sky: draw it with normal blending (as `Flame` does), not additive, or it washes to white.
- [ ] Clouds that pass in front of lit magic get their `order` from `cloudOrders`, or the glow shows through them.
- [ ] Guard shaders against NaN (clamp before `pow`); the kit's post chain also replaces NaN pixels before bloom.
- [ ] Film finish from the kit (`Film`): baked, seeded grain tile offset per frame + a static canvas texture. Never
      `Math.random()`, never per-frame noise.
- [ ] Anything that loads (fonts, GLBs, images, clip frames) goes through `AssetGate` / `delayRender`, then
      `invalidate(); advance(performance.now())`: the 3D canvas only redraws when asked.
- [ ] Deterministic: same frame, same picture (`hash01`, `rng`, `loopSin`).
- [ ] Loop: the last frame flows into frame 0.

## Higgsfield: stylized props and Happy Wan

### Connect Higgsfield to Claude
Either way works; use whichever one is connected:
- **Connector (MCP):** add the Higgsfield connector to Claude from Higgsfield's MCP link, click Connect, then
  Authorize. Claude then calls the Higgsfield tools directly (images, 3D models, video, Happy Wan).
- **CLI (Claude Code in a terminal):** install it with
  `curl -fsSL https://raw.githubusercontent.com/higgsfield-ai/cli/main/install.sh | sh`, then sign in once with
  `higgsfield auth login`.

Before every generation check the parameters and the price (CLI: `higgsfield model get <model> --json` and
`higgsfield generate cost <model> ...` with the same flags; connector: its model and cost tools), tell the user the
price, and only then generate. Long CLI jobs: add `--wait --wait-timeout 30m --json`. If the wait times out, the job is
usually still running: check it with `higgsfield generate get <job id> --json` instead of generating again.

### 3D props (GLB) in this style
Two steps give the most control over the look: a concept image on white, then image to 3D.
1. Concept (0.5 credits): `higgsfield generate create gpt_image_2_5 --prompt "<prompt>" --aspect_ratio 1:1 --quality
   medium --resolution 1k --wait --json`. Prompt: "A single stylized hand-painted fantasy game asset on a plain white
   background: <the object, its shapes and materials, chunky exaggerated proportions>. Painterly textures, soft even
   lighting, clean silhouette, three-quarter view, the whole object in frame, no ground, no shadow, no text, no logo."
   Examples for the object part:
   - "a round stone watchtower, slightly tapered, warm cream sandstone blocks with soft painted highlights and lavender
     shadows, a wooden balcony ring with timber brackets near the top, small arched windows with warm light, a tall
     conical blue-slate tiled roof with a gentle curve and a small gold finial, a mossy stone base"
   - "a closed treasure chest, warm red-brown wooden planks with painted grain, a rounded barrel-shaped lid, thick gold
     bands and corner brackets with round rivets, a large ornate gold lock plate, a clear dark seam between lid and body"
   - more that fit: a stone shrine with a bell, a wooden signpost, a windmill, a market stall, a crystal-topped staff,
     a potion bottle, an airship. One object per generation, no people, no brands.
2. Image to 3D (9 credits): `higgsfield generate create tripo_h3_1_image_to_3d --image-references concept.png --pbr
   false --texture_alignment original_image --face_limit 120000 --wait --wait-timeout 30m --json`. `--pbr false` keeps
   the painted colour map (the kit's paint material does the shading). Results are ~3-5 MB with one 2048 px colour
   map; use them as delivered (skip draco/meshopt: the kit's loader has no decoders).
3. Load and place: list the URL in `<AssetGate glbs={[staticFile('tower.glb')]}>`, then
   `<Prop url={staticFile('tower.glb')} height={19} position={[-8, 0, -8]} rotation={[0, 0.5, 0]} paint={{brush: 0.06, rim: 0.55}} />`.
   `height` = world units; the model is re-shaded with the paint material so it matches the code-drawn world. For a
   chest that opens, cut the geometry with `splitAtHeight(geo, y)` and hinge the top part at its back edge.

### Happy Wan: animate your own scene
Use the scene as the reference: you choose the two camera views, Happy Wan makes the flight between them.
1. Add a prop to the composition that freezes one moment and one camera pose and hides the UI and film layer, e.g.
   `hw?: 'start' | 'end'` mapping to `{t, pose}`. Pick a START (low, beside the island, the waterfall in view) and an
   END (high over the island) with the same light and the same lit props.
2. Render both full size: `npx remotion still src/index.ts <CompId> start.png --props='{"hw":"start"}' --scale=1 --gl=angle`
   (same for `end`), save as JPEG (~300-400 KB each).
3. Check the price: `higgsfield generate cost happy_wan --prompt "<prompt>" --start-image start.jpg --end-image end.jpg
   --duration 5 --resolution 1080p --aspect_ratio 16:9 --generate_audio false`, tell the user, then generate with the
   same flags plus `--wait --wait-timeout 30m --json` and download the result.
   Prompt = the camera move + what is seen + the look, e.g. "Smooth, slow cinematic drone flight through a stylized
   hand-painted fantasy game world at golden hour. The camera starts low beside a floating grassy island with a
   waterfall pouring off its cliff into a sea of pink clouds, then cranes up and glides forward over the island,
   revealing a round stone watchtower with a blue slate roof, winding dirt paths, a glowing blue rune circle ringed by
   standing stones and cyan crystals, and three stone braziers burning on small floating islets. Gentle cloud drift,
   softly flickering flames, warm coral sky, lavender mountains, soft painterly light. Consistent stylized 3D game art,
   steady camera, no people, no text."
4. Show it as a comparison beat: the START and END stills as two framed cards with labels, the END card fades, the
   START card grows into the big frame and the clip plays in it from its first frame (which is the START still, so the
   switch is invisible), with a small "ANIMATED WITH HAPPY WAN" tag:

```tsx
import {Img, Sequence, staticFile} from 'remotion';
import {Video} from '@remotion/media';
// inside the growing card (w x h), clipped with overflow: hidden. playFrom = when the card has grown (seconds); the
// speed makes the clip (5.04 s) reach its END frame as the beat fades out, whatever the beat's length
const rate = 5.04 / (TL.end('hw') + 0.05 - playFrom);
<Img src={staticFile('hw-start.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
<Sequence from={Math.round(playFrom * FPS)} layout="none">
  <Video src={staticFile('happywan.mp4')} muted playbackRate={rate} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
</Sequence>
```
With a 6 s beat and the card grown 2.55 s in, the rate is about 1.44.

### Costs (credits, measured; prices change, always run `generate cost` first)
| what | model | credits |
|---|---|---|
| a concept image for a prop (1:1, medium, 1k) | `gpt_image_2_5` | 0.5 |
| a stylized prop (GLB, colour map) | `tripo_h3_1_image_to_3d` | 9 |
| Happy Wan, 5 s, 16:9 | `happy_wan` 720p / 1080p | 10 / 20 |

A piece with two props and one 1080p Happy Wan clip costs about 39 credits.
