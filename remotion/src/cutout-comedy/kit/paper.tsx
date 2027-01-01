// Construction paper: one fibre texture painted ONCE (canvas -> PNG), hand-cut shapes with a fixed wobble, and soft
// table shadows. Every piece = flat craft colour + the fibre overlay + a drop shadow. No outlines, no gradients.
import React from 'react';

export type Pt = [number, number];
const mulberry = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const TILE = 1024;
let tileUrl = '';
/** Tileable fibre overlay (transparent PNG): soft mottling, light + dark fibres, pulp specks. Works on any colour. */
export const paperTile = () => {
  if (tileUrl || typeof document === 'undefined') return tileUrl;
  const c = Object.assign(document.createElement('canvas'), {width: TILE, height: TILE});
  const g = c.getContext('2d');
  if (!g) return '';
  const r = mulberry(9157);
  const octs = ([[4, 0.5], [8, 0.3], [24, 0.16], [96, 0.12]] as const).map(([n, amp]) => ({n, amp, v: Array.from({length: n * n}, () => r() * 2 - 1)}));
  const img = g.createImageData(TILE, TILE), d = img.data;
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      let v = (r() - 0.5) * 0.22; // fine tooth + 4 octaves of smooth value noise (mottling)
      for (const o of octs) {
        const fx = (x / TILE) * o.n, fy = (y / TILE) * o.n, x0 = Math.floor(fx), y0 = Math.floor(fy);
        const sx = (fx - x0) * (fx - x0) * (3 - 2 * (fx - x0)), sy = (fy - y0) * (fy - y0) * (3 - 2 * (fy - y0));
        const at = (xx: number, yy: number) => o.v[(yy % o.n) * o.n + (xx % o.n)];
        const a = at(x0, y0), b = at(x0 + 1, y0), cc = at(x0, y0 + 1), dd = at(x0 + 1, y0 + 1);
        v += o.amp * (a + (b - a) * sx + (cc - a) * sy + (a - b - cc + dd) * sx * sy);
      }
      const k = (y * TILE + x) * 4, light = v >= 0; // light fibres on top, warm brown ones below
      d.set(light ? [255, 252, 244, Math.min(255, v * 30)] : [52, 36, 20, Math.min(255, -v * 40)], k);
    }
  g.putImageData(img, 0, 0);
  // draw near an edge = draw again on the far side, so the tile repeats without seams
  const wrap = (fn: (ox: number, oy: number) => void, x: number, y: number, m: number) => {
    for (const ox of [-TILE, 0, TILE]) for (const oy of [-TILE, 0, TILE]) if (x + ox > -m && x + ox < TILE + m && y + oy > -m && y + oy < TILE + m) fn(ox, oy);
  };
  for (let i = 0; i < 4200; i++) {
    const x = r() * TILE, y = r() * TILE, len = 5 + r() * 20, a = r() * Math.PI * 2, bend = (r() - 0.5) * 9;
    g.strokeStyle = r() < 0.6 ? `rgba(255,253,245,${(0.1 + r() * 0.24).toFixed(3)})` : `rgba(48,32,16,${(0.05 + r() * 0.11).toFixed(3)})`;
    g.lineWidth = 0.5 + r() * 0.9;
    const ex = Math.cos(a) * len, ey = Math.sin(a) * len;
    wrap((ox, oy) => (g.beginPath(), g.moveTo(x + ox, y + oy), g.quadraticCurveTo(x + ox + ex / 2 - (ey / len) * bend, y + oy + ey / 2 + (ex / len) * bend, x + ox + ex, y + oy + ey), g.stroke()), x, y, 30);
  }
  for (let i = 0; i < 900; i++) {
    const x = r() * TILE, y = r() * TILE, rad = r() < 0.12 ? 1.4 + r() * 1.3 : 0.4 + r() * 0.9;
    g.fillStyle = r() < 0.75 ? `rgba(40,26,12,${(0.12 + r() * 0.3).toFixed(3)})` : `rgba(255,255,250,${(0.2 + r() * 0.3).toFixed(3)})`;
    wrap((ox, oy) => (g.beginPath(), g.ellipse(x + ox, y + oy, rad, rad * (0.6 + r() * 0.4), r() * 3, 0, Math.PI * 2), g.fill()), x, y, 4);
  }
  tileUrl = c.toDataURL('image/png');
  return tileUrl;
};

