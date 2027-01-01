---
name: case-file-3d
description: >-
  Realistic 3D true-crime, police and history documentary scenes in Remotion (three.js): a case file or old book on a
  walnut detective desk at night that really opens (hinged cover, curling page turns), with typed text, photos, maps,
  stamps, redaction bars and red pen drawn on its pages; one warm desk lamp, moonlight through blinds, shallow depth of
  field with focus racks, soft bloom, a warm film grade, film grain and a faint print texture. Use it when the user wants
  a crime documentary, police file, cold case, true crime, detective desk, case file, evidence board feel, "3D book that
  opens", archive or history documents, realistic 3D renders for a documentary, or wants to turn a script into cinematic
  case-file scenes, with or without a talking-head webcam. Also covers making realistic 3D props (GLB) with Higgsfield
  and animating a START frame into an END frame of your own scene with Happy Wan.
---

# Case File 3D

A dark desk at night, one warm lamp, a case file that opens. Everything that carries information is written, typed,
stamped or pinned onto real-looking paper inside the 3D scene, and a slow, shallow-focus camera walks the viewer through
it like a documentary: the cover swings open, photos rack into focus, a page curls over, a timeline types itself out, a
stamp slams down. 2D titles are rare, short and serif.

## The look
- **Stage:** a procedural walnut desk (planks, fine grain, pores; bump in R, roughness in G), a green banker's lamp with
  a warm spot (`#FFC98A`, soft VSM shadows, wide penumbra), cool moonlight through blinds (`#6E7C99`, a slatted light
  cookie that lays stripes across the desk), a few dust motes drifting slowly in the lamp beam.
- **Hero object:** a manila case file (`#D9C08F`) with a hinged cover, cloth spine and loose pages that curl when they
  turn. Pages are canvas textures: aged paper, typed text, instant photos, maps, stamps, redaction bars, red pen.
- **Palette:** black `#0B0907`, walnut `#3B2A1E`, manila `#D9C08F`, paper `#EFE6D2`, ink `#1C1915`, stamp red
  `#B3261E`, lamp `#FFC98A`, moonlight `#6E7C99`, title cream `#F2E8D5`.
- **Type:** Playfair Display 700 (titles) and 400 italic (subtitles); Special Elite (typewriter) for everything on paper,
  typed letter by letter with a blinking caret and slightly uneven ink.
- **Lens and finish:** depth of field that racks between objects, gentle bloom, warm S-curve grade with a split tone, a
  vignette, film grain (baked tiles, 25 fps) and a faint static print texture (density mottle + paper fibres).
- **Motion:** slow dollies and cranes on monotone cubic keys; holds keep drifting. Page turns get two ghost copies;
  only a rare fast move gets directional blur. A stamp lands in 4 frames with a 2 px decaying shake. No spins, no whips
  by default, nothing bounces.
- **Titles:** few words, cream serif lower thirds that rise out of a mask while their letter spacing settles, over a
  soft scrim. Exit: fade with a small lift.
- **Props:** realistic GLB models (magnifying glass, pocket watch, ...) made with Higgsfield, and optionally a Happy Wan
  clip, generated from two frames of your own scene, playing on a print lying on the desk.

