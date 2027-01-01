import {noise3D} from '@remotion/noise';

// Textures are painted ONCE into a canvas and cached as data URLs (never per-frame noise filters).
const cache = new Map<string, string>();

const mulberry = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const paint = (key: string, w: number, h: number, fill: (d: Uint8ClampedArray) => void) => {
  const hit = cache.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(w, h);
  fill(img.data);
  ctx.putImageData(img, 0, 0);
  const url = c.toDataURL('image/png');
  cache.set(key, url);
  return url;
};

// Fractal noise sampled on a cylinder, so the texture tiles seamlessly left to right.
const fbm = (seed: string, x: number, y: number, z: number, octaves: number) => {
  let amp = 0.5;
  let f = 1;
  let sum = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * noise3D(seed, x * f, y * f, z * f);
    amp *= 0.5;
    f *= 2.03;
  }
  return sum;
};

export const grainTile = () =>
  paint('ds-grain', 256, 256, (d) => {
    const r = mulberry(1234);
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.floor(r() * 255);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
  });

/** Blue nebula clouds, 640x360, tiles horizontally. Isotropic noise: big soft clouds + thin bright wisps. */
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const nebulaTile = () =>
  paint('ds-nebula3', 640, 360, (d) => {
    const w = 640;
    const h = 360;
    const R = 0.64; // circumference ~4 noise units across the tile width
    const V = (2 * Math.PI * R * h) / w;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const th = (x / w) * Math.PI * 2;
        const nx = Math.cos(th) * R;
        const nz = Math.sin(th) * R;
        const ny = (y / h) * V;
        const warp = fbm('nw', nx * 0.9 + 7, ny * 0.9, nz * 0.9, 3) * 0.9;
        const n1 = fbm('na', nx + warp, ny + warp, nz + warp, 5);
        const ridge = 1 - Math.abs(fbm('nr', nx * 1.7 + 2 + warp, ny * 1.7, nz * 1.7, 4) * 1.9);
        const mass = smooth(-0.12, 0.5, n1);
        const wisp = Math.pow(Math.max(0, ridge), 6) * mass;
        const yy = y / h;
        const band = 0.1 + 0.9 * Math.exp(-Math.pow((yy - 0.5 - 0.12 * Math.sin(th + 0.6)) / 0.34, 2));
        const A = Math.min(1, (mass * 0.42 + wisp * 0.5) * band);
        const t = Math.min(1, wisp * 1.6);
        const i = (y * w + x) * 4;
        d[i] = 34 + 86 * t;
        d[i + 1] = 62 + 88 * t;
        d[i + 2] = 168 + 87 * t;
        d[i + 3] = Math.round(A * 255);
      }
    }
  });

/** Soft white cloud swirls for the planet surface, 1024x256, tiles horizontally. */
export const cloudTile = () =>
  paint('ds-clouds', 1024, 256, (d) => {
    const w = 1024;
    const h = 256;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const th = (x / w) * Math.PI * 2;
        const nx = Math.cos(th) * 2.4;
        const nz = Math.sin(th) * 2.4;
        const ny = (y / h) * 1.4;
        const warp = fbm('cw', nx * 0.8, ny * 1.6, nz * 0.8, 3);
        const n = fbm('cl', nx + warp, ny * 3 + warp, nz + warp, 5);
        const A = Math.max(0, Math.min(1, (n + 0.02) * 2.4));
        const i = (y * w + x) * 4;
        d[i] = 205;
        d[i + 1] = 222;
        d[i + 2] = 255;
        d[i + 3] = Math.round(A * 255);
      }
    }
  });