// Four offsets of the same tile (tex 0-3), so neighbouring pieces never show the same fibres.
const OFFS = [[0, 0, 0], [371, 529, 90], [613, 211, 180], [157, 787, 270]];
// Table shadows: [dx, dy, blur, opacity, pad %] for 1 small piece, 2 puppet, 3 set piece, 4 lifted in the air.
const SHADOWS = [[2.2, 3, 1.8, 0.3, 40], [5, 8, 4.5, 0.3, 22], [3.5, 5, 3.5, 0.28, 16], [12, 18, 9, 0.32, 30]];
/** Mount ONCE at the root (before the scenes): the fibre patterns, the brass gradient and the shadow filters. */
export const PaperDefs: React.FC = () => {
  const tile = paperTile();
  return (
    <svg width={0} height={0} style={{position: 'absolute', left: 0, top: 0}} aria-hidden>
      <defs>
        {OFFS.map(([ox, oy, rot], i) => (
          <pattern key={i} id={`cc-t${i}`} patternUnits="userSpaceOnUse" width={TILE} height={TILE} patternTransform={`translate(${ox} ${oy}) rotate(${rot})`}>
            {tile ? <image href={tile} width={TILE} height={TILE} /> : null}
          </pattern>
        ))}
        <radialGradient id="cc-brass" cx="0.38" cy="0.34" r="0.7">
          {([[0, '#FFF0B8'], [0.35, '#E7BE5A'], [1, '#8C6420']] as const).map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
        </radialGradient>
        {SHADOWS.map(([dx, dy, sd, op, pad], i) => (
          <filter key={i} id={`cc-s${i + 1}`} x={`${-pad}%`} y={`${-pad}%`} width={`${100 + pad * 2.4}%`} height={`${100 + pad * 2.4}%`} colorInterpolationFilters="sRGB">
            <feDropShadow dx={dx} dy={dy} stdDeviation={sd} floodColor="#2A1806" floodOpacity={op} />
          </filter>
        ))}
      </defs>
    </svg>
  );
};

// ---------- hand-cut shapes (generated once, cached; the wobble is fixed per piece, never per frame) ----------
const cache = new Map<string, string>();
const memo = (key: string, fn: () => string) => cache.get(key) ?? (cache.set(key, fn()), cache.get(key) as string);
const f1 = (v: number) => Math.round(v * 10) / 10;
/** A periodic wobble (whole cycles around the outline) so closed shapes join seamlessly. */
const wobbler = (seed: number) => {
  const r = mulberry(seed), ph = Array.from({length: 6}, () => r() * Math.PI * 2);
  return (u: number) => ph.reduce((a, p, k) => a + Math.sin(Math.PI * 2 * (k + 2) * u + p) / (k + 2), 0) * 0.55 + (r() - 0.5) * 0.35;
};
/** Smooth closed outline through points (quadratic through midpoints): scissor-cut curves. */
export const smooth = (pts: Pt[]) => {
  const n = pts.length, mid = (i: number) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  let d = `M${f1(mid(0)[0])} ${f1(mid(0)[1])}`;
  for (let i = 1; i <= n; i++) d += `Q${f1(pts[i % n][0])} ${f1(pts[i % n][1])} ${f1(mid(i)[0])} ${f1(mid(i)[1])}`;
  return d + 'Z';
};
/** Hand-cut ellipse. p > 2 squares it off (2.6 = a soft rounded square, 6 = a rounded box). */
export const blob = (seed: number, cx: number, cy: number, rx: number, ry: number, wob = 1.2, p = 2) =>
  memo(`b${seed}|${cx}|${cy}|${rx}|${ry}|${wob}|${p}`, () => {
    const w = wobbler(seed), n = Math.max(24, Math.min(120, Math.round((rx + ry) / 5))), e = 2 / p;
    return smooth(Array.from({length: n}, (_, i): Pt => {
      const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = 1 + (w(i / n) * wob) / Math.max(8, (rx + ry) / 2);
      return [cx + Math.sign(c) * Math.pow(Math.abs(c), e) * rx * k, cy + Math.sign(s) * Math.pow(Math.abs(s), e) * ry * k];
    }));
  });
/** Hand-cut polygon: straight scissor runs with a slight drift, crisp corners. */
export const poly = (seed: number, pts: Pt[], wob = 0.9, seg = 22) =>
  memo(`p${seed}|${pts.join(';')}|${wob}|${seg}`, () => {
    const r = mulberry(seed);
    let d = '';
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(len / seg));
      const nx = -(q[1] - p[1]) / (len || 1), ny = (q[0] - p[0]) / (len || 1), ph = r() * 6;
      for (let j = 0; j < m; j++) {
        const u = j / m, o = j === 0 ? 0 : (Math.sin(u * 9 + ph) * 0.6 + (r() - 0.5) * 0.8) * wob * Math.sin(Math.PI * u);
        d += `${i === 0 && j === 0 ? 'M' : 'L'}${f1(p[0] + (q[0] - p[0]) * u + nx * o)} ${f1(p[1] + (q[1] - p[1]) * u + ny * o)}`;
      }
    });
    return d + 'Z';
  });