## Setup
1. New project: `npx create-video@latest --blank` (or use the user's Remotion 4 project).
2. `npx remotion add @remotion/three @remotion/google-fonts @remotion/layout-utils` (matches your Remotion version), then
   `npm i three@0.186 @react-three/fiber@9` and `npm i -D @types/three@0.186`.
3. In `remotion.config.ts` add `Config.setChromiumOpenGlRenderer('angle');` and pass `--gl=angle` to `npx remotion
   still` / `render` (the 3D needs the GPU path). In `tsconfig.json` use `"lib": ["DOM", "ES2022"]`.
4. Put the kit below in `src/case-file-3d/kit/` (keep the file names: they import each other). Fonts load at module
   level in `theme.ts`; `fontsReady()` resolves when they can be drawn into canvases.
5. Composition: 1920x1080, 50 fps, duration = the sum of the beats. Images, GLBs and clip frames go in `public/` and
   are loaded with `staticFile()`.

## The kit
`timing.ts` beats, easing, keyed tracks, seeded hash. `theme.ts` fonts, palette, webcam/full layout. `post.ts` the lens
(DOF, bloom, grade, motion blur). `Stage.tsx` camera rig, lights, desk, lamp, dust, environment. `CaseBook.tsx` the file
with cover, spine and curling pages. `paper.ts` paper, typewriter text, redactions, pen lines, stamps (canvas).
`assets.tsx` image + GLB loading that holds the frame until ready, and `Model` (auto-scaled GLB). `overlay.tsx` titles,
scrim and the film finish (grain + print texture).

#### `kit/timing.ts`
```ts
// Timing: beats -> frames, easing, and smooth keyed tracks (monotone cubic, no overshoot).
// Everything is a pure function of the frame (no clocks, no CSS animations).

export type Beat = {id: string; sec: number; onScreen: string};

/** The beat clock. All times are in SECONDS (abs = from frame 0). */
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
    /** first frame of a beat + its length in frames (for <Sequence>) */
    seq: (id: string) => ({from: Math.round(start(id) * fps), durationInFrames: Math.round(len(id) * fps)}),
  };
};
export type Timeline = ReturnType<typeof makeTimeline>;

// ---- easing -------------------------------------------------------------------------------------------------------
export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** 0..1 between a and b (seconds) */
export const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
/** cubic in-out: weighty starts and stops (covers, pages, camera) */
export const inOut = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const inOutSine = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(x));
export const outCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const inCubic = (x: number) => Math.pow(clamp01(x), 3);
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** an eased 0..1 from a to b (seconds) */
export const eased = (t: number, a: number, b: number, fn = inOut) => fn(ramp(t, a, b));

// ---- keyed tracks -------------------------------------------------------------------------------------------------
export type Key = {t: number; v: number[]; stop?: boolean};

/** Monotone cubic (Fritsch-Carlson) per component: smooth through every key, never overshoots, rests (zero speed) at
 *  the first and last key and at keys marked `stop`. Keys must be sorted by t. */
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

/** a deterministic hash -> 0..1 (for per-letter ink, dust seeds ...) */
export const hash01 = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};
```
#### `kit/theme.ts`
```ts
// Case File 3D: palette, fonts, layout. One warm lamp in a dark room; paper, manila, ink and stamp red.
import {useMemo} from 'react';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadElite} from '@remotion/google-fonts/SpecialElite';

const head = loadPlayfair('normal', {weights: ['700'], subsets: ['latin']});
const headItalic = loadPlayfair('italic', {weights: ['400'], subsets: ['latin']});
const typed = loadElite('normal', {weights: ['400'], subsets: ['latin']});

export const FONT = {
  /** Playfair Display 700 = headlines, printed form headers; italic 400 = subtitles */
  head: head.fontFamily,
  /** Special Elite = everything typed */
  type: typed.fontFamily,
};
/** resolves when every font is ready to draw on a canvas */
export const fontsReady = () =>
  Promise.all([head.waitUntilDone(), headItalic.waitUntilDone(), typed.waitUntilDone()]).then(() =>
    Promise.all([document.fonts.load(`700 64px "${FONT.head}"`), document.fonts.load(`italic 400 64px "${FONT.head}"`), document.fonts.load(`400 64px "${FONT.type}"`)]),
  );

export const C = {
  lamp: '#FFC98A', // warm key (desk lamp)
  window: '#6E7C99', // cool fill (moonlight through blinds)
  black: '#0B0907', // deep blacks
  walnut: '#3B2A1E',
  manila: '#D9C08F',
  paper: '#EFE6D2',
  ink: '#1C1915',
  stamp: '#B3261E',
  cream: '#F2E8D5', // 2D titles on the dark frame
};

/** Webcam layout: the webcam card sits at x 1520-1880, y 40-490 -> content centres on x = 760 and the 3D picture shifts left
 *  by 200 px (a real lens shift, see Stage). Full layout: centre 960. */
export const useLayout = (webcam: boolean) =>
  useMemo(
    () => ({
      webcam,
      cx: webcam ? 760 : 960,
      /** screen shift of the 3D picture (px, negative = left) */
      lensDx: webcam ? -200 : 0,
      /** a little tighter framing when the whole frame is ours */
      zoom: webcam ? 1 : 0.9,
      safeLeft: 96,
      safeRight: webcam ? 1424 : 1824,
    }),
    [webcam],
  );
export type Layout = ReturnType<typeof useLayout>;
```
#### `kit/post.ts`
```ts
// The lens + film finish: scene -> depth of field (focus in metres) -> bloom (lamp only, high threshold) -> tone map
// (Neutral: paper and photos keep their colours) -> grade in display space (S-curve, warm highlights / cool shadows,
// vignette, directional blur for fast camera moves, fade). Deterministic: no noise, no time uniforms. Film grain is a
// 2D overlay (overlay.tsx), never a per-frame shader noise.
import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {FullScreenQuad, Pass} from 'three/examples/jsm/postprocessing/Pass.js';

export type Look = {
  /** metres from the camera to the sharp plane */
  focus: number;
  /** blur strength: circle of confusion in px (at 1080p) = blur * |z - focus| / z, capped at 18 px */
  blur: number;
  /** 0..1 to black */
  fade: number;
  /** directional blur in px (at 1080p): [dx, dy] of the picture's motion this frame (0 when slow) */
  motion: [number, number];
  /** vignette centre x in 0..1 (the content centre) */
  vx: number;
};

const DOF_FRAG = /* glsl */ `
#include <packing>
uniform sampler2D tDiffuse; uniform sampler2D tDepth;
uniform float near; uniform float far; uniform float focus; uniform float kBlur; uniform float maxR; uniform vec2 texel;
varying vec2 vUv;
float viewZ(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, near, far); }
float coc(vec2 uv){ float z = viewZ(uv); return min(maxR, kBlur * abs(z - focus) / max(z, 1e-4)); }
void main(){
  vec4 c0 = texture2D(tDiffuse, vUv);
  float cc = coc(vUv);
  if (cc < 0.5) { gl_FragColor = c0; return; }
  vec3 acc = c0.rgb; float ws = 1.0;
  for (int i = 0; i < 48; i++) {
    float fi = float(i);
    float a = fi * 2.39996323;
    float r = sqrt((fi + 0.5) / 48.0) * cc;
    vec2 uv2 = vUv + vec2(cos(a), sin(a)) * r * texel;
    // a tap only counts as far as its own blur reaches (a sharp subject never smears into the blur behind it)
    float w = clamp(coc(uv2) - r + 1.0, 0.0, 1.0);
    acc += texture2D(tDiffuse, uv2).rgb * w; ws += w;
  }
  gl_FragColor = vec4(acc / ws, c0.a);
}`;

const GRADE_FRAG = /* glsl */ `
uniform sampler2D tDiffuse; uniform vec2 texel; uniform vec2 motion; uniform float fade; uniform float vx;
varying vec2 vUv;
vec3 tex(vec2 uv){ return texture2D(tDiffuse, uv).rgb; }
void main(){
  vec3 c;
  float ml = length(motion);
  if (ml > 0.75) {
    vec3 a = vec3(0.0);
    for (int i = 0; i < 24; i++) { float t = float(i) / 23.0 - 0.5; a += tex(vUv + motion * t * texel); }
    c = a / 24.0;
  } else c = tex(vUv);
  // gentle filmic S-curve around mid grey, blacks lifted to a warm near-black
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.35);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(c, c * vec3(1.04, 1.0, 0.93), smoothstep(0.35, 0.95, l));
  c = mix(c, c * vec3(0.92, 1.0, 1.1), 1.0 - smoothstep(0.02, 0.3, l));
  c = c * 0.965 + vec3(0.043, 0.035, 0.028) * (1.0 - c);
  vec2 d = (vUv - vec2(vx, 0.5)) * vec2(1.0, 0.62);
  c *= 1.0 - 0.55 * smoothstep(0.18, 0.72, length(d));
  c *= 1.0 - fade;
  gl_FragColor = vec4(c, 1.0);
}`;

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

class DofPass extends Pass {
  mat = new THREE.ShaderMaterial({
    uniforms: {tDiffuse: {value: null}, tDepth: {value: null}, near: {value: 0.02}, far: {value: 20}, focus: {value: 1}, kBlur: {value: 0}, maxR: {value: 18}, texel: {value: new THREE.Vector2()}},
    vertexShader: VERT,
    fragmentShader: DOF_FRAG,
    depthTest: false,
    depthWrite: false,
  });
  quad = new FullScreenQuad(this.mat);
  render(r: THREE.WebGLRenderer, write: THREE.WebGLRenderTarget, read: THREE.WebGLRenderTarget) {
    this.mat.uniforms.tDiffuse.value = read.texture;
    this.mat.uniforms.tDepth.value = read.depthTexture;
    r.setRenderTarget(this.renderToScreen ? null : write);
    this.quad.render(r);
  }
  dispose() {
    this.mat.dispose();
    this.quad.dispose();
  }
}

/** build the chain for a renderer / scene / camera; call render(look) once per frame */
export const makePost = (gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) => {
  const size = gl.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, {type: THREE.HalfFloatType, samples: 4});
  rt.depthTexture = new THREE.DepthTexture(size.x, size.y);
  rt.depthTexture.type = THREE.UnsignedIntType;
  const composer = new EffectComposer(gl, rt);
  composer.setPixelRatio(1);
  const dof = new DofPass();
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.42, 0.55, 1.6);
  const grade = new ShaderPass({uniforms: {tDiffuse: {value: null}, texel: {value: new THREE.Vector2()}, motion: {value: new THREE.Vector2()}, fade: {value: 0}, vx: {value: 0.5}}, vertexShader: VERT, fragmentShader: GRADE_FRAG});
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(dof);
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
    const cam = camera as THREE.PerspectiveCamera;
    const u = dof.mat.uniforms;
    u.near.value = cam.near;
    u.far.value = cam.far;
    u.focus.value = look.focus;
    u.kBlur.value = look.blur * k;
    u.maxR.value = 18 * k;
    u.texel.value.set(1 / size.x, 1 / size.y);
    dof.enabled = look.blur > 0.01;
    const g = grade.uniforms;
    g.texel.value.set(1 / size.x, 1 / size.y);
    g.motion.value.set(look.motion[0] * k, -look.motion[1] * k);
    g.fade.value = look.fade;
    g.vx.value = look.vx;
    // the same start on every draw, whatever passes are on (deterministic ping-pong)
    composer.readBuffer = composer.renderTarget2;
    composer.writeBuffer = composer.renderTarget1;
    composer.render();
  };
  const dispose = () => {
    dof.dispose();
    bloom.dispose();
    grade.dispose();
    composer.dispose();
    rt.depthTexture?.dispose();
    rt.dispose();
  };
  return {render, dispose};
};
```
#### `kit/Stage.tsx`
```tsx
// The detective desk at night: one ThreeCanvas holding the camera rig (lens shift for the webcam layout), a code-built
// banker's lamp (the warm key, VSM soft shadows), moonlight through window blinds (the cool fill), a walnut desk, slow
// dust in the beam, dark reflections, and the lens/film chain (post.ts). Units: metres, desk top at y = 0.
import React, {useLayoutEffect, useMemo, useEffect} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {makePost, type Look} from './post';
import {C} from './theme';
import {hash01} from './timing';

export type V3 = [number, number, number];
/** camera = orbit around a target: distance (m), azimuth / elevation (deg, az 0 = from the front +z, el 90 = top-down) */
export type Pose = {target: V3; dist: number; az: number; el: number; fov: number; roll?: number};
export const poseVec = (p: Pose) => [p.target[0], p.target[1], p.target[2], Math.log(p.dist), p.az, p.el, p.fov, p.roll ?? 0];
export const vecPose = (v: number[]): Pose => ({target: [v[0], v[1], v[2]], dist: Math.exp(v[3]), az: v[4], el: v[5], fov: v[6], roll: v[7]});

const D2R = Math.PI / 180;
/** camera basis from a pose (well defined top-down too: right stays horizontal) */
export const poseBasis = (p: Pose) => {
  const az = p.az * D2R;
  const el = p.el * D2R;
  const dir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  const pos = new THREE.Vector3(...p.target).addScaledVector(dir, p.dist);
  const f = dir.clone().negate();
  const r = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az));
  const u = new THREE.Vector3().crossVectors(r, f);
  const roll = (p.roll ?? 0) * D2R;
  if (roll) {
    r.applyAxisAngle(f, roll);
    u.applyAxisAngle(f, roll);
  }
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

const Rig: React.FC<{pose: Pose; lensDx: number; shake: [number, number]}> = ({pose, lensDx, shake}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    const {pos, r, u, f} = poseBasis(pose);
    c.position.copy(pos);
    c.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, u, f.clone().negate()));
    c.fov = pose.fov;
    c.near = 0.02;
    c.far = 20;
    c.setViewOffset(1920, 1080, -lensDx - shake[0], -shake[1], 1920, 1080);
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

// ---- the lamp ------------------------------------------------------------------------------------------------------
export const LAMP = {base: [-0.44, 0, -0.36] as V3, yaw: 0.5, head: [-0.3, 0.34, -0.22] as V3, aim: [0.12, 0, 0.0] as V3};
const brass = () => new THREE.MeshStandardMaterial({color: '#B08A4E', metalness: 1, roughness: 0.32});
/** a brass rod from a to b */
const Rod: React.FC<{a: V3; b: V3; r: number; mat: THREE.Material}> = ({a, b, r, mat}) => {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} material={mat} castShadow>
      <cylinderGeometry args={[r, r, d.length(), 16]} />
    </mesh>
  );
};
/** a banker's lamp: brass base + stem, green glass shade; `on` 0..1 lights the bulb, the shade's inside and the key */
export const Lamp: React.FC<{on: number}> = ({on}) => {
  const m = useMemo(() => {
    const shade = new THREE.MeshPhysicalMaterial({color: '#0F4A2E', roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.FrontSide});
    const inner = new THREE.MeshStandardMaterial({color: '#E9DDC4', roughness: 0.6, side: THREE.BackSide, emissive: new THREE.Color('#FFD9A8')});
    const bulb = new THREE.MeshStandardMaterial({color: '#FFF4E0', emissive: new THREE.Color('#FFE2B8')});
    const base = new THREE.LatheGeometry([0, 0.075, 0.078, 0.074, 0.06, 0.03, 0.016, 0.012].map((r, i) => new THREE.Vector2(r, [0, 0, 0.006, 0.014, 0.022, 0.03, 0.04, 0.05][i])), 48);
    // a half cylinder over the top (open underneath), its axis along x after the z turn
    const shadeGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.25, 48, 1, true, 0, Math.PI);
    return {shade, inner, bulb, brass: brass(), base, shadeGeo};
  }, []);
  useEffect(() => () => Object.values(m).forEach((x) => (x as {dispose: () => void}).dispose()), [m]);
  m.inner.emissiveIntensity = 0.7 * on;
  m.bulb.emissiveIntensity = 7 * on;
  const [hx, hy, hz] = LAMP.head;
  const [bx, , bz] = LAMP.base;
  const top = hy + 0.11;
  return (
    <group>
      <group position={[bx, 0, bz]}>
        <mesh geometry={m.base} material={m.brass} castShadow receiveShadow />
      </group>
      <Rod a={[bx, 0.045, bz]} b={[bx, top, bz]} r={0.0075} mat={m.brass} />
      <Rod a={[bx, top, bz]} b={[hx, top, hz]} r={0.006} mat={m.brass} />
      <Rod a={[hx, top, hz]} b={[hx, hy + 0.066, hz]} r={0.005} mat={m.brass} />
      <group position={[hx, hy, hz]} rotation={[0, LAMP.yaw, 0]}>
        <group rotation={[0, 0, Math.PI / 2]}>
          <mesh geometry={m.shadeGeo} material={m.shade} castShadow />
          <mesh geometry={m.shadeGeo} material={m.inner} scale={0.985} />
        </group>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.126, 0, 0]} rotation={[0, (s * Math.PI) / 2, 0]} material={m.brass} castShadow>
            <circleGeometry args={[0.07, 32, 0, Math.PI]} />
          </mesh>
        ))}
        <mesh position={[0, -0.012, 0]} material={m.bulb}>
          <sphereGeometry args={[0.022, 24, 16]} />
        </mesh>
        {/* pull chain */}
        {Array.from({length: 9}, (_, i) => (
          <mesh key={i} position={[0.07, -0.02 - i * 0.0085, 0.05]} material={m.brass}>
            <sphereGeometry args={[0.0028, 8, 6]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** the key light under the shade (warm, soft VSM shadows) + a very soft light cone */
export const LampLight: React.FC<{on: number}> = ({on}) => {
  const light = useMemo(() => {
    const l = new THREE.SpotLight(C.lamp, 0, 3.5, 1.2, 1, 2);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    l.shadow.camera.near = 0.05;
    l.shadow.camera.far = 2.5;
    l.shadow.radius = 9;
    l.shadow.blurSamples = 20;
    l.shadow.bias = -0.0004;
    l.shadow.normalBias = 0.0015;
    l.shadow.camera.layers.enableAll();
    return l;
  }, []);
  const target = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => () => light.dispose(), [light]);
  light.intensity = 0.95 * on;
  light.target = target;
  return (
    <>
      <primitive object={light} position={[LAMP.head[0], LAMP.head[1] - 0.03, LAMP.head[2]]} />
      <primitive object={target} position={LAMP.aim} />
    </>
  );
};

/** a soft warm fill over a prop that sits outside the lamp's pool, faded in only while the camera studies it */
export const InspectLight: React.FC<{k: number; at: V3}> = ({k, at}) => {
  const light = useMemo(() => new THREE.SpotLight(C.lamp, 0, 2.4, 0.62, 1, 2), []);
  const target = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => () => light.dispose(), [light]);
  light.intensity = 2.4 * k; // stays mounted at 0 so the light count (and the shaders) never change
  light.target = target;
  return (
    <>
      <primitive object={light} position={[at[0] - 0.16, 0.5, at[2] + 0.1]} />
      <primitive object={target} position={at} />
    </>
  );
};

// ---- moonlight through blinds --------------------------------------------------------------------------------------
const blinds = () => {
  // a window with many thin slats: soft bright bands inside a soft-edged frame
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000';
  g.fillRect(0, 0, S, S);
  g.filter = 'blur(6px)';
  const N = 34;
  for (let i = 0; i < N; i++) {
    g.fillStyle = '#fff';
    g.fillRect(150, 120 + (i * (S - 240)) / N, S - 300, ((S - 240) / N) * 0.55);
  }
  g.filter = 'none';
  // fade towards the window frame
  const v = g.createRadialGradient(S / 2, S / 2, S * 0.2, S / 2, S / 2, S * 0.52);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = v;
  g.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
export const Moonlight: React.FC<{k?: number}> = ({k = 1}) => {
  const light = useMemo(() => {
    const l = new THREE.SpotLight(C.window, 0, 8, 0.5, 0.2, 0);
    l.castShadow = true;
    l.shadow.mapSize.set(1024, 1024);
    l.shadow.radius = 5;
    l.shadow.blurSamples = 12;
    l.shadow.bias = -0.0006;
    l.shadow.normalBias = 0.003;
    l.map = blinds();
    return l;
  }, []);
  const target = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => () => light.dispose(), [light]);
  light.intensity = 3.6 * k;
  light.target = target;
  return (
    <>
      <primitive object={light} position={[1.5, 1.5, -1.5]} />
      <primitive object={target} position={[0.05, 0, -0.1]} />
      <hemisphereLight args={['#2B3A4C', '#0B0907', 0.12 * k]} />
    </>
  );
};

// ---- walnut desk ---------------------------------------------------------------------------------------------------
/** a varnished walnut top: planks along x, fine meandering grain lines, pores; colour + height (bump/roughness).
 *  The canvases are made once per page load (they take a moment) and tile seamlessly. */
let WALNUT: {col: HTMLCanvasElement; hgt: HTMLCanvasElement} | null = null;
const walnutCanvases = () => {
  if (WALNUT) return WALNUT;
  const W = 2048;
  const H = 1024;
  const col = document.createElement('canvas');
  col.width = W;
  col.height = H;
  const hgt = document.createElement('canvas');
  hgt.width = W;
  hgt.height = H;
  const gc = col.getContext('2d')!;
  const gh = hgt.getContext('2d')!;
  const ic = gc.createImageData(W, H);
  const ih = gh.createImageData(W, H);
  const T = new Float32Array(256 * 256).map((_, i) => hash01(i * 1.618 + 7));
  // value noise whose x lattice wraps every n cells (seamless along the tile)
  const vn = (x: number, y: number, n: number) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const at = (a: number, b: number) => T[((b & 255) << 8) | (((a % n) + n) % n)];
    const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
    const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
    return a + (b - a) * sy;
  };
  const PLANKS = 4;
  for (let y = 0; y < H; y++) {
    const fy = (y / H) * PLANKS;
    const plank = Math.floor(fy);
    const ly = fy - plank;
    const tone = 0.88 + 0.24 * hash01(plank * 9.7 + 1);
    for (let x = 0; x < W; x++) {
      const u = x / W;
      // grain lines meander slowly along the plank
      const warp = 1.9 * vn(u * 6, ly * 2.5 + plank * 17, 6) + 0.7 * vn(u * 24, ly * 7 + plank * 5, 24) + 0.25 * vn(u * 64, ly * 20, 64);
      const g = ly * 62 + warp * 3.1 + plank * 13.7;
      const f = g - Math.floor(g);
      const ringK = 0.55 + 0.45 * hash01(Math.floor(g) * 3.7 + plank * 101);
      const late = Math.pow(f, 5) * ringK; // a thin dark latewood line at the end of each ring
      const streak = vn(u * 220, y * 0.9, 220); // fine fibres along the grain
      const pore = hash01(Math.floor(x / 8) * 7.31 + y * 913.1) > 0.9965 ? 1 : 0;
      const seam = Math.min(ly, 1 - ly) * (H / PLANKS) < 1.6 ? 1 : 0;
      let v = tone * (1.02 - 0.42 * late) * (0.9 + 0.2 * streak) * (1 - 0.18 * pore);
      v *= seam ? 0.4 : 1;
      const i = (y * W + x) * 4;
      ic.data[i] = Math.min(255, 66 * v);
      ic.data[i + 1] = Math.min(255, 46 * v);
      ic.data[i + 2] = Math.min(255, 31 * v);
      ic.data[i + 3] = 255;
      // R = height (bump), G = roughness (pores and seams are rough, the varnish between them is satin)
      ih.data[i] = Math.round(255 * (0.62 - 0.12 * late - 0.25 * pore - 0.5 * seam));
      ih.data[i + 1] = Math.round(255 * (0.62 + 0.08 * late + 0.3 * pore + 0.35 * seam + 0.08 * (streak - 0.5)));
      ih.data[i + 2] = 0;
      ih.data[i + 3] = 255;
    }
  }
  gc.putImageData(ic, 0, 0);
  gh.putImageData(ih, 0, 0);
  WALNUT = {col, hgt};
  return WALNUT;
};
export const Desk: React.FC = () => {
  const mat = useMemo(() => {
    const {col, hgt} = walnutCanvases();
    const map = new THREE.CanvasTexture(col);
    map.colorSpace = THREE.SRGBColorSpace;
    const bump = new THREE.CanvasTexture(hgt);
    for (const t of [map, bump]) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(4, 8);
      t.anisotropy = 16;
    }
    return new THREE.MeshStandardMaterial({map, bumpMap: bump, bumpScale: 0.08, roughnessMap: bump, roughness: 0.78, metalness: 0});
  }, []);
  useEffect(
    () => () => {
      mat.map?.dispose();
      mat.bumpMap?.dispose();
      mat.dispose();
    },
    [mat],
  );
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat} receiveShadow>
      <planeGeometry args={[6.4, 6.4]} />
    </mesh>
  );
};

// ---- dust in the beam ----------------------------------------------------------------------------------------------
/** slow motes (few). `cycles` = whole loops over the showcase so frame 0 == the last frame */
export const Dust: React.FC<{t: number; total: number; on: number; n?: number}> = ({t, total, on, n = 28}) => {
  const {geo, mat} = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,255,255,0.35)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const mat = new THREE.PointsMaterial({size: 0.0055, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, sizeAttenuation: true});
    return {geo, mat};
  }, [n]);
  useEffect(
    () => () => {
      geo.dispose();
      mat.map?.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const col = geo.attributes.color as THREE.BufferAttribute;
  const ph = (t / total) * Math.PI * 2;
  const apex = new THREE.Vector3(...LAMP.head);
  const axis = new THREE.Vector3(...LAMP.aim).sub(apex).normalize();
  for (let i = 0; i < n; i++) {
    const a = hash01(i * 3.1);
    const b = hash01(i * 7.7);
    const c = hash01(i * 11.3);
    // each mote drifts on a slow closed loop (1 or 2 turns per showcase)
    const turns = 1 + (i % 2);
    const x = -0.2 + 0.42 * a + 0.03 * Math.sin(ph * turns + i);
    const y = 0.1 + 0.22 * b + 0.025 * Math.sin(ph * turns * 2 + i * 1.7);
    const z = -0.24 + 0.34 * c + 0.03 * Math.cos(ph * turns + i * 0.6);
    pos.setXYZ(i, x, y, z);
    // brightest inside the beam
    const v = new THREE.Vector3(x, y, z).sub(apex);
    const along = v.dot(axis);
    const off = v.clone().addScaledVector(axis, -along).length() / Math.max(0.05, along * Math.tan(0.8));
    const k = 0.45 * on * Math.max(0, 1 - off) * (0.35 + 0.65 * hash01(i * 5.9));
    col.setXYZ(i, 1.0 * k, 0.82 * k, 0.6 * k);
  }
  pos.needsUpdate = true;
  col.needsUpdate = true;
  return <points geometry={geo} material={mat} frustumCulled={false} />;
};

// ---- dark reflections (brass, glossy photos) -----------------------------------------------------------------------
const EnvMap: React.FC<{k: number}> = ({k}) => {
  const {gl, scene} = useThree();
  const env = useMemo(() => {
    const s = new THREE.Scene();
    const box = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), new THREE.MeshBasicMaterial({color: '#0a0806', side: THREE.BackSide}));
    s.add(box);
    const warm = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.2), new THREE.MeshBasicMaterial({color: new THREE.Color('#FFC98A').multiplyScalar(2.2), side: THREE.DoubleSide}));
    warm.position.set(-2.5, 2.4, -1.5);
    warm.lookAt(0, 0, 0);
    const cool = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.4), new THREE.MeshBasicMaterial({color: new THREE.Color('#5C7A99').multiplyScalar(0.9), side: THREE.DoubleSide}));
    cool.position.set(3.5, 1.8, -3);
    cool.lookAt(0, 0, 0);
    s.add(warm, cool);
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(s, 0.035);
    pm.dispose();
    box.geometry.dispose();
    return rt;
  }, [gl]);
  useEffect(() => () => env.dispose(), [env]);
  scene.environment = env.texture;
  scene.environmentIntensity = k;
  return null;
};

// ---- the stage -----------------------------------------------------------------------------------------------------
export const Stage: React.FC<{
  pose: Pose;
  look: Look;
  lensDx: number;
  shake?: [number, number];
  /** 0..1 lamp on */
  lamp: number;
  t: number;
  total: number;
  inspect?: {k: number; at: V3};
  children?: React.ReactNode;
}> = ({pose, look, lensDx, shake = [0, 0], lamp, inspect, t, total, children}) => (
  <ThreeCanvas
    width={1920}
    height={1080}
    shadows="variance"
    gl={{antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}}
    camera={{fov: pose.fov, near: 0.02, far: 20, position: [0, 1, 1]}}
    style={{position: 'absolute', left: 0, top: 0}}
  >
    <color attach="background" args={[C.black]} />
    <Rig pose={pose} lensDx={lensDx} shake={shake} />
    <PostFx look={look} />
    <ReleaseGL />
    <EnvMap k={0.06 + 0.5 * lamp} />
    <Moonlight k={1 - 0.62 * lamp} />
    <LampLight on={lamp} />
    {inspect ? <InspectLight k={inspect.k} at={inspect.at} /> : null}
    <Lamp on={lamp} />
    <Desk />
    <Dust t={t} total={total} on={lamp} />
    {children}
  </ThreeCanvas>
);
```
#### `kit/CaseBook.tsx`
```tsx
// The case-file book: a manila back board, a paper block, loose pages that flip with a curl, a hinged cover and a
// cloth spine. The spine (hinge) runs along z at x = 0; closed, the book lies over x 0..0.243; the cover swings up and
// over to the left (x < 0). Everything is a pure function of its props.
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {inOut, ramp} from './timing';

/** sizes in metres (a case file a little larger than letter size) */
export const BOOK = (() => {
  const W = 0.235; // page width (x)
  const H = 0.305; // page height (z)
  const BW = 0.243; // board width
  const BH = 0.313; // board height
  const T = 0.0025; // board thickness
  const stackTop = T + 0.0108;
  const pageY = stackTop + 0.0004; // the top loose page at rest
  const coverBottom = pageY + 0.0003;
  const coverTop = coverBottom + T;
  const h = coverTop / 2; // hinge height: the open cover lies flat on the desk
  return {W, H, BW, BH, T, stackTop, pageY, coverBottom, coverTop, h, x0: 0.004};
})();

/** angles for a page flip 0..1 (to the cover's angle): the free edge leads, the bound edge follows -> a curl */
export const flipAngles = (p: number, coverAngle = Math.PI) => ({
  root: coverAngle * inOut(ramp(p, 0.18, 1)),
  edge: coverAngle * inOut(ramp(p, 0, 0.82)),
});

const SEG = 48;
/** a page as a strip bent into a circular arc from its bound edge: root angle -> edge angle */
const usePageGeometry = () => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = (SEG + 1) * 2;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const uv = new Float32Array(n * 2);
    const idx: number[] = [];
    for (let i = 0; i <= SEG; i++) {
      uv.set([i / SEG, 1, i / SEG, 0], i * 4); // v = 1 at z = -H/2 (the top of the page seen from above)
      if (i < SEG) {
        const a = i * 2;
        const b = (i + 1) * 2;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  return geo;
};
const bendPage = (geo: THREE.BufferGeometry, root: number, edge: number, yoff: number) => {
  const {W, H, x0} = BOOK;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const nor = geo.attributes.normal as THREE.BufferAttribute;
  const k = (edge - root) / W;
  // the bound edge rides round the hinge with the root angle
  const rx = x0 * Math.cos(root) - yoff * Math.sin(root);
  const ry = x0 * Math.sin(root) + yoff * Math.cos(root);
  for (let i = 0; i <= SEG; i++) {
    const s = (i / SEG) * W;
    const phi = root + k * s;
    const x = Math.abs(k) < 1e-5 ? rx + s * Math.cos(root) : rx + (Math.sin(phi) - Math.sin(root)) / k;
    const y = Math.abs(k) < 1e-5 ? ry + s * Math.sin(root) : ry + (Math.cos(root) - Math.cos(phi)) / k;
    const nx = -Math.sin(phi);
    const ny = Math.cos(phi);
    pos.setXYZ(i * 2, x, y, -H / 2);
    pos.setXYZ(i * 2 + 1, x, y, H / 2);
    nor.setXYZ(i * 2, nx, ny, 0);
    nor.setXYZ(i * 2 + 1, nx, ny, 0);
  }
  pos.needsUpdate = true;
  nor.needsUpdate = true;
  geo.computeBoundingSphere();
};

export type PageSpec = {front: THREE.Texture; back: THREE.Texture; flip: number; ghosts?: number[]; frontRough?: THREE.Texture | null};

/** one loose page (front up on the right, back up on the left), optional ghost copies for the flip's motion blur */
const BOUNCE = '#FFE2B8';
const Page: React.FC<{spec: PageSpec; cover: number; yoff: number}> = ({spec, cover, yoff}) => {
  const geo = usePageGeometry();
  const ghostGeos = [usePageGeometry(), usePageGeometry()];
  const mats = useMemo(() => {
    const paper = {roughness: 0.82, metalness: 0};
    const front = new THREE.MeshStandardMaterial({...paper, side: THREE.FrontSide});
    const back = new THREE.MeshStandardMaterial({...paper, side: THREE.BackSide});
    // ghost copies a moment behind the page: front and back each keep their own print
    const ghost = [0, 1].map(() => ({
      front: new THREE.MeshStandardMaterial({...paper, side: THREE.FrontSide, transparent: true, depthWrite: false}),
      back: new THREE.MeshStandardMaterial({...paper, side: THREE.BackSide, transparent: true, depthWrite: false}),
    }));
    return {front, back, ghost};
  }, []);
  useEffect(() => () => [mats.front, mats.back, ...mats.ghost.flatMap((g) => [g.front, g.back])].forEach((m) => m.dispose()), [mats]);
  mats.front.map = spec.front;
  mats.front.roughnessMap = spec.frontRough ?? null;
  mats.back.map = spec.back;
  const a = flipAngles(spec.flip, cover);
  bendPage(geo, a.root, a.edge, yoff);
  // a standing page turns one side away from the lamp; the lit paper around it bounces warm light back onto it
  const bounce = 0.3 * Math.max(0, Math.sin((a.root + a.edge) / 2));
  for (const m of [mats.front, mats.back, ...mats.ghost.flatMap((g) => [g.front, g.back])]) {
    m.emissive.set(BOUNCE);
    m.emissiveMap = m === mats.front || m === mats.back ? m.map : m.side === THREE.FrontSide ? spec.front : spec.back;
    m.emissiveIntensity = bounce;
  }
  const ghosts = (spec.ghosts ?? []).slice(0, 2);
  const shown = ghosts.map((gp, i) => {
    const ga = flipAngles(gp, cover);
    bendPage(ghostGeos[i], ga.root, ga.edge, yoff);
    // only visible while the page really moves (they would just double the page when it slows down)
    const k = Math.min(1, Math.abs(a.edge - ga.edge) / 0.03) * (i === 0 ? 0.3 : 0.15);
    const g = mats.ghost[i];
    g.front.map = spec.front;
    g.back.map = spec.back;
    g.front.opacity = g.back.opacity = k;
    return k > 0.01;
  });
  const lying = spec.flip <= 0.001 || spec.flip >= 0.999;
  return (
    <group>
      <mesh geometry={geo} material={mats.front} castShadow={!lying} receiveShadow />
      <mesh geometry={geo} material={mats.back} castShadow={!lying} receiveShadow />
      {shown.map((on, i) =>
        on ? (
          <group key={i}>
            <mesh geometry={ghostGeos[i]} material={mats.ghost[i].front} />
            <mesh geometry={ghostGeos[i]} material={mats.ghost[i].back} />
          </group>
        ) : null,
      )}
    </group>
  );
};

/** cloth-bound board: a box for the edges and two printed faces */
const useBookMats = (coverOut: THREE.Texture, coverIn: THREE.Texture, edge: THREE.Texture | null) => {
  const m = useMemo(() => {
    const manila = new THREE.MeshStandardMaterial({color: '#B89A63', roughness: 0.85});
    const out = new THREE.MeshStandardMaterial({roughness: 0.78});
    const inn = new THREE.MeshStandardMaterial({roughness: 0.82});
    const cloth = new THREE.MeshStandardMaterial({color: '#3A2A1E', roughness: 0.95});
    const block = new THREE.MeshStandardMaterial({color: '#E6DCC6', roughness: 0.9});
    return {manila, out, inn, cloth, block};
  }, []);
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
  m.out.map = coverOut;
  m.inn.map = coverIn;
  m.block.map = edge;
  return m;
};

export const CaseBook: React.FC<{
  /** cover angle 0..1 (0 = closed, 1 = flat open to the left) */
  open: number;
  coverOut: THREE.Texture;
  coverIn: THREE.Texture;
  /** the page under all loose pages (top of the paper block) */
  under: THREE.Texture;
  /** loose pages, top first */
  pages: PageSpec[];
  /** fore-edge texture of the paper block (fine layered lines) */
  edge?: THREE.Texture | null;
  /** things lying on the LEFT side when open (in world coords at open = 1): they close with the cover */
  left?: React.ReactNode;
  position?: [number, number, number];
  rotationY?: number;
  children?: React.ReactNode;
}> = ({open, coverOut, coverIn, under, pages, edge = null, left, position = [0, 0, 0], rotationY = 0, children}) => {
  const {W, H, BW, BH, T, stackTop, pageY, coverBottom, h, x0} = BOOK;
  const m = useBookMats(coverOut, coverIn, edge);
  const angle = Math.PI * open;
  // the standing cover shows its inside to the room, away from the lamp: give it the same warm bounce as a page
  m.inn.emissive.set(BOUNCE);
  m.inn.emissiveMap = coverIn;
  m.inn.emissiveIntensity = 0.3 * Math.max(0, Math.sin(angle));
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* back board + paper block + the page under the loose ones */}
      <mesh position={[BW / 2, T / 2, 0]} material={m.manila} castShadow receiveShadow>
        <boxGeometry args={[BW, T, BH]} />
      </mesh>
      <mesh position={[x0 + W / 2, (T + stackTop) / 2, 0]} material={m.block} castShadow receiveShadow>
        <boxGeometry args={[W, stackTop - T, H]} />
      </mesh>
      <mesh position={[x0 + W / 2, stackTop + 0.0001, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial map={under} roughness={0.82} />
      </mesh>
      {/* everything that turns on the hinge */}
      <group position={[0, h, 0]}>
        {/* the spine rolls half as far as the cover: outside when closed, tucked under when open */}
        <group rotation={[0, 0, angle / 2]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={m.cloth} castShadow receiveShadow>
            <cylinderGeometry args={[h, h, BH, 32, 1, false, Math.PI, Math.PI]} />
          </mesh>
        </group>
        {pages.map((p, i) => (
          <Page key={i} spec={p} cover={angle} yoff={pageY - i * 0.00025 - h} />
        ))}
        <group rotation={[0, 0, angle]}>
          <group position={[BW / 2, coverBottom + T / 2 - h, 0]}>
            <mesh material={m.manila} castShadow receiveShadow>
              <boxGeometry args={[BW, T * 0.98, BH]} />
            </mesh>
            <mesh position={[0, T / 2 + 0.00005, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.out} castShadow receiveShadow>
              <planeGeometry args={[BW, BH]} />
            </mesh>
            {/* inside face, readable from above once the cover lies open */}
            <mesh position={[0, -T / 2 - 0.00005, 0]} rotation={[Math.PI / 2, 0, Math.PI]} material={m.inn} receiveShadow>
              <planeGeometry args={[BW, BH]} />
            </mesh>
          </group>
        </group>
        {/* things on the left side ride with the cover when it closes */}
        <group rotation={[0, 0, angle - Math.PI]}>
          <group position={[0, -h, 0]}>{left}</group>
        </group>
      </group>
      {children}
    </group>
  );
};
```
#### `kit/paper.ts`
```ts
// Paper + ink on canvas -> THREE textures. Typewriter text with per-letter ink, stamps, redaction bars, pen lines.
// Textures redraw only when their `state` string changes, so a page that is typing redraws once per new letter.
import * as THREE from 'three';
import {FONT, C} from './theme';
import {hash01, inOut, clamp01} from './timing';

type Entry = {canvas: HTMLCanvasElement; tex: THREE.CanvasTexture; state: string};
const TEX = new Map<string, Entry>();
const BASE = new Map<string, HTMLCanvasElement>();

export const makeCanvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/** A canvas texture keyed by `key`, redrawn whenever `state` changes. `mirror` = for a page's back side. */
export const useCanvasTexture = (key: string, w: number, h: number, state: string, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, mirror = false) => {
  let e = TEX.get(key);
  if (!e) {
    const canvas = makeCanvas(w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 16;
    if (mirror) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.repeat.x = -1;
      tex.offset.x = 1;
    }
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

/** a static layer drawn once (paper + printed parts), reused under the animated parts */
export const baseLayer = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
  let c = BASE.get(key);
  if (!c) {
    c = makeCanvas(w, h);
    draw(c.getContext('2d')!, w, h);
    BASE.set(key, c);
  }
  return c;
};

// ---- paper -------------------------------------------------------------------------------------------------------
let fiber: HTMLCanvasElement | null = null;
/** a 512 px fibre tile (soft blotches + fine specks), luminance around mid grey */
const fiberTile = () => {
  if (fiber) return fiber;
  const S = 512;
  fiber = makeCanvas(S, S);
  const g = fiber.getContext('2d')!;
  const im = g.createImageData(S, S);
  const cell = (x: number, y: number, k: number) => hash01(((x % k) + k) % k * 7919 + ((((y % k) + k) % k) * 104729) + k * 13);
  const vnoise = (x: number, y: number, k: number) => {
    const fx = (x / S) * k;
    const fy = (y / S) * k;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = fx - x0;
    const ty = fy - y0;
    const sx = tx * tx * (3 - 2 * tx);
    const sy = ty * ty * (3 - 2 * ty);
    const a = cell(x0, y0, k) + (cell(x0 + 1, y0, k) - cell(x0, y0, k)) * sx;
    const b = cell(x0, y0 + 1, k) + (cell(x0 + 1, y0 + 1, k) - cell(x0, y0 + 1, k)) * sx;
    return a + (b - a) * sy;
  };
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const n = 0.5 * vnoise(x, y, 8) + 0.3 * vnoise(x, y, 32) + 0.2 * hash01(x * 3.1 + y * 517.3);
      const v = Math.round(128 + (n - 0.5) * 70);
      const i = (y * S + x) * 4;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
      im.data[i + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  return fiber;
};

/** base colour + fibres + aged edges (+ optional stains) */
export const fillPaper = (g: CanvasRenderingContext2D, w: number, h: number, base: string, seed: number, age = 1) => {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  g.save();
  g.globalAlpha = 0.16;
  g.globalCompositeOperation = 'overlay';
  g.fillStyle = g.createPattern(fiberTile(), 'repeat')!;
  g.fillRect(0, 0, w, h);
  g.restore();
  // aged, slightly darker edges
  const edge = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.56);
  edge.addColorStop(0, 'rgba(90,60,30,0)');
  edge.addColorStop(1, `rgba(90,60,30,${0.22 * age})`);
  g.fillStyle = edge;
  g.fillRect(0, 0, w, h);
  // a few soft foxing spots
  for (let i = 0; i < 6; i++) {
    const x = hash01(seed + i * 3.7) * w;
    const y = hash01(seed + i * 9.1) * h;
    const r = (0.01 + 0.025 * hash01(seed + i * 1.3)) * w;
    const sp = g.createRadialGradient(x, y, 0, x, y, r);
    sp.addColorStop(0, `rgba(120,80,40,${0.07 * age})`);
    sp.addColorStop(1, 'rgba(120,80,40,0)');
    g.fillStyle = sp;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
};

/** a coffee ring stain */
export const coffeeRing = (g: CanvasRenderingContext2D, x: number, y: number, r: number, seed: number) => {
  g.save();
  for (let k = 0; k < 3; k++) {
    g.beginPath();
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const rr = r * (1 + 0.012 * Math.sin(a * 5 + seed) + 0.006 * k);
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.strokeStyle = `rgba(110,70,35,${0.16 - k * 0.04})`;
    g.lineWidth = r * (0.05 - k * 0.012);
    g.stroke();
  }
  g.restore();
};

// ---- typewriter ----------------------------------------------------------------------------------------------------
export type TypeOpts = {size: number; color?: string; spacing?: number; seed?: number; caret?: boolean; font?: string; weight?: number};
/** Typed text, `shown` letters of it (fractional = the caret waits). Per-letter ink, baseline and tilt variance. Returns
 *  the x after the last letter. Letters sit at the positions of the full string (measured once), so nothing shifts. */
export const typeText = (g: CanvasRenderingContext2D, text: string, x: number, y: number, shown: number, o: TypeOpts) => {
  const size = o.size;
  const seed = o.seed ?? 1;
  g.save();
  g.font = `${o.weight ?? 400} ${size}px "${o.font ?? FONT.type}"`;
  g.textBaseline = 'alphabetic';
  const sp = (o.spacing ?? 0) * size;
  const n = Math.min(text.length, Math.floor(shown));
  let cx = x;
  const xs: number[] = [];
  for (let i = 0; i < text.length; i++) {
    xs.push(cx);
    cx += g.measureText(text[i]).width + sp;
  }
  const ink = o.color ?? C.ink;
  for (let i = 0; i < n; i++) {
    const ch = text[i];
    if (ch === ' ') continue;
    const r = hash01(seed * 31.7 + i * 7.3);
    const r2 = hash01(seed * 11.1 + i * 3.9);
    g.save();
    g.translate(xs[i], y + (r2 - 0.5) * size * 0.045);
    g.rotate((r - 0.5) * 0.02);
    g.fillStyle = ink;
    g.globalAlpha = 0.74 + 0.26 * r2;
    g.fillText(ch, 0, 0);
    // a faint second strike on some keys (ink bleed)
    if (r > 0.82) {
      g.globalAlpha = 0.22;
      g.fillText(ch, size * 0.018, size * 0.01);
    }
    g.restore();
  }
  if (o.caret && n < text.length + 1) {
    const at = n < text.length ? xs[n] : cx;
    g.fillStyle = ink;
    g.globalAlpha = 0.85;
    g.fillRect(at + size * 0.04, y + size * 0.12, size * 0.5, size * 0.08);
  }
  g.restore();
  return cx;
};
/** letters typed at `cps` letters per second, `t` seconds after typing starts (-> pass to typeText as `shown`) */
export const typed = (t: number, cps = 21) => (t <= 0 ? 0 : t * cps);
/** a blinking caret, on/off every 0.3 s (deterministic) */
export const caretOn = (t: number) => Math.floor(t / 0.3) % 2 === 0;

// ---- marks ---------------------------------------------------------------------------------------------------------
/** a redaction bar wiping in from the left (k = 0..1), marker-like edges */
export const redaction = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, k: number, seed: number) => {
  const e = inOut(k);
  if (e <= 0) return;
  const ww = w * e;
  g.save();
  g.fillStyle = '#121010';
  g.beginPath();
  const steps = 24;
  g.moveTo(x, y + h * 0.08);
  for (let i = 0; i <= steps; i++) g.lineTo(x + (ww * i) / steps, y + h * (0.04 + 0.06 * hash01(seed + i)));
  for (let i = steps; i >= 0; i--) g.lineTo(x + (ww * i) / steps, y + h * (0.94 + 0.05 * hash01(seed + 40 + i)));
  g.closePath();
  g.fill();
  g.restore();
};

/** a pen line along points, drawn to fraction k (sampled at fixed steps: nothing wiggles while it grows) */
export const penLine = (g: CanvasRenderingContext2D, pts: [number, number][], k: number, width: number, color: string, seed: number) => {
  if (k <= 0 || pts.length < 2) return;
  const seg: number[] = [0];
  for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = seg[seg.length - 1];
  const STEP = 3;
  const upto = total * clamp01(k);
  const at = (d: number): [number, number] => {
    let i = 1;
    while (i < seg.length - 1 && seg[i] < d) i++;
    const f = (d - seg[i - 1]) / Math.max(1e-6, seg[i] - seg[i - 1]);
    const wob = Math.sin(d * 0.021 + seed) * width * 0.35;
    const dx = pts[i][0] - pts[i - 1][0];
    const dy = pts[i][1] - pts[i - 1][1];
    const l = Math.hypot(dx, dy) || 1;
    return [pts[i - 1][0] + dx * f - (dy / l) * wob, pts[i - 1][1] + dy * f + (dx / l) * wob];
  };
  g.save();
  g.strokeStyle = color;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.lineWidth = width;
  g.globalAlpha = 0.9;
  g.beginPath();
  const p0 = at(0);
  g.moveTo(p0[0], p0[1]);
  for (let d = STEP; d < upto; d += STEP) {
    const p = at(d);
    g.lineTo(p[0], p[1]);
  }
  const pe = at(upto);
  g.lineTo(pe[0], pe[1]);
  g.stroke();
  g.restore();
};

/** a rubber stamp on its own transparent canvas (ink with worn gaps) */
export const stampCanvas = (text: string, w: number, h: number, seed: number) => {
  const c = makeCanvas(w, h);
  const g = c.getContext('2d')!;
  g.strokeStyle = C.stamp;
  g.fillStyle = C.stamp;
  const b = h * 0.07;
  g.lineWidth = b;
  g.strokeRect(b, b, w - 2 * b, h - 2 * b);
  g.lineWidth = b * 0.35;
  g.strokeRect(b * 2.3, b * 2.3, w - 4.6 * b, h - 4.6 * b);
  g.font = `400 ${h * 0.5}px "${FONT.type}"`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const tw = g.measureText(text).width;
  const sx = Math.min(1, (w - 7 * b) / tw);
  g.save();
  g.translate(w / 2, h * 0.53);
  g.scale(sx, 1);
  // a heavier stamp letter: the typed font drawn a few times
  for (let i = 0; i < 4; i++) g.fillText(text, (i - 1.5) * h * 0.006, 0);
  g.restore();
  // worn ink: knock out specks and streaks
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 900; i++) {
    const x = hash01(seed + i * 1.37) * w;
    const y = hash01(seed + i * 2.71) * h;
    const r = (0.6 + 2.6 * Math.pow(hash01(seed + i * 5.3), 3)) * (h / 260);
    g.globalAlpha = 0.35 + 0.65 * hash01(seed + i * 0.77);
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 0.18;
  for (let i = 0; i < 14; i++) {
    const y = hash01(seed + 300 + i) * h;
    g.fillRect(0, y, w, (0.5 + hash01(seed + 400 + i)) * (h / 120));
  }
  return c;
};
```
#### `kit/assets.tsx`
```tsx
// Loading: fonts + images + Higgsfield GLBs, once per url. The frame is held (delayRender) until everything is loaded
// AND drawn, so no frame ever misses a texture or a model. A missing required file stops the render with its url.
import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {useThree} from '@react-three/fiber';
import {cancelRender, continueRender, delayRender} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader, type GLTF} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {fontsReady} from './theme';
import type {V3} from './Stage';

const IMG = new Map<string, HTMLImageElement | null>();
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
const loadImage = (url: string, optional: boolean) =>
  once('img:' + url, () =>
    new Promise<void>((res, rej) => {
      const im = new Image();
      im.onload = () => {
        IMG.set(url, im);
        res();
      };
      im.onerror = () => {
        if (optional) {
          IMG.set(url, null);
          res();
        } else rej(new Error(`case-file-3d: missing image ${url}`));
      };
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
        m.castShadow = true;
        m.receiveShadow = true;
        const mt = m.material as THREE.MeshStandardMaterial;
        for (const t of [mt.map, mt.normalMap, mt.roughnessMap, mt.metalnessMap]) if (t) t.anisotropy = 8;
      });
      GLB.set(url, g);
    });
  });

/** a loaded image (null if optional and missing) */
export const imageOf = (url: string) => IMG.get(url) ?? null;
export const glbOf = (url: string) => GLB.get(url) ?? null;

/** Renders its children only when fonts, images and GLBs are ready; holds the frame until they are drawn. */
export const AssetGate: React.FC<{images?: string[]; optional?: string[]; glbs?: string[]; children: React.ReactNode}> = ({images = [], optional = [], glbs = [], children}) => {
  const {advance, invalidate} = useThree();
  const done = () => fonts && images.every((u) => IMG.has(u)) && optional.every((u) => IMG.has(u)) && glbs.every((u) => GLB.has(u));
  const [ready, setReady] = useState(done);
  const hold = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (ready) return;
    const h = delayRender('case-file-3d: fonts, images, models', {timeoutInMilliseconds: 120000});
    hold.current = h;
    let alive = true;
    Promise.all([fontsReady().then(() => void (fonts = true)), ...images.map((u) => loadImage(u, false)), ...optional.map((u) => loadImage(u, true)), ...glbs.map(loadGlb)]).then(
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

/** A GLB prop: `orient` turns the raw model first (e.g. lay it flat), then it is scaled so its longest side = `size`
 *  metres and stands on `position` (the bottom centre). */
export const Model: React.FC<{url: string; size: number; orient?: V3; position?: V3; rotation?: V3; children?: React.ReactNode}> = ({url, size, orient = [0, 0, 0], position = [0, 0, 0], rotation = [0, 0, 0], children}) => {
  const g = glbOf(url);
  const fit = useMemo(() => {
    if (!g) return null;
    const inner = g.scene.clone(true);
    const wrap = new THREE.Group();
    inner.rotation.set(...orient);
    wrap.add(inner);
    wrap.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(wrap);
    const s = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    return {wrap, k: size / Math.max(s.x, s.y, s.z), off: [-c.x, -box.min.y, -c.z] as V3};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, size, orient[0], orient[1], orient[2]]);
  if (!fit) return null;
  return (
    <group position={position} rotation={rotation}>
      <group scale={fit.k}>
        <primitive object={fit.wrap} position={fit.off} />
      </group>
      {children}
    </group>
  );
};
```
#### `kit/overlay.tsx`
```tsx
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
```

