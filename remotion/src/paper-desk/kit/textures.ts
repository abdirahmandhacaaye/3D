// Textures painted ONCE on a canvas with a seeded generator, cached per tab, used as CSS / SVG images.
// Every tile wraps seamlessly, so it can repeat forever.
type G = CanvasRenderingContext2D;
const rng = (seed: number) => () => {
  let t = Math.imul((seed = (seed + 0x6d2b79f5) | 0) ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const cache: Record<string, string> = {};
const paint = (key: string, w: number, h: number, seed: number, draw: (g: G, r: () => number) => void) => {
  if (cache[key] || typeof document === 'undefined') return cache[key] ?? '';
  const cv = Object.assign(document.createElement('canvas'), {width: w, height: h});
  draw(cv.getContext('2d')!, rng(seed));
  return (cache[key] = cv.toDataURL('image/png'));
};
/** Fill every pixel: px(data, index) writes RGBA. */
const pixels = (g: G, w: number, h: number, px: (d: Uint8ClampedArray, i: number) => void) => {
  const im = g.getImageData(0, 0, w, h);
  for (let i = 0; i < im.data.length; i += 4) px(im.data, i);
  g.putImageData(im, 0, 0);
};
/** Periodic value noise in [-1, 1]: a random value every `cell` px, smoothly blended, wrapping at `size`. */
const valueNoise = (r: () => number, size: number, cell: number) => {
  const n = size / cell, v = Array.from({length: n * n}, () => r() * 2 - 1), at = (i: number, j: number) => v[((j + n) % n) * n + ((i + n) % n)];
  const s = (u: number) => u * u * (3 - 2 * u);
  return (x: number, y: number) => {
    const fx = x / cell, fy = y / cell, i = Math.floor(fx), j = Math.floor(fy), u = s(fx - i), w = s(fy - j);
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - w) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * w;
  };
};
const wrap = (S: number, f: (dx: number, dy: number) => void) => [-S, 0, S].forEach((dx) => [-S, 0, S].forEach((dy) => f(dx, dy)));
/**
 * Paper surface, transparent, for any paper colour. Signed per-pixel "relief": tooth (every pixel), grain (3 px) and
 * formation clouds (40 px) push each pixel a touch lighter or warmer-darker; then pulp flecks, rare specks and fibres.
 */
export const paperTile = () =>
  paint('paper', 640, 640, 11, (g, r) => {
    const S = 640, grain = valueNoise(r, S, 3), cloud = valueNoise(r, S, 40);
    pixels(g, S, S, (d, i) => {
      const x = (i / 4) % S, y = Math.floor(i / 4 / S), s = Math.max(-1, Math.min(1, (r() - 0.5) * 0.9 + grain(x, y) * 0.6 + cloud(x, y) * 0.45));
      [d[i], d[i + 1], d[i + 2], d[i + 3]] = s > 0 ? [255, 255, 255, s * 34] : [112, 86, 58, -s * 30];
    });
    for (let k = 0; k < 2600; k++) {
      const x = r() * S, y = r() * S, s = 0.6 + r() * 1.5, light = r() < 0.55, speck = r() < 0.012;
      g.fillStyle = speck ? `rgba(92,70,48,${0.2 + r() * 0.2})` : light ? `rgba(255,255,255,${0.1 + r() * 0.16})` : `rgba(132,100,66,${0.05 + r() * 0.07})`;
      wrap(S, (dx, dy) => (g.beginPath(), g.arc(x + dx, y + dy, speck ? 0.7 + r() * 0.5 : s, 0, 6.283), g.fill()));
    }
    for (let k = 0; k < 1100; k++) {
      const x = r() * S, y = r() * S, a = r() * Math.PI, light = r() < 0.55, l = light ? 6 + r() * 30 : 5 + r() * 20, bend = (r() - 0.5) * 8;
      g.strokeStyle = light ? `rgba(255,255,255,${0.14 + r() * 0.18})` : `rgba(136,106,72,${0.04 + r() * 0.05})`;
      g.lineWidth = 0.45 + r() * 0.85;
      const [cx, cy] = [Math.cos(a), Math.sin(a)];
      wrap(S, (dx, dy) => (g.beginPath(), g.moveTo(x + dx, y + dy), g.quadraticCurveTo(x + dx + cx * l * 0.5 - cy * bend, y + dy + cy * l * 0.5 + cx * bend, x + dx + cx * l, y + dy + cy * l), g.stroke()));
    }
  });
/** Painted oak tabletop (the fallback when no desk photo is given): 4 planks, waving grain, seams, butt joints. */
export const woodTile = () =>
  paint('wood', 1600, 1040, 23, (g, r) => {
    const W = 1600, P = 260, fill = (c: string | CanvasGradient, x: number, y: number, w: number, h: number) => ((g.fillStyle = c), g.fillRect(x, y, w, h));
    [[178, 128, 82], [168, 118, 74], [174, 124, 79], [162, 112, 68]].forEach(([cr, cg, cb], p) => {
      const y0 = p * P, grd = g.createLinearGradient(0, y0, 0, y0 + P);
      grd.addColorStop(0, `rgb(${cr + 5},${cg + 5},${cb + 4})`);
      grd.addColorStop(1, `rgb(${cr - 6},${cg - 6},${cb - 5})`);
      fill(grd, 0, y0, W, P);
      g.save();
      g.beginPath();
      g.rect(0, y0, W, P);
      g.clip(); // keep each plank's grain inside the plank
      for (let k = 0; k < 170; k++) {
        const yy = y0 - 20 + r() * (P + 40), a1 = 1 + r() * (r() < 0.15 ? 16 : 5), f1 = 1 + Math.floor(r() * 2), ph1 = r() * 6.283;
        const a2 = r() * 1.6, f2 = 3 + Math.floor(r() * 6), ph2 = r() * 6.283, dark = r() < 0.75;
        g.strokeStyle = dark ? `rgba(120,80,42,${0.04 + r() * 0.12})` : `rgba(255,238,210,${0.06 + r() * 0.12})`;
        g.lineWidth = 0.5 + r() * (dark ? 2.4 : 1.6);
        g.beginPath();
        for (let x = -10; x <= W + 10; x += 10) g.lineTo(x, yy + a1 * Math.sin((6.283 * f1 * x) / W + ph1) + a2 * Math.sin((6.283 * f2 * x) / W + ph2));
        g.stroke();
      }
      g.restore();
      fill('rgba(96,62,32,0.34)', 0, y0, W, 2); // plank seam (dark line + lit edge) and one butt joint per plank
      fill('rgba(255,240,214,0.24)', 0, y0 + 2, W, 1);
      fill('rgba(96,62,32,0.22)', Math.round(150 + r() * 1300), y0, 2, P);
    });
    pixels(g, W, 1040, (d, i) => { // speckle: every pixel a touch lighter or darker
      const v = r() - 0.5, k = (v > 0 ? v * 14 : -v * 16) / 255, c = v > 0 ? [255, 255, 255] : [110, 72, 38];
      for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * (1 - k) + c[j] * k;
    });
  });
/** Film grain tile: mid-grey noise for an overlay blend. */
export const grainTile = () =>
  paint('grain', 256, 256, 5, (g, r) => pixels(g, 256, 256, (d, i) => {
    d[i] = d[i + 1] = d[i + 2] = 128 + (r() - 0.5) * 96;
    d[i + 3] = 255;
  }));
/** Paper tooth for graphite: mostly white with dark pits (used as an SVG mask, so pencil lines go grainy). */
export const toothTile = () =>
  paint('tooth', 128, 128, 7, (g, r) => pixels(g, 128, 128, (d, i) => {
    const v = r();
    [d[i], d[i + 1], d[i + 2], d[i + 3]] = [255, 255, 255, v < 0.22 ? 70 + v * 300 : 205 + v * 50];
  }));
