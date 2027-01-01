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