## Wiring a video (the skeleton)
One pure function of time (the "director") returns the camera pose, the lens and the state of every object; the scene
only draws that state. All times come from the beats, so a beat can be lengthened and everything follows.

```tsx
// src/case-file-3d/config.ts
import {makeTimeline, type Beat} from './kit/timing';
export const FPS = 50;
export const BEATS: Beat[] = [
  {id: 'open', sec: 4.5, onScreen: 'Dark desk; the lamp clicks on; the title types onto the file'},
  {id: 'cover', sec: 4, onScreen: 'The cover swings open; the camera cranes up over the file'},
  {id: 'outro', sec: 5, onScreen: 'The camera pulls back, the file closes, the lamp goes out'},
];
export const DURATION_SEC = BEATS.reduce((a, b) => a + b.sec, 0);
export const TL = makeTimeline(BEATS, FPS);
```

```tsx
// src/case-file-3d/Video.tsx
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {DURATION_SEC, FPS, TL} from './config';
import {C, useLayout} from './kit/theme';
import {Stage, poseBasis, poseVec, vecPose, type Pose, type V3} from './kit/Stage';
import {AssetGate} from './kit/assets';
import {BOOK, CaseBook} from './kit/CaseBook';
import {fillPaper, typeText, typed, caretOn, useCanvasTexture} from './kit/paper';
import {Film, HEAD, TitleLine, useFontsReady} from './kit/overlay';
import {inOut, ramp, track, type Key} from './kit/timing';

const P = (target: V3, dist: number, az: number, el: number, fov = 30): Pose => ({target, dist, az, el, fov});
const WIDE = P([0, 0.09, -0.08], 1.25, 23, 21); // opening and closing pose (the loop point)
const camKeys: Key[] = [
  [0, WIDE],
  [TL.end('open'), P([0.122, 0.017, -0.045], 0.66, 13, 51)], // close 3/4 on the cover label
  [TL.at('cover', 2.4), P([0, 0.008, 0.004], 0.8, 0, 80)], // crane up over the open file
  [TL.end('cover'), P([0, 0.008, 0.002], 0.76, 1.5, 81.5)], // keep drifting
  [TL.end('outro'), WIDE],
].map(([t, p]) => ({t: t as number, v: poseVec(p as Pose)}));
const focusKeys: Key[] = [
  [0, [0.122, BOOK.coverTop, -0.03], 46],
  [TL.at('cover', 1.6), [0.02, 0.01, 0], 70],
  [TL.end('outro'), [0.122, BOOK.coverTop, -0.03], 46],
].map(([t, p, b]) => ({t: t as number, v: [...(p as V3), b as number]}));

const World: React.FC<{t: number}> = ({t}) => {
  const tt = t - TL.at('open', 1.1);
  const shown = Math.min(17, typed(tt, 20));
  const cover = useCanvasTexture('cover', 1280, 1648, `${Math.floor(shown)}|${caretOn(tt)}`, (g, w, h) => {
    fillPaper(g, w, h, C.manila, 11, 1);
    typeText(g, 'THE MISSING HOURS', 198, 525, shown, {size: 86, seed: 3, caret: tt > 0 && shown < 17 && caretOn(tt)});
  });
  const inside = useCanvasTexture('inside', 1280, 1648, '', (g, w, h) => fillPaper(g, w, h, C.manila, 12, 1));
  const under = useCanvasTexture('under', 1240, 1610, '', (g, w, h) => fillPaper(g, w, h, C.paper, 13, 0.9));
  const page = useCanvasTexture('page', 1240, 1610, '', (g, w, h) => fillPaper(g, w, h, C.paper, 14, 0.9));
  const open = inOut(ramp(t, TL.at('cover', 0.3), TL.at('cover', 1.5))) - inOut(ramp(t, TL.at('outro', 1.0), TL.at('outro', 2.5)));
  return <CaseBook open={Math.max(0, open)} coverOut={cover} coverIn={inside} under={under} pages={[{front: page, back: page, flip: 0}]} />;
};

export const Video: React.FC<{webcam?: boolean}> = ({webcam = true}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const L = useLayout(webcam);
  const ok = useFontsReady();
  const p0 = vecPose(track(camKeys, t));
  const pose = {...p0, dist: p0.dist * L.zoom};
  const f = track(focusKeys, t);
  const {pos, f: fwd} = poseBasis(pose);
  const focus = new THREE.Vector3(f[0], f[1], f[2]).sub(pos).dot(fwd);
  const lamp = ramp(t, TL.at('open', 0.55), TL.at('open', 0.6)) * (1 - inOut(ramp(t, TL.at('outro', 3.1), TL.at('outro', 4.3))));
  return (
    <AbsoluteFill style={{backgroundColor: C.black}}>
      <Stage pose={pose} look={{focus, blur: f[3], fade: 0, motion: [0, 0], vx: L.cx / 1920}} lensDx={L.lensDx} lamp={lamp} t={t} total={DURATION_SEC}>
        <AssetGate>
          <World t={t} />
        </AssetGate>
      </Stage>
      {ok ? <TitleLine text="The case remains open." t={t - TL.at('outro', 2.35)} exitAt={1.5} font={HEAD} size={84} maxW={L.safeRight - L.safeLeft} x={L.cx} y={968} align="center" /> : null}
      <Film />
    </AbsoluteFill>
  );
};
```
For your own canvas text use `FONT.type` (typewriter) and `FONT.head` from `theme.ts`. Register `Video` as a 1920x1080, 50 fps
composition with `durationInFrames = Math.round(DURATION_SEC * FPS)`, plus a second one with `webcam: false`.

