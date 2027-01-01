// Paper + ink on canvas -> THREE textures. Typewriter text with per-letter ink, stamps, redaction bars, pen lines.
// Textures redraw only when their `state` string changes, so a page that is typing redraws once per new letter.
import * as THREE from 'three';
import {FONT, C} from './theme';
import {hash01, inOut, clamp01} from './timing';

type Entry = {canvas: HTMLCanvasElement; tex: THREE.CanvasTexture; state: string};
const TEX = new Map<string, Entry>();
const BASE = new Map<string, HTMLCanvasElement>();

export const makeCanvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/** A canvas texture keyed by `key`, redrawn whenever `state` changes. `mirror` = for a page's back side. */
export const useCanvasTexture = (key: string, w: number, h: number, state: string, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, mirror = false) => {
  let e = TEX.get(key);
  if (!e) {
    const canvas = makeCanvas(w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 16;
    if (mirror) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.repeat.x = -1;
      tex.offset.x = 1;
    }
    e = {canvas, tex, state: '\u0000'};
    TEX.set(key, e);
  }
  if (e.state !== state) {
    const g = e.canvas.getContext('2d')!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    draw(g, w, h);
    e.tex.needsUpdate = true;
    e.state = state;
  }
  return e.tex;
};

/** a static layer drawn once (paper + printed parts), reused under the animated parts */
export const baseLayer = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
  let c = BASE.get(key);
  if (!c) {
    c = makeCanvas(w, h);
    draw(c.getContext('2d')!, w, h);
    BASE.set(key, c);
  }
  return c;
};

// ---- paper -------------------------------------------------------------------------------------------------------
let fiber: HTMLCanvasElement | null = null;
/** a 512 px fibre tile (soft blotches + fine specks), luminance around mid grey */
const fiberTile = () => {
  if (fiber) return fiber;
  const S = 512;
  fiber = makeCanvas(S, S);
  const g = fiber.getContext('2d')!;
  const im = g.createImageData(S, S);
  const cell = (x: number, y: number, k: number) => hash01(((x % k) + k) % k * 7919 + ((((y % k) + k) % k) * 104729) + k * 13);
  const vnoise = (x: number, y: number, k: number) => {
    const fx = (x / S) * k;
    const fy = (y / S) * k;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = fx - x0;
    const ty = fy - y0;
    const sx = tx * tx * (3 - 2 * tx);
    const sy = ty * ty * (3 - 2 * ty);
    const a = cell(x0, y0, k) + (cell(x0 + 1, y0, k) - cell(x0, y0, k)) * sx;
    const b = cell(x0, y0 + 1, k) + (cell(x0 + 1, y0 + 1, k) - cell(x0, y0 + 1, k)) * sx;
    return a + (b - a) * sy;
  };
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const n = 0.5 * vnoise(x, y, 8) + 0.3 * vnoise(x, y, 32) + 0.2 * hash01(x * 3.1 + y * 517.3);
      const v = Math.round(128 + (n - 0.5) * 70);
      const i = (y * S + x) * 4;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
      im.data[i + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  return fiber;
};

/** base colour + fibres + aged edges (+ optional stains) */
export const fillPaper = (g: CanvasRenderingContext2D, w: number, h: number, base: string, seed: number, age = 1) => {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  g.save();
  g.globalAlpha = 0.16;
  g.globalCompositeOperation = 'overlay';
  g.fillStyle = g.createPattern(fiberTile(), 'repeat')!;
  g.fillRect(0, 0, w, h);
  g.restore();
  // aged, slightly darker edges
  const edge = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.56);
  edge.addColorStop(0, 'rgba(90,60,30,0)');
  edge.addColorStop(1, `rgba(90,60,30,${0.22 * age})`);
  g.fillStyle = edge;
  g.fillRect(0, 0, w, h);
  // a few soft foxing spots
  for (let i = 0; i < 6; i++) {
    const x = hash01(seed + i * 3.7) * w;
    const y = hash01(seed + i * 9.1) * h;
    const r = (0.01 + 0.025 * hash01(seed + i * 1.3)) * w;
    const sp = g.createRadialGradient(x, y, 0, x, y, r);
    sp.addColorStop(0, `rgba(120,80,40,${0.07 * age})`);
    sp.addColorStop(1, 'rgba(120,80,40,0)');
    g.fillStyle = sp;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
};

/** a coffee ring stain */
export const coffeeRing = (g: CanvasRenderingContext2D, x: number, y: number, r: number, seed: number) => {
  g.save();
  for (let k = 0; k < 3; k++) {
    g.beginPath();
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const rr = r * (1 + 0.012 * Math.sin(a * 5 + seed) + 0.006 * k);
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.strokeStyle = `rgba(110,70,35,${0.16 - k * 0.04})`;
    g.lineWidth = r * (0.05 - k * 0.012);
    g.stroke();
  }
  g.restore();
};

// ---- typewriter ----------------------------------------------------------------------------------------------------
export type TypeOpts = {size: number; color?: string; spacing?: number; seed?: number; caret?: boolean; font?: string; weight?: number};
/** Typed text, `shown` letters of it (fractional = the caret waits). Per-letter ink, baseline and tilt variance. Returns
 *  the x after the last letter. Letters sit at the positions of the full string (measured once), so nothing shifts. */
export const typeText = (g: CanvasRenderingContext2D, text: string, x: number, y: number, shown: number, o: TypeOpts) => {
  const size = o.size;
  const seed = o.seed ?? 1;
  g.save();
  g.font = `${o.weight ?? 400} ${size}px "${o.font ?? FONT.type}"`;
  g.textBaseline = 'alphabetic';
  const sp = (o.spacing ?? 0) * size;
  const n = Math.min(text.length, Math.floor(shown));
  let cx = x;
  const xs: number[] = [];
  for (let i = 0; i < text.length; i++) {
    xs.push(cx);
    cx += g.measureText(text[i]).width + sp;
  }
  const ink = o.color ?? C.ink;
  for (let i = 0; i < n; i++) {
    const ch = text[i];
    if (ch === ' ') continue;
    const r = hash01(seed * 31.7 + i * 7.3);
    const r2 = hash01(seed * 11.1 + i * 3.9);
    g.save();
    g.translate(xs[i], y + (r2 - 0.5) * size * 0.045);
    g.rotate((r - 0.5) * 0.02);
    g.fillStyle = ink;
    g.globalAlpha = 0.74 + 0.26 * r2;
    g.fillText(ch, 0, 0);
    // a faint second strike on some keys (ink bleed)
    if (r > 0.82) {
      g.globalAlpha = 0.22;
      g.fillText(ch, size * 0.018, size * 0.01);
    }
    g.restore();
  }
  if (o.caret && n < text.length + 1) {
    const at = n < text.length ? xs[n] : cx;
    g.fillStyle = ink;
    g.globalAlpha = 0.85;
    g.fillRect(at + size * 0.04, y + size * 0.12, size * 0.5, size * 0.08);
  }
  g.restore();
  return cx;
};
/** letters typed at `cps` letters per second, `t` seconds after typing starts (-> pass to typeText as `shown`) */
export const typed = (t: number, cps = 21) => (t <= 0 ? 0 : t * cps);
/** a blinking caret, on/off every 0.3 s (deterministic) */
export const caretOn = (t: number) => Math.floor(t / 0.3) % 2 === 0;

// ---- marks ---------------------------------------------------------------------------------------------------------
/** a redaction bar wiping in from the left (k = 0..1), marker-like edges */
export const redaction = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, k: number, seed: number) => {
  const e = inOut(k);
  if (e <= 0) return;
  const ww = w * e;
  g.save();
  g.fillStyle = '#121010';
  g.beginPath();
  const steps = 24;
  g.moveTo(x, y + h * 0.08);
  for (let i = 0; i <= steps; i++) g.lineTo(x + (ww * i) / steps, y + h * (0.04 + 0.06 * hash01(seed + i)));
  for (let i = steps; i >= 0; i--) g.lineTo(x + (ww * i) / steps, y + h * (0.94 + 0.05 * hash01(seed + 40 + i)));
  g.closePath();
  g.fill();
  g.restore();
};

