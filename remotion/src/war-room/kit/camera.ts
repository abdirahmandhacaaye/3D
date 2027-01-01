import {proj} from './geo';
import {P} from './path';

/** Map camera: the map point (x, y) sits at the screen centre (cx, 540), zoomed by k. */
export type Cam = {x: number; y: number; k: number};
export const view = (lon: number, lat: number, k: number): Cam => {
  const [x, y] = proj(lon, lat);
  return {x, y, k};
};
/** Zoom in log space; pan in 1/k space, so a zoom-in target slides smoothly into the centre (no drifting). */
export const mixCam = (a: Cam, b: Cam, p: number): Cam => {
  const k = Math.exp(Math.log(a.k) + (Math.log(b.k) - Math.log(a.k)) * p);
  const q = Math.abs(a.k - b.k) < 1e-6 ? p : (1 / a.k - 1 / k) / (1 / a.k - 1 / b.k);
  return {x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q, k};
};
export const push = (c: Cam, f: number): Cam => ({...c, k: c.k * f});
export const toScreen = (p: P, cam: Cam, cx: number): P => [(p[0] - cam.x) * cam.k + cx, (p[1] - cam.y) * cam.k + 540];
export const lonLatToScreen = (lon: number, lat: number, cam: Cam, cx: number) => toScreen(proj(lon, lat), cam, cx);
