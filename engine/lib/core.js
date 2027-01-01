// Zapovia engine — core helpers (runs in the browser page)
// Canvas 1920x1080, everything is SVG strings.
const W = 1920, H = 1080;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => (k = clamp(k), k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const easeBack = k => { k = clamp(k); const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
// progress of t inside [a,b]
const prog = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));
// keyframes: [[t,v],[t,v]...] eased
function kf(t, keys, fn = ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; return lerp(v0, v1, fn((t - t0) / (t1 - t0))); }
  }
  return keys[keys.length - 1][1];
}
// deterministic hash for per-id randomness
function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; }
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const g = (inner, attrs = '') => `<g ${attrs}>${inner}</g>`;
const tr = (x, y, inner, s = 1, r = 0) => `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})${r ? ` rotate(${r.toFixed(2)})` : ''}${s !== 1 ? ` scale(${s.toFixed(4)})` : ''}">${inner}</g>`;
const rect = (x, y, w, h, fill, rx = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
const circ = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const ell = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const line = (x1, y1, x2, y2, stroke, w = 4, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const poly = (pts, fill, extra = '') => `<polygon points="${pts.map(p => p.join(',')).join(' ')}" fill="${fill}" ${extra}/>`;
function txt(x, y, s, o = {}) {
  const size = o.size || 40, fill = o.fill || '#222', anchor = o.anchor || 'middle', weight = o.weight || 800;
  const fam = o.family || "Inter, 'DejaVu Sans', sans-serif";
  const stroke = o.stroke ? `stroke="${o.stroke}" stroke-width="${o.sw || 8}" paint-order="stroke" stroke-linejoin="round"` : '';
  const ls = o.ls != null ? `letter-spacing="${o.ls}"` : '';
  return `<text x="${x}" y="${y}" font-family="${fam}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${stroke} ${ls} ${o.extra || ''}>${esc(s)}</text>`;
}
const op = (o, inner) => o >= 0.999 ? inner : (o <= 0.001 ? '' : `<g opacity="${o.toFixed(3)}">${inner}</g>`);
const shadow = (x, y, w, o = .18) => ell(x, y, w, w * 0.16, `rgba(0,0,0,${o})`);

// palette
const C = {
  skinA: '#f2c4a0', skinB: '#e0a884', skinC: '#b97a56', skinD: '#8a5a3c', skinE: '#5e3b26',
  hairK: '#2b211d', hairB: '#5a3a22', hairR: '#a4522a', hairG: '#bdbdbd', hairY: '#e6c06a',
  pants: '#2c3550', pantsG: '#555c66', pantsK: '#3a3a3a', pantsB: '#46658f',
  ink: '#2b2b33', white: '#ffffff', red: '#e5484d', blue: '#3e7bd6', green: '#2f9e62', yellow: '#f4c430', orange: '#f07a2a', purple: '#8a5cd0', pink: '#ee6fa8', teal: '#22a3a3',
};