/** a pen line along points, drawn to fraction k (sampled at fixed steps: nothing wiggles while it grows) */
export const penLine = (g: CanvasRenderingContext2D, pts: [number, number][], k: number, width: number, color: string, seed: number) => {
  if (k <= 0 || pts.length < 2) return;
  const seg: number[] = [0];
  for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = seg[seg.length - 1];
  const STEP = 3;
  const upto = total * clamp01(k);
  const at = (d: number): [number, number] => {
    let i = 1;
    while (i < seg.length - 1 && seg[i] < d) i++;
    const f = (d - seg[i - 1]) / Math.max(1e-6, seg[i] - seg[i - 1]);
    const wob = Math.sin(d * 0.021 + seed) * width * 0.35;
    const dx = pts[i][0] - pts[i - 1][0];
    const dy = pts[i][1] - pts[i - 1][1];
    const l = Math.hypot(dx, dy) || 1;
    return [pts[i - 1][0] + dx * f - (dy / l) * wob, pts[i - 1][1] + dy * f + (dx / l) * wob];
  };
  g.save();
  g.strokeStyle = color;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.lineWidth = width;
  g.globalAlpha = 0.9;
  g.beginPath();
  const p0 = at(0);
  g.moveTo(p0[0], p0[1]);
  for (let d = STEP; d < upto; d += STEP) {
    const p = at(d);
    g.lineTo(p[0], p[1]);
  }
  const pe = at(upto);
  g.lineTo(pe[0], pe[1]);
  g.stroke();
  g.restore();
};

/** a rubber stamp on its own transparent canvas (ink with worn gaps) */
export const stampCanvas = (text: string, w: number, h: number, seed: number) => {
  const c = makeCanvas(w, h);
  const g = c.getContext('2d')!;
  g.strokeStyle = C.stamp;
  g.fillStyle = C.stamp;
  const b = h * 0.07;
  g.lineWidth = b;
  g.strokeRect(b, b, w - 2 * b, h - 2 * b);
  g.lineWidth = b * 0.35;
  g.strokeRect(b * 2.3, b * 2.3, w - 4.6 * b, h - 4.6 * b);
  g.font = `400 ${h * 0.5}px "${FONT.type}"`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const tw = g.measureText(text).width;
  const sx = Math.min(1, (w - 7 * b) / tw);
  g.save();
  g.translate(w / 2, h * 0.53);
  g.scale(sx, 1);
  // a heavier stamp letter: the typed font drawn a few times
  for (let i = 0; i < 4; i++) g.fillText(text, (i - 1.5) * h * 0.006, 0);
  g.restore();
  // worn ink: knock out specks and streaks
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 900; i++) {
    const x = hash01(seed + i * 1.37) * w;
    const y = hash01(seed + i * 2.71) * h;
    const r = (0.6 + 2.6 * Math.pow(hash01(seed + i * 5.3), 3)) * (h / 260);
    g.globalAlpha = 0.35 + 0.65 * hash01(seed + i * 0.77);
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 0.18;
  for (let i = 0; i < 14; i++) {
    const y = hash01(seed + 300 + i) * h;
    g.fillRect(0, y, w, (0.5 + hash01(seed + 400 + i)) * (h / 120));
  }
  return c;
};