/** Hand-cut polygon with rounded corners of radius r (torsos, signs, houses). */
export const cut = (seed: number, pts: Pt[], r = 8, wob = 0.9, seg = 20) =>
  memo(`c${seed}|${pts.join(';')}|${r}|${wob}|${seg}`, () => {
    const rr = mulberry(seed), n = pts.length;
    const toward = (a: Pt, b: Pt, dist: number): Pt => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.min(dist, l / 2) / l;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    };
    let d = '';
    for (let i = 0; i < n; i++) {
      const v = pts[i], next = pts[(i + 1) % n], p1 = toward(v, pts[(i + n - 1) % n], r), p2 = toward(v, next, r), q1 = toward(next, v, r);
      d += `${i === 0 ? 'M' : 'L'}${f1(p1[0])} ${f1(p1[1])}Q${f1(v[0])} ${f1(v[1])} ${f1(p2[0])} ${f1(p2[1])}`;
      const len = Math.hypot(q1[0] - p2[0], q1[1] - p2[1]), m = Math.max(1, Math.round(len / seg));
      const nx = -(q1[1] - p2[1]) / (len || 1), ny = (q1[0] - p2[0]) / (len || 1), ph = rr() * 6;
      for (let j = 1; j < m; j++) {
        const u = j / m, o = (Math.sin(u * 7 + ph) * 0.6 + (rr() - 0.5) * 0.7) * wob * Math.sin(Math.PI * u);
        d += `L${f1(p2[0] + (q1[0] - p2[0]) * u + nx * o)} ${f1(p2[1] + (q1[1] - p2[1]) * u + ny * o)}`;
      }
    }
    return d + 'Z';
  });
/** Hand-cut box (corner radius r). */
export const box = (seed: number, x: number, y: number, w: number, h: number, r = 3, wob = 0.9) => cut(seed, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, wob);
/** A ragged torn line from a to b (points), for torn paper edges. */
export const tornLine = (seed: number, a: Pt, b: Pt, amp = 7, step = 9): Pt[] => {
  const r = mulberry(seed), len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(len / step));
  const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
  let drift = 0;
  return Array.from({length: n + 1}, (_, i) => {
    drift = drift * 0.7 + (r() - 0.5) * amp;
    const u = i / n, o = i === 0 || i === n ? 0 : drift + (r() - 0.5) * amp * 0.5;
    return [a[0] + (b[0] - a[0]) * u + nx * o, a[1] + (b[1] - a[1]) * u + ny * o] as Pt;
  });
};
export const ptsPath = (pts: Pt[], close = true) => pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`).join('') + (close ? 'Z' : '');

/** A torn sheet: its top edge from a to b is ripped by hand and the paper's pale core shows along the tear (a lighter
 *  ragged rim just above the coloured face); the other sides run straight down to `bottom`. For hills, grass strips,
 *  ground layers: the most "paper" edge there is. */
export const tornSheet = (seed: number, a: Pt, b: Pt, bottom: number, amp = 9, step = 16) => {
  const top = tornLine(seed, a, b, amp, step);
  const core = tornLine(seed + 1, [a[0], a[1] - 4], [b[0], b[1] - 4], amp * 0.6, step * 0.6);
  const body = (pts: Pt[]) => ptsPath([...pts, [b[0], bottom], [a[0], bottom]]);
  return {face: body(top), core: body(core)};
};

// ---------- pieces ----------
export type Sh = 0 | 1 | 2 | 3 | 4;
/** One paper piece: flat colour + fibre overlay (+ a soft table shadow: 1 small, 2 puppet, 3 set piece, 4 in the air). */
export const P: React.FC<{d: string; fill: string; tex?: number; sh?: Sh; tf?: string; op?: number}> = ({d, fill, tex = 0, sh = 0, tf, op}) => (
  <g filter={sh ? `url(#cc-s${sh})` : undefined} transform={tf} opacity={op}>
    <path d={d} fill={fill} />
    <path d={d} fill={`url(#cc-t${tex % 4})`} />
  </g>
);
/** A group of pieces that casts ONE shadow (cheaper than a shadow per piece). */
export const G: React.FC<{sh?: Sh; tf?: string; children: React.ReactNode; op?: number}> = ({sh = 0, tf, children, op}) => (
  <g filter={sh ? `url(#cc-s${sh})` : undefined} transform={tf} opacity={op}>{children}</g>
);
/** A torn sheet piece (see tornSheet): the pale core rim first, the coloured face on top, one shadow for both. */
export const Torn: React.FC<{seed: number; a: Pt; b: Pt; bottom: number; fill: string; core?: string; tex?: number; sh?: Sh; amp?: number}> = ({seed, a, b, bottom, fill, core = '#FBF5E6', tex = 0, sh = 3, amp = 9}) => {
  const t = tornSheet(seed, a, b, bottom, amp);
  return (
    <G sh={sh}>
      <P d={t.core} fill={core} tex={tex + 1} />
      <P d={t.face} fill={fill} tex={tex} />
    </G>
  );
};
/** A brass split-pin fastener: what holds the puppets' joints together. */
export const Pin: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 6}) => (
  <g><circle cx={x + 0.8} cy={y + 1.2} r={r} fill="#2A1806" opacity={0.35} /><circle cx={x} cy={y} r={r} fill="url(#cc-brass)" /><circle cx={x - r * 0.3} cy={y - r * 0.32} r={r * 0.28} fill="#FFF6D6" opacity={0.85} /></g>
);
