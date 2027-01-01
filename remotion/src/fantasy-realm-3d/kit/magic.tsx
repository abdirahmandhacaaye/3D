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
