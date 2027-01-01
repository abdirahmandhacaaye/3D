// Tape noise and TV static, painted once into canvases and cached (a few frames that cycle).
const cache: Record<string, string> = {};
const mulberry = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const paint = (key: string, w: number, h: number, fn: (d: Uint8ClampedArray, r: () => number) => void, seed: number) => {
  if (cache[key]) return cache[key];
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(w, h);
  fn(img.data, mulberry(seed));
  ctx.putImageData(img, 0, 0);
  cache[key] = c.toDataURL();
  return cache[key];
};
/** Light tape noise: sparse coloured speckles + a few thin horizontal dropout lines. 4 frames, cycle with frame % 4. */
export const tapeNoise = (i: number) =>
  paint(`tape${i}`, 480, 270, (d, r) => {
    const lines = new Set<number>();
    for (let k = 0; k < 7; k++) lines.add(Math.floor(r() * 270));
    for (let y = 0; y < 270; y++) {
      const line = lines.has(y);
      for (let x = 0; x < 480; x++) {
        const k = (y * 480 + x) * 4;
        const sp = r();
        const v = line ? 200 + r() * 55 : sp > 0.985 ? 150 + r() * 105 : 0;
        d[k] = v * (0.8 + r() * 0.2);
        d[k + 1] = v * (0.8 + r() * 0.2);
        d[k + 2] = v;
        d[k + 3] = line ? Math.floor(60 + r() * 90) : v > 0 ? 200 : 0;
      }
    }
  }, 11 + i * 7);
/**
 * CRT scanlines baked into one 1920x1080 image: a soft 2 px dark line every 4 px. Never draw scanlines this fine with
 * a CSS repeating-linear-gradient: Chrome aliases it into moire bands and a diagonal seam (seen in QA).
 */
export const scanlines = () => {
  if (cache.scan) return cache.scan;
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = 1920;
  c.height = 1080;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const rows = [0.05, 0.26, 0.26, 0.05];
  for (let y = 0; y < 1080; y++) {
    ctx.fillStyle = `rgba(0,0,0,${rows[y % 4]})`;
    ctx.fillRect(0, y, 1920, 1);
  }
  cache.scan = c.toDataURL();
  return cache.scan;
};
/** Full TV static (snow). 4 frames. */
export const snow = (i: number) =>
  paint(`snow${i}`, 480, 270, (d, r) => {
    for (let y = 0; y < 270; y++) {
      const band = 0.75 + 0.25 * Math.sin(y * 0.21 + i);
      for (let x = 0; x < 480; x++) {
        const k = (y * 480 + x) * 4;
        const v = Math.floor(r() * 255 * band);
        d[k] = v;
        d[k + 1] = v;
        d[k + 2] = v;
        d[k + 3] = 255;
      }
    }
  }, 101 + i * 13);
