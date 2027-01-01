import React, {useLayoutEffect, useRef} from 'react';
import {Cam} from './camera';
import {landPath} from './geo';

/**
 * The map's land and paper, painted ONCE into a canvas in map units, then drawn every frame with the camera transform.
 * The soft detail lives here: atlas hill shading, warm/cool mottling, darker forests, paper tooth, stains, a shallow-water
 * glow and engraved coast lines. Crisp lines (coastline, rivers, labels) stay vectors on top, sharp at any zoom.
 */
const X0 = -3200;
const Y0 = -1600;
const X1 = 2500;
const Y1 = 1700; // = the projection's clipExtent (map units)
const RES = 0.6; // texels per map unit
const LO = 0.3; // texels per map unit of the noise fields (upscaled smoothly)

type Baked = {c: HTMLCanvasElement; res: number};
let BAKED: Baked | null = null;

const hash = (x: number, y: number, s: number) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const vnoise = (x: number, y: number, s: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s);
  const b = hash(xi + 1, yi, s);
  const c = hash(xi, yi + 1, s);
  const d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
/** Fractal noise; each octave is rotated so the value-noise grid never shows. */
const fbm = (x: number, y: number, s: number, oct: number) => {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let px = x;
  let py = y;
  for (let o = 0; o < oct; o++) {
    sum += amp * vnoise(px, py, s + o * 101);
    norm += amp;
    amp *= 0.5;
    const nx = (px * 0.8 - py * 0.6) * 2.03 + 17.1;
    py = (px * 0.6 + py * 0.8) * 2.03 - 9.7;
    px = nx;
  }
  return sum / norm;
};
const sstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mulberry = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const make = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/** Paints the map texture once per browser tab (about a second) and caches it. */
export const bakeMap = (): Baked | null => {
  if (BAKED) return BAKED;
  if (typeof document === 'undefined') return null;

  // 1) relief, mottling and forests at low resolution
  const w = Math.ceil((X1 - X0) * LO);
  const h = Math.ceil((Y1 - Y0) * LO);
  const H = new Float32Array(w * h);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const x = X0 + i / LO;
      const y = Y0 + j / LO;
      H[j * w + i] = fbm(x / 320, y / 320, 11, 5) + 0.25 * Math.abs(fbm(x / 110, y / 110, 23, 3) - 0.5);
    }
  }
  const lo = make(w, h);
  const lctx = lo.getContext('2d');
  if (!lctx) return null;
  const img = lctx.createImageData(w, h);
  const LX = -0.5;
  const LY = -0.62;
  const LZ = 0.6; // light from the north-west, like an atlas hill shade
  const K = 8; // relief strength (gentle: this is mostly lowland)
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const k = j * w + i;
      const dx = (H[j * w + Math.min(w - 1, i + 1)] - H[j * w + Math.max(0, i - 1)]) * K;
      const dy = (H[Math.min(h - 1, j + 1) * w + i] - H[Math.max(0, j - 1) * w + i]) * K;
      const lam = (-dx * LX - dy * LY + LZ) / Math.sqrt(dx * dx + dy * dy + 1) / LZ;
      const shade = Math.min(1.14, Math.max(0.84, 1 + (lam - 1) * 0.8));
      const x = X0 + i / LO;
      const y = Y0 + j / LO;
      // broad warm/cool tint, soft darker woodland, and a fine paper-scale mottle
      const tone = sstep(0.3, 0.7, fbm(x / 520, y / 520, 37, 3));
      const forest = 0.26 * sstep(0.46, 0.7, fbm(x / 170, y / 170, 53, 4));
      const fine = 1 + (fbm(x / 34, y / 34, 71, 3) - 0.5) * 0.11;
      let r = 41 + 13 * tone;
      let g = 47 + 5 * tone;
      let b = 44 + 0 * tone;
      r += (35 - r) * forest;
      g += (43 - g) * forest;
      b += (38 - b) * forest;
      const f = shade * fine;
      img.data[k * 4] = r * f;
      img.data[k * 4 + 1] = g * f;
      img.data[k * 4 + 2] = b * f;
      img.data[k * 4 + 3] = 255;
    }
  }
  lctx.putImageData(img, 0, 0);

  // 2) the full-resolution texture: land only
  const W = Math.ceil((X1 - X0) * RES);
  const HM = Math.ceil((Y1 - Y0) * RES);
  const c = make(W, HM);
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const land = new Path2D(landPath());
  const toMap = (g: CanvasRenderingContext2D) => g.setTransform(RES, 0, 0, RES, -X0 * RES, -Y0 * RES);
  toMap(ctx);
  ctx.fillStyle = '#000';
  ctx.fill(land);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(lo, 0, 0, W, HM);

  // paper tooth: a fine light/dark speckle, on land only
  const tile = make(128, 128);
  const tctx = tile.getContext('2d');
  if (tctx) {
    const timg = tctx.createImageData(128, 128);
    const rnd = mulberry(77);
    for (let i = 0; i < timg.data.length; i += 4) {
      const v = rnd();
      const light = v > 0.5;
      const a = Math.abs(v - 0.5) * 2;
      timg.data[i] = light ? 236 : 0;
      timg.data[i + 1] = light ? 226 : 0;
      timg.data[i + 2] = light ? 200 : 0;
      timg.data[i + 3] = Math.round(a * a * (light ? 22 : 30));
    }
    tctx.putImageData(timg, 0, 0);
    const pat = ctx.createPattern(tile, 'repeat');
    if (pat) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, W, HM);
    }
  }

  // 3) old-paper stains over land and sea (warm patches and darker foxing)
  ctx.globalCompositeOperation = 'source-over';
  toMap(ctx);
  const srnd = mulberry(5);
  for (let n = 0; n < 26; n++) {
    const sx = X0 + srnd() * (X1 - X0);
    const sy = Y0 + srnd() * (Y1 - Y0);
    const rad = 60 + srnd() * 240;
    const warm = srnd() > 0.45;
    const a = 0.035 + srnd() * 0.05;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad);
    g.addColorStop(0, warm ? `rgba(176,140,86,${a})` : `rgba(0,0,0,${a * 1.6})`);
    g.addColorStop(0.7, warm ? `rgba(176,140,86,${a * 0.5})` : `rgba(0,0,0,${a * 0.6})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx - rad, sy - rad, rad * 2, rad * 2);
  }

  // 4) shallow water: a soft lighter band hugging the coast (behind the land)
  ctx.globalCompositeOperation = 'destination-over';
  ctx.lineJoin = 'round';
  ctx.filter = 'blur(6px)';
  ctx.strokeStyle = 'rgba(120,150,162,0.16)';
  ctx.lineWidth = 34;
  ctx.stroke(land);
  ctx.filter = 'none';

  // 5) engraved coast lines: thin rings at set distances from the shore, fading out to sea
  const rc = make(W, HM);
  const r = rc.getContext('2d');
  if (r) {
    toMap(r);
    r.lineJoin = 'round';
    const rings = [64, 46, 31, 19, 9]; // map units from the coast, outermost first
    rings.forEach((d, n) => {
      r.globalCompositeOperation = 'source-over';
      r.strokeStyle = `rgba(216,201,163,${0.07 + n * 0.03})`;
      r.lineWidth = 2 * d + 1.5;
      r.stroke(land);
      r.globalCompositeOperation = 'destination-out';
      r.strokeStyle = '#000';
      r.lineWidth = 2 * d - 1.5;
      r.stroke(land);
    });
    r.globalCompositeOperation = 'destination-out';
    r.fill(land);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(rc, 0, 0);
    rc.width = 0;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  lo.width = 0;
  BAKED = {c, res: RES};
  return BAKED;
};

/** Draws the baked texture for the current camera: only the visible part of it, so it stays fast. */
export const MapTexture: React.FC<{cam: Cam; cx: number}> = ({cam, cx}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    const b = bakeMap();
    if (!ctx || !b) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, 1920, 1080);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const mx0 = cam.x - cx / cam.k;
    const my0 = cam.y - 540 / cam.k;
    const mx1 = cam.x + (1920 - cx) / cam.k;
    const my1 = cam.y + 540 / cam.k;
    const tx0 = Math.max(0, Math.floor((mx0 - X0) * b.res) - 2);
    const ty0 = Math.max(0, Math.floor((my0 - Y0) * b.res) - 2);
    const tx1 = Math.min(b.c.width, Math.ceil((mx1 - X0) * b.res) + 2);
    const ty1 = Math.min(b.c.height, Math.ceil((my1 - Y0) * b.res) + 2);
    if (tx1 <= tx0 || ty1 <= ty0) return;
    const s = cam.k / b.res;
    const dx = (X0 + tx0 / b.res - cam.x) * cam.k + cx;
    const dy = (Y0 + ty0 / b.res - cam.y) * cam.k + 540;
    ctx.drawImage(b.c, tx0, ty0, tx1 - tx0, ty1 - ty0, dx, dy, (tx1 - tx0) * s, (ty1 - ty0) * s);
  }, [cam.x, cam.y, cam.k, cx]);
  return <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />;
};
