// Film textures painted once into canvases and cached (never per-frame noise).
const cache: Record<string, string> = {};
const mulberry = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const canvas = (w: number, h: number) => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
/** 256 px grey noise tile; translate it per frame with a seeded offset. */
export const grainTile = () => {
  if (cache.grain) return cache.grain;
  const c = canvas(256, 256);
  const ctx = c?.getContext('2d');
  if (!c || !ctx) return '';
  const img = ctx.createImageData(256, 256);
  const r = mulberry(12);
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
/** One of 6 transparent 1920x1080 frames of film dirt: specks, a stray hair, sometimes a vertical scratch. */
export const dustFrame = (i: number) => {
  const key = `dust${i}`;
  if (cache[key]) return cache[key];
  const c = canvas(1920, 1080);
  const ctx = c?.getContext('2d');
  if (!c || !ctx) return '';
  const r = mulberry(300 + i * 17);
  for (let k = 0; k < 11; k++) {
    const x = r() * 1920;
    const y = r() * 1080;
    const dark = r() > 0.45;
    ctx.fillStyle = dark ? 'rgba(18,14,9,0.6)' : 'rgba(255,247,228,0.55)';
    const rad = 0.8 + r() * 2.6;
    for (let b = 0; b < 3; b++) {
      ctx.beginPath();
      ctx.arc(x + (r() - 0.5) * rad * 1.6, y + (r() - 0.5) * rad * 1.6, rad * (0.5 + r() * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (r() > 0.4) {
    // a hair
    const x = r() * 1920;
    const y = r() * 1080;
    ctx.strokeStyle = 'rgba(20,16,10,0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + 20 + r() * 30, y - 20, x + 10, y + 30 + r() * 20, x + 40 + r() * 30, y + 26);
    ctx.stroke();
  }
  if (r() > 0.35) {
    // a vertical scratch
    const x = 100 + r() * 1720;
    const y0 = r() * 500;
    const y1 = y0 + 300 + r() * 600;
    ctx.strokeStyle = 'rgba(255,248,232,0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    for (let y = y0; y < y1; y += 40) ctx.lineTo(x + Math.sin(y * 0.01 + i) * 2.5, y);
    ctx.stroke();
  }
  cache[key] = c.toDataURL();
  return cache[key];
};