## Recipes
Each recipe = what moves, how long, which kit parts. Distances are metres; the book's spine is on x = 0, the desk top
is y = 0, the closed file lies over x 0..0.243. Page textures are 1240x1610 px (about 5.28 px per mm).

- **Title (opening):** lamp off, moonlight stripes only. The lamp clicks on at 0.55 s with a short flutter; at 1.1 s the
  title types onto the cover label (`typeText`, 20 letters/s, caret). Camera: wide low 3/4 (`el` 21) to a close 3/4 on
  the label (`el` 51) over the whole beat. Focus on the label, blur ~50-70.
- **Opening the file:** `open` 0 -> 1 in 1.2 s (`inOut`). The camera cranes from the 3/4 to almost top-down (`el` 80)
  in ~2.4 s and keeps drifting 2-3 cm. Focus moves from the label to the open spread. The inside of the cover is a page
  too: tape a map or a document onto it.
- **List (photos, exhibits):** draw instant photos into the page canvas (white frame, photo, soft shadow, a paper clip).
  Rack focus from one to the next (blur ~120, 0.6 s per rack) and type each caption as its photo turns sharp. ~1.3 s per
  item; the camera creeps closer during the list.
- **Chapter change (page turn):** `flip` 0 -> 1 in 0.8 s, with `ghosts` at 0.25 and 0.5 frame behind (motion blur). The
  page's back is a new document (mirrored texture is handled by `useCanvasTexture(..., mirror = true)`). Camera
  top-down, close enough that the page fills the frame.
