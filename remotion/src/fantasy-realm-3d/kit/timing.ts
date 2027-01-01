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
