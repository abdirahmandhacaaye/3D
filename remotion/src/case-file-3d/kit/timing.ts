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