- **Chart (timeline):** rows typed one after another (time big, label small, ~22 letters/s), a red dot appears at each
  row, then `penLine` joins them in 1 s. Start with the header + first rows in frame, then tilt down so all rows sit in
  the top 70% and the punchline lower third ("5 hours, 11 minutes / unaccounted for") has the bottom.
- **Comparison:** two documents or prints, one on each page, labels typed under them ("START FRAME" / "END FRAME",
  "BEFORE" / "AFTER"); or two fingerprints on a card with a typed red verdict ("PARTIAL MATCH").
- **Diagram (map, route, evidence):** draw it as a hand-inked sheet taped into the file: thin ink lines, a wash for
  water, a red pen route with circled points A/B/C. Reveal by drawing the pen line, not by fading.
- **Quote / classified:** redaction bars wipe across lines (`redaction`, 0.45 s each, 0.24 s apart), then the stamp
  (`stampCanvas`) lands: scale 1.4 -> 1 in 4 frames, a 2 px shake that decays in 0.4 s. Use a 3/4 camera (az ~ -25,
  el ~ 55) so the other page falls out of focus; rack focus to the stamp just before it lands.
- **Close-up with a prop:** a GLB magnifier lifts over a card (1 s), glides slowly, goes back. Keep focus on the lens
  plane while it hovers. (For real magnification, render the scene without the magnifier into a render target and show
  it on a lens disc, sampled around the lens centre at 1/power.)
