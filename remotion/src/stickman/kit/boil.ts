// The HAND-DRAWN LINE: every vertex of every drawing sits +-1.2 px off true (seeded), so lines look drawn by hand.
// The drawing holds STILL (every = 0): a premium hold never shimmers. A classic line boil is one setting away
// (every = 4: 3 seeded variants switch every 4 frames; keep the total length a multiple of it so a loop keeps the beat).
import {createContext, useContext} from 'react';
import {random} from 'remotion';

export type P = [number, number];
export const BOIL = {amp: 1.2, every: 0, variants: 3};
/** Which variant is on screen at a GLOBAL frame (always 0 while the line holds still). */
export const boilAt = (frame: number) => (BOIL.every > 0 ? Math.floor(frame / BOIL.every) % BOIL.variants : 0);
export const BoilCtx = createContext(0);
export const useBoil = () => useContext(BoilCtx);

const r = (k: string) => random(k) * 2 - 1;
/** The seeded offset of one point in variant v. */
export const wob = (seed: string, v: number, amp = BOIL.amp): P => [r(`${seed}|${v}|x`) * amp, r(`${seed}|${v}|y`) * amp];
export const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
export const lerpP = (a: P, b: P, u: number): P => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
export const dist = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const n2 = (v: number) => Math.round(v * 100) / 100;
const pt = (p: P) => `${n2(p[0])},${n2(p[1])}`;

/** Catmull-Rom through the points -> one smooth cubic path. `move` = start with M (false continues a path). */
export const curve = (pts: P[], closed = false, move = true): string => {
  const n = pts.length;
  if (n < 2) return n ? `M${pt(pts[0])}` : '';
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = move ? `M${pt(pts[0])}` : '';
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    d += ` C${pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${pt(p2)}`;
  }
  return closed ? d + ' Z' : d;
};

/** Points spaced `step` px apart along a polyline (fixed steps, so a growing shape never re-wobbles). */
export const resample = (pts: P[], step: number, closed = false): P[] => {
  const src = closed ? [...pts, pts[0]] : pts;
  const out: P[] = [src[0]];
  let carry = 0;
  for (let i = 0; i < src.length - 1; i++) {
    const a = src[i], b = src[i + 1], len = dist(a, b);
    let d = step - carry;
    while (d <= len) {
      out.push(lerpP(a, b, d / len));
      d += step;
    }
    carry = len - (d - step);
  }
  const end = src[src.length - 1];
  if (!closed && dist(out[out.length - 1], end) > step * 0.3) out.push(end);
  if (closed && dist(out[out.length - 1], src[0]) < step * 0.5) out.pop();
  return out;
};

/**
 * A hand-drawn path that boils. Vertices stay corners (unless smooth); every edge is cut at a fixed step and each cut
 * point wobbles in the current variant. Same seed + variant = the same drawing, so it is stable between boils.
 */
export const rough = (pts: P[], seed: string, v: number, o: {closed?: boolean; smooth?: boolean; step?: number; amp?: number} = {}): string => {
  const step = o.step ?? 36, amp = o.amp ?? BOIL.amp;
  if (o.smooth) {
    const rs = resample(pts, step, o.closed);
    return curve(rs.map((p, i) => add(p, wob(`${seed}.${i}`, v, amp))), o.closed);
  }
  const src = o.closed ? [...pts, pts[0]] : pts;
  const vert = (i: number) => add(src[i], wob(`${seed}.v${o.closed ? i % pts.length : i}`, v, amp));
  let d = '';
  for (let e = 0; e < src.length - 1; e++) {
    const a = src[e], b = src[e + 1], n = Math.max(1, Math.round(dist(a, b) / step));
    const seg: P[] = [vert(e)];
    for (let k = 1; k < n; k++) seg.push(add(lerpP(a, b, k / n), wob(`${seed}.e${e}.${k}`, v, amp)));
    seg.push(vert(e + 1));
    d += curve(seg, false, e === 0);
  }
  return o.closed ? d + ' Z' : d;
};

/** Points of an ellipse (for rough(..., {smooth: true, closed: true})). */
export const ellipse = (cx: number, cy: number, rx: number, ry = rx, n = 48, from = 0): P[] =>
  Array.from({length: n}, (_, i) => {
    const a = from + (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
/** A rectangle with its corners (x, y = top-left). */
export const rect = (x: number, y: number, w: number, h: number): P[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
