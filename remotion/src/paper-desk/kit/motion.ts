// Motion helpers: easing, keyframe tracks, beat timeline, the desk camera.
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export const E = {
  inOut: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  out: (x: number) => 1 - Math.pow(1 - x, 3), // paper sliding with friction
  in: (x: number) => x * x,
  smooth: (x: number) => x * x * x * (x * (6 * x - 15) + 10), // camera: zero speed + zero acceleration at both ends
};
// Keyframe track. Every numeric field is eased between neighbouring keys (times in seconds).
type Num = Record<string, number>;
export type Key<T extends Num> = T & {t: number; e?: (x: number) => number};
export const track = <T extends Num>(t: number, keys: Key<T>[]): T => {
  const i = keys.findIndex((k) => t <= k.t);
  const a = keys[Math.max(0, i < 0 ? keys.length - 1 : i - 1)], b = i <= 0 ? a : keys[i];
  const p = b === a ? 1 : (b.e ?? E.inOut)((t - a.t) / Math.max(1e-6, b.t - a.t));
  const o: Num = {};
  for (const n of Object.keys(b)) if (n !== 't' && n !== 'e') o[n] = lerp(a[n] as number, b[n] as number, p);
  return o as T;
};
// Beat timeline. Every time in a scene is measured from a beat start, so changing one beat's `sec` re-times the rest.
export type BeatLike = {id: string; sec: number};
export const timeline = (beats: BeatLike[], fps: number) => {
  const startSec = (id: string) => {
    const i = beats.findIndex((b) => b.id === id);
    if (i < 0) throw new Error(`unknown beat ${id}`);
    return beats.slice(0, i).reduce((s, b) => s + b.sec, 0);
  };
  const sec = (id: string) => beats.find((b) => b.id === id)!.sec;
  return {
    startSec, sec,
    /** seconds since the beat started (negative before it) */
    t: (frame: number, id: string) => frame / fps - startSec(id),
    /** action clock: the beat's actions need `need` s; a shorter beat plays them faster, a longer one just holds longer */
    act: (frame: number, id: string, need: number) => (frame / fps - startSec(id)) * Math.max(1, need / Math.max(0.5, sec(id) - 0.4)),
  };
};
// The desk camera: one target per beat; each glide starts `lead` s before a beat and lands `lag` s into it.
export type Pt = {x: number; y: number};
export const cameraAt = (tSec: number, beats: BeatLike[], targets: Record<string, Pt>, lead = 0.7, lag = 1.0): Pt => {
  let s = 0, pos = targets[beats[0].id];
  beats.forEach((b, i) => {
    if (i > 0 && tSec >= s - lead) {
      const a = targets[beats[i - 1].id], c = targets[b.id];
      const p = E.smooth(seg(tSec, s - lead, s + lag));
      pos = {x: lerp(a.x, c.x, p), y: lerp(a.y, c.y, p)};
    }
    s += b.sec;
  });
  return pos;
};
/**
 * Camera life: a slow push-in (zoom 1 -> 1 + push) and a small vertical drift (drift px in total) through every shot.
 * A shot is the rest at one station; both reset inside the big glides between stations, where the fast move hides
 * them. The shot that holds across the end of the video continues into the start, so the loop stays seamless.
 */
export const cameraLife = (tSec: number, beats: BeatLike[], targets: Record<string, Pt>, push = 0.035, drift = 14, full = 6, lead = 0.7, lag = 1.0) => {
  const total = beats.reduce((a, b) => a + b.sec, 0);
  const glides: [number, number][] = [];
  beats.reduce((s, b, i) => {
    const a = targets[beats[Math.max(0, i - 1)].id], c = targets[b.id];
    if (i > 0 && Math.hypot(c.x - a.x, c.y - a.y) > 400) glides.push([s - lead, s + lag]);
    return s + b.sec;
  }, 0);
  const n = glides.length;
  if (!n) {
    const u = 0.5 - 0.5 * Math.cos((2 * Math.PI * tSec) / total);
    return {zoom: 1 + push * u, dy: drift * (u - 0.5)};
  }
  // shot k ends where glide k starts; shot 0 starts at the end of the last glide, one loop earlier. A shot shorter than
  // `full` seconds gets a smaller push and drift, so the camera keeps one calm pace. Drift: up, down, up, ...
  const shot = (k: number, t: number) => {
    const from = k ? glides[k - 1][1] : glides[n - 1][1] - total, len = Math.max(1e-3, glides[k][0] - from);
    const u = clamp01((t - from) / len), amt = Math.min(1, len / full);
    return {zoom: 1 + push * amt * u, dy: (k % 2 ? 1 : -1) * drift * amt * (u - 0.5)};
  };
  const g = glides.findIndex(([g0, g1]) => tSec >= g0 && tSec <= g1);
  if (g >= 0) {
    const p = E.smooth((tSec - glides[g][0]) / (glides[g][1] - glides[g][0]));
    const a = shot(g, glides[g][0]), b = g + 1 < n ? shot(g + 1, glides[g][1]) : shot(0, glides[g][1] - total);
    return {zoom: lerp(a.zoom, b.zoom, p), dy: lerp(a.dy, b.dy, p)};
  }
  const k = glides.findIndex(([g0]) => tSec < g0);
  return k >= 0 ? shot(k, tSec) : shot(0, tSec - total);
};
/** Directional blur (px) for a move of v px/frame: none when slow, capped at `max` at peak speed. */
export const speedBlur = (vx: number, vy: number, from = 12, k = 0.2, max = 6) => {
  const v = Math.hypot(vx, vy);
  const b = Math.min(max, Math.max(0, (v - from) * k));
  return b < 0.25 ? {x: 0, y: 0, on: false} : {x: (b * Math.abs(vx)) / v, y: (b * Math.abs(vy)) / v, on: true};
};
