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
