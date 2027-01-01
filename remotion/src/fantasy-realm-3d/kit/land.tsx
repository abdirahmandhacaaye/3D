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