- **Outro:** the camera returns to the opening pose, the file closes, the lamp goes out, one centred serif line ("The
  case remains open.") and fades as the lamp dims. Fade the cover title's ink in the dark so the last frame equals the
  first: the video loops.
- **History version:** same desk and lamp; swap the file for an old book or atlas (leather cover texture, engraved
  maps, handwritten letters, wax seals), props from Higgsfield (astrolabe, quill and inkwell, candle). Keep the lens,
  grade and grain.

## Workflow
1. Script -> beats: one idea per beat, 3-7 s each; write what is on screen in a few words (`onScreen`).
2. Put the beats in `BEATS`. Every time in the director is `TL.at(beatId, seconds)` (negative = before the beat's end).
3. Camera: one key where the action starts, one at the beat's end for the drift. Hold every readable moment >= 1.3 s.
4. Draw the paper (canvas textures), build the director, then the scene objects. Facts: real facts need a source;
   otherwise make the case clearly fictional (invented names, places, numbers).
5. QA stills: `npx remotion still src/index.ts <CompId> out/f300.png --frame=300 --scale=0.5 --gl=angle` for one still
   every second or so; look at each. Then render every 2nd frame through each fast move (cover, page turn, stamp) and
   look for pops and jumps. Check frame 0 against the last frame (loop) and `--scale=1` for text crispness.
6. Fix and repeat. Render the video only when the user says so: `npx remotion render src/index.ts <CompId> --gl=angle`.

## Talking-head mode (`webcam: true`)
- The webcam card sits top right: x 1520-1880, y 40-490. Keep everything meaningful out of x > 1470 && y < 530.
- Centre the picture on x = 760: the kit shifts the 3D frustum 200 px left (`lensDx = -200`, `camera.setViewOffset`),
  so poses do not change between modes. 2D titles start at x = 120 (`safeLeft + 24`), right limit 1424.
- Full mode (`webcam: false`): centre 960, `zoom` 0.9 on the camera distance. Check both.
- If a page or prop would sit under the card at a hold, change the angle (a 3/4 view puts it out of focus) or the
  framing; never park text there.

## Rules (checklist)
- [ ] One focal thing per moment; depth of field keeps it sharp and lets the rest go soft.
- [ ] Text on paper is typed, written or stamped, never popped in. Titles: few words, >= 44 px (labels >= 32 px),
      measured with `fitSize`, margins >= 96 px.
- [ ] No text cut by the frame edge during a hold: frame the whole line or keep it fully out.
- [ ] Every element has an entrance and an exit; holds keep a slow drift.
- [ ] Slow camera. Motion blur only on fast moves (`look.motion`), ghosts on page turns, stamp shake <= 2 px.
- [ ] Light is the lamp pool and the moonlight stripes. Small, fixed glows; no heavy bloom, no particle storms, no
      confetti, no magic sparks. Dust: few motes, slow.
- [ ] A page or cover turned away from the lamp still needs light: the kit adds a warm bounce while it stands up.
- [ ] Film finish from the kit (`Film`): baked, seeded, mean-neutral. Never `Math.random()`, never per-frame noise,
      never CSS repeating gradients for fine patterns.
- [ ] Deterministic: same frame, same picture (`hash01`, seeded generators).
- [ ] Anything that loads (images, GLBs, video frames) holds the frame with `delayRender` and asks the canvas to redraw
      after loading (`invalidate(); advance(performance.now())`): the 3D canvas only renders when the frame changes.
- [ ] Loop: the last frame flows into frame 0.

## Higgsfield: realistic props and Happy Wan

### Connect Higgsfield to Claude
Either way works; use whichever one is connected:
- **Connector (MCP):** add the Higgsfield connector to Claude from Higgsfield's MCP link, click Connect, then
  Authorize. Claude then calls the Higgsfield tools directly (images, 3D models, video, Happy Wan).
- **CLI (Claude Code in a terminal):** install it with
  `curl -fsSL https://raw.githubusercontent.com/higgsfield-ai/cli/main/install.sh | sh`, then sign in once with
  `higgsfield auth login`.

Before every generation check the parameters and the price first (CLI: `higgsfield model get <model> --json` and
`higgsfield generate cost <model> ...` with the same flags; connector: its model and cost tools), tell the user the
price, and only then generate. Long CLI jobs: add `--wait --wait-timeout 30m --json` and keep working while they run.

### 3D props (GLB)
- Text to 3D: `hyper3d_rodin_v2_5_text_to_3d` (high quality, PBR) or `hunyuan3d_v3_1_text_to_3d` (`--mode std|pro`, `--enable_pbr true`). One object per generation.
- Prompt: the object, its materials, wear and size cues, "realistic, high detail, PBR materials, single object". No
  people, brands or logos. Examples:
  - "A vintage detective magnifying glass: round clear glass lens in a thin polished brass rim, turned dark walnut
    wooden handle with a brass ferrule. Realistic, slightly worn, high detail, PBR materials. Single object, no stand."
  - "An antique gold pocket watch with the lid open, white enamel dial with black Roman numerals and two thin black
    hands, crown at the top, a short gold chain attached. Realistic, slightly worn, high detail, PBR materials. Single
    object."
- Raw results are 25-35 MB with ~500k triangles. Slim them: `npx @gltf-transform/cli simplify in.glb mid.glb --ratio 0.2`
  then `npx @gltf-transform/cli resize mid.glb out.glb --width 2048 --height 2048`. Skip draco/meshopt compression (the
  kit's loader has no decoders). Aim for < 10 MB each.
- Load: list the GLB in `<AssetGate glbs={[staticFile('watch.glb')]}>`, then
  `<Model url={staticFile('watch.glb')} size={0.11} orient={[-Math.PI / 2, 0, 0]} position={[-0.1, 0, 0.24]} />`.
  `size` = longest side in metres; `orient` fixes the model's up axis (look at a still and flip until it lies right).
- Generated glass often comes out as an opaque white dome: delete those faces (or hide that mesh) and add your own
  transparent lens disc.

### Happy Wan: animate your own scene
Use the scene as the reference: you choose the camera angles, Happy Wan makes the in-between animation.
1. Pick a START and an END moment of your scene with the same light and props (e.g. the closed file in a wide 3/4,
   and the open file in a close high view of the photos).
2. Render both at full size: `npx remotion still src/index.ts <CompId> start.png --frame=<N> --scale=1 --gl=angle`
   (tip: add a prop to the composition that freezes one camera pose and moment, and hide the 2D titles for these).
3. Save them as JPEG (~300-500 KB) and check the price:
   `higgsfield generate cost happy_wan --prompt "<prompt>" --start-image start.jpg --end-image end.jpg --duration 5 --resolution 1080p --aspect_ratio 16:9 --generate_audio false`
4. Generate with the same flags plus `--wait --wait-timeout 30m --json`, then download the result.
   Prompt = the camera move + what happens + the look, e.g. "Slow, smooth cinematic camera move over a dark walnut
   detective desk at night, lit by one warm desk lamp. The closed manila case file's cover swings open to the left,
   revealing a hand-drawn map and three instant photos with typed times. The camera glides forward and cranes up into a
   close, high view of the photos. Faint dust drifting in the lamp light, shallow depth of field, gentle film grain,
   realistic 3D true-crime documentary look. No people."
5. Show it: play the mp4 full frame with `<OffthreadVideo>`, or, nicer, as a print lying on the desk that comes alive.
   Extract frames (`npx remotion ffmpeg -i clip.mp4 -vf scale=1440:-2 -q:v 4 public/clip/%04d.jpg`) and use this
   texture on the print's picture plane (frame `i` = `Math.floor((t - clipStart) * 24)`, clamped to the last frame):

```tsx
import {useEffect, useLayoutEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';

const FRAMES = new Map<number, HTMLImageElement>();
const clipUrl = (i: number) => staticFile(`clip/${String(i + 1).padStart(4, '0')}.jpg`);
/** one clip frame as a texture; holds the render until that frame is loaded and drawn */
export const useClipTexture = (i: number) => {
  const {advance, invalidate} = useThree();
  const tex = useMemo(() => Object.assign(new THREE.Texture(), {colorSpace: THREE.SRGBColorSpace, anisotropy: 16}), []);
  useEffect(() => () => tex.dispose(), [tex]);
  useLayoutEffect(() => {
    if (i < 0) return;
    const show = (im: HTMLImageElement) => {
      if (tex.image !== im) Object.assign(tex, {image: im, needsUpdate: true});
    };
    const have = FRAMES.get(i);
    if (have) return show(have);
    const h = delayRender(`clip frame ${i}`);
    let open = true;
    const release = () => {
      if (open) (open = false), continueRender(h);
    };
    const im = new Image();
    im.onload = () => {
      FRAMES.set(i, im);
      if (FRAMES.size > 24) FRAMES.delete(FRAMES.keys().next().value as number);
      if (open) show(im), invalidate(), advance(performance.now());
      release();
    };
    im.onerror = () => cancelRender(new Error(`missing ${clipUrl(i)}`));
    im.src = clipUrl(i);
    return release;
  }, [i, tex, advance, invalidate]);
  return i >= 0 ? tex : null;
};
```

### Costs (credits, measured; prices can change, always run `generate cost` first)
| what | model | credits |
|---|---|---|
| a 3D prop (GLB, PBR) | `hyper3d_rodin_v2_5_text_to_3d` | 12.5 |
| a 3D prop | `hunyuan3d_v3_1_text_to_3d` std / pro + PBR | 7 / 16 |
| a photo for a page (1:1) | `gpt_image_2_5` low / medium | 0.25 / 0.5 |
| Happy Wan, 5 s, 16:9 | `happy_wan` 720p / 1080p | 10 / 20 |

A full piece with two props, three photos and one 1080p Happy Wan clip costs about 46 credits.
