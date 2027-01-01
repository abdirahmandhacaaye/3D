// Textures painted once into a canvas and cached as data URLs (never per-frame noise).
const cache: Record<string, string> = {};
const mulberry = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const grainTile = () => {
  if (cache.grain) return cache.grain;
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(256, 256);
  const r = mulberry(7);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = r() * 255;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  cache.grain = c.toDataURL();
  return cache.grain;
};
/**
 * Scanlines baked into one 1920x1080 image: a soft dark line every 4 px. Never draw scanlines this fine with a CSS
 * repeating-linear-gradient: Chrome aliases it into moire bands and a diagonal seam (seen in QA).
 */
export const scanlines = () => {
  if (cache.scan) return cache.scan;
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = 1920;
  c.height = 1080;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const rows = [0.02, 0.14, 0.14, 0.02];
  for (let y = 0; y < 1080; y++) {
    ctx.fillStyle = `rgba(0,0,0,${rows[y % 4]})`;
    ctx.fillRect(0, y, 1920, 1);
  }
  cache.scan = c.toDataURL();
  return cache.scan;
};
/** Ordered-dither thresholds (Bayer 4x4), 0..1. */
export const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
