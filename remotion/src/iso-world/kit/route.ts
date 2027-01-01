// Routes for vehicles and walkers: a polyline with rounded corners, sampled at fixed steps.
import {V2} from './iso';

export type Route = {pts: V2[]; len: number[]; total: number};
/** Round every inner corner with radius r (quarter arcs for right angles), sample every `step` world units. */
export const makeRoute = (corners: V2[], r = 0.5, step = 0.05): Route => {
  const raw: V2[] = [corners[0]];
  for (let i = 1; i < corners.length - 1; i++) {
    const [ax, ay] = corners[i - 1], [bx, by] = corners[i], [cx, cy] = corners[i + 1];
    const d1 = Math.hypot(bx - ax, by - ay), d2 = Math.hypot(cx - bx, cy - by);
    const u1: V2 = [(bx - ax) / d1, (by - ay) / d1], u2: V2 = [(cx - bx) / d2, (cy - by) / d2];
    const p1: V2 = [bx - u1[0] * r, by - u1[1] * r], p2: V2 = [bx + u2[0] * r, by + u2[1] * r];
    raw.push(p1);
    for (let k = 1; k < 10; k++) {
      const t = k / 10;
      // quadratic bezier p1 -> corner -> p2 (a smooth, near-circular turn)
      raw.push([(1 - t) * (1 - t) * p1[0] + 2 * (1 - t) * t * bx + t * t * p2[0], (1 - t) * (1 - t) * p1[1] + 2 * (1 - t) * t * by + t * t * p2[1]]);
    }
    raw.push(p2);
  }
  raw.push(corners[corners.length - 1]);
  const pts: V2[] = [raw[0]];
  for (let i = 1; i < raw.length; i++) {
    const [ax, ay] = pts[pts.length - 1], [bx, by] = raw[i];
    const d = Math.hypot(bx - ax, by - ay);
    const n = Math.max(1, Math.ceil(d / step));
    for (let k = 1; k <= n; k++) pts.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  }
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return {pts, len, total: len[len.length - 1]};
};
/** Position and heading (radians) at distance s along the route. Heading is smoothed over a short window. */
export const along = (r: Route, s: number): {p: V2; a: number} => {
  const at = (d: number): V2 => {
    const dd = Math.min(r.total, Math.max(0, d));
    let lo = 0, hi = r.len.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (r.len[m] <= dd) lo = m;
      else hi = m;
    }
    const t = (dd - r.len[lo]) / Math.max(1e-6, r.len[hi] - r.len[lo]);
    return [r.pts[lo][0] + (r.pts[hi][0] - r.pts[lo][0]) * t, r.pts[lo][1] + (r.pts[hi][1] - r.pts[lo][1]) * t];
  };
  const p = at(s), b = at(s - 0.12), f = at(s + 0.12);
  return {p, a: Math.atan2(f[1] - b[1], f[0] - b[0])};
};
