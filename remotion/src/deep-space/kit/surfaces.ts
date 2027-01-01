import {noise2D, noise3D} from '@remotion/noise';

// Planet surfaces, painted ONCE (cached) as equirectangular RGBA textures. The noise is sampled on the sphere itself,
// so there is no seam and no pinched pole. Channel A is a mask: 255 = ocean (shiny), 0 = anything else. In a cloud
// layer A = cloud cover. Every surface is original and procedural: no image files, no downloads.
export type Tex = {w: number; h: number; data: Uint8ClampedArray};
export type RGB = [number, number, number];
const cache = new Map<string, Tex>();

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mixRGB = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul = (a: RGB, k: number): RGB => [a[0] * k, a[1] * k, a[2] * k];
export const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const DEG = 180 / Math.PI;

const fbm = (seed: string, x: number, y: number, z: number, oct: number) => {
  let a = 0.5;
  let f = 1;
  let s = 0;
  for (let o = 0; o < oct; o++) {
    s += a * noise3D(seed, x * f, y * f, z * f);
    a *= 0.5;
    f *= 2.02;
  }
  return s;
};

const paint = (key: string, w: number, h: number, fn: (x: number, y: number, z: number, lat: number, lon: number) => [number, number, number, number]): Tex => {
  const hit = cache.get(key);
  if (hit) return hit;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let j = 0; j < h; j++) {
    const lat = (0.5 - (j + 0.5) / h) * Math.PI;
    const cl = Math.cos(lat);
    const sl = Math.sin(lat);
    for (let i = 0; i < w; i++) {
      const lon = ((i + 0.5) / w) * 2 * Math.PI - Math.PI;
      const c = fn(cl * Math.cos(lon), sl, cl * Math.sin(lon), lat, lon);
      const k = (j * w + i) * 4;
      data[k] = c[0];
      data[k + 1] = c[1];
      data[k + 2] = c[2];
      data[k + 3] = c[3];
    }
  }
  const t = {w, h, data};
  cache.set(key, t);
  return t;
};

/** colour bands by latitude in degrees, listed north to south, blended smoothly */
const bands = (stops: [number, string][]) => {
  const s = stops.map(([d, c]) => [d, hex(c)] as [number, RGB]);
  return (deg: number): RGB => {
    if (deg >= s[0][0]) return s[0][1];
    for (let k = 1; k < s.length; k++) {
      if (deg >= s[k][0]) return mixRGB(s[k][1], s[k - 1][1], smooth(0, 1, (deg - s[k][0]) / (s[k - 1][0] - s[k][0])));
    }
    return s[s.length - 1][1];
  };
};

/** an oval storm: returns its normalised distance (1 = the edge); all values in degrees */
const oval = (latD: number, lonD: number, lat0: number, lon0: number, a: number, b: number) => {
  const dl = ((lonD - lon0 + 540) % 360) - 180;
  return Math.sqrt((dl / a) * (dl / a) + ((latD - lat0) / b) * ((latD - lat0) / b));
};

const mulberry = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** seeded crater centres on the unit sphere; r = angular radius in radians */
const craters = (seed: number, n: number) => {
  const rnd = mulberry(seed);
  return Array.from({length: n}, () => {
    const u = rnd() * 2 - 1;
    const th = rnd() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const r = 0.03 + Math.pow(rnd(), 2.4) * 0.16;
    return {x: s * Math.cos(th), y: u, z: s * Math.sin(th), r, cosOut: Math.cos(r * 1.3)};
  });
};

const JUP = bands([[90, '#B8A58D'], [62, '#C8B497'], [48, '#D9C5A3'], [38, '#B78B62'], [31, '#EADBBE'], [25, '#A7683F'], [19, '#CB8857'], [13, '#F3E7CD'], [6, '#E6CDA6'], [0, '#F0E2C4'], [-6, '#D7B186'], [-11, '#AE6B40'], [-17, '#C98D5E'], [-21, '#F1E3C7'], [-28, '#B88A61'], [-35, '#E4D2B0'], [-44, '#C2A07B'], [-58, '#CFBB9B'], [-90, '#B5A28A']]);
const SAT = bands([[90, '#C3AE88'], [72, '#D3BE96'], [55, '#E0CBA2'], [40, '#D6B98A'], [28, '#E9D7B0'], [17, '#D2B07F'], [7, '#EEDDB7'], [0, '#F3E4C4'], [-9, '#E0C598'], [-20, '#D4B585'], [-32, '#E7D3AC'], [-48, '#D0B68D'], [-68, '#CBB592'], [-90, '#BCAB8C']]);
const ICE = bands([[90, '#6E98F2'], [55, '#4D7CE8'], [30, '#5A8CF4'], [12, '#3F6EDC'], [0, '#4677E4'], [-15, '#3462CF'], [-35, '#4C80EE'], [-60, '#5D89EE'], [-90, '#6A92F0']]);

export const SURFACES = {
  /** a blue ocean world with continents, deserts, mountains and ice caps (A = ocean mask for the sun glint) */
  earth: () =>
    paint('ds-earth', 512, 256, (x, y, z, lat) => {
      const w = fbm('ew', x * 1.2, y * 1.2, z * 1.2, 3) * 0.55;
      const h = fbm('eh', x * 1.5 + w, y * 1.5 + w, z * 1.5 + w, 6) + 0.1 * fbm('ed', x * 6, y * 6, z * 6, 3);
      const al = Math.abs(lat) / (Math.PI / 2);
      const ice = smooth(0.8, 0.86, al + 0.06 * fbm('ei', x * 5, y * 5, z * 5, 2));
      let c: RGB;
      let ocean = 0;
      if (h < 0.08) {
        c = mixRGB(hex('#2A76D2'), hex('#0B2A6E'), smooth(0, 0.7, clamp01((0.08 - h) / 0.45)));
        ocean = 1;
      } else {
        c = mixRGB(hex('#2F6B2C'), hex('#6C8A3A'), smooth(-0.35, 0.35, fbm('ev', x * 3.2, y * 3.2, z * 3.2, 4)));
        const desert = smooth(0.1, 0.24, al) * (1 - smooth(0.34, 0.46, al)) * smooth(-0.15, 0.2, fbm('es', x * 2.4, y * 2.4, z * 2.4, 3));
        c = mixRGB(c, hex('#C8A465'), desert);
        c = mixRGB(c, hex('#6E6250'), smooth(0.25, 0.45, h) * 0.55);
        c = mixRGB(c, hex('#8C978A'), smooth(0.58, 0.78, al));
      }
      c = mixRGB(c, hex('#EEF3FA'), ice);
      return [c[0], c[1], c[2], ice > 0.5 ? 0 : ocean * 255];
    }),
  /** swirling cloud cover for the ocean world (A = cover) */
  earthClouds: () =>
    paint('ds-earth-clouds', 512, 256, (x, y, z, lat) => {
      const w = fbm('cw', x * 2, y * 2, z * 2, 3) * 0.8;
      const n = fbm('cn', x * 2.6 + w, y * 4 + w, z * 2.6 + w, 5);
      const belt = 0.75 + 0.25 * Math.cos(lat * 5.5);
      return [255, 255, 255, Math.round(smooth(0.0, 0.32, n * belt + 0.04) * 235)];
    }),
  /** rust desert, dark plains and a white polar cap */
  mars: () =>
    paint('ds-mars', 256, 128, (x, y, z, lat) => {
      const n = fbm('mn', x * 1.8, y * 1.8, z * 1.8, 6);
      let c = mixRGB(hex('#D0693A'), hex('#7C3220'), smooth(-0.05, 0.4, n));
      c = mixRGB(c, hex('#E79A66'), smooth(0.05, 0.45, -n) * 0.5);
      c = mul(c, 0.9 + 0.14 * fbm('md', x * 6, y * 6, z * 6, 3));
      c = mixRGB(c, hex('#F4EEE6'), smooth(0.84, 0.9, lat / (Math.PI / 2) + 0.04 * fbm('mc', x * 5, y * 5, z * 5, 2)));
      return [c[0], c[1], c[2], 0];
    }),
  /** grey rock covered in craters (dark floors, bright rims) */
  mercury: () => {
    const cr = craters(7, 90);
    return paint('ds-mercury', 256, 128, (x, y, z) => {
      let c = mixRGB(hex('#A19F9A'), hex('#5E5C59'), smooth(-0.3, 0.4, fbm('qn', x * 2.5, y * 2.5, z * 2.5, 5)));
      let k = 1;
      for (const q of cr) {
        const d = x * q.x + y * q.y + z * q.z;
        if (d < q.cosOut) continue;
        const a = Math.acos(Math.min(1, d)) / q.r;
        if (a < 1) k *= 0.8 + 0.12 * a;
        else if (a < 1.3) k *= 1 + 0.22 * (1 - Math.abs(a - 1.12) / 0.18);
      }
      c = mul(c, k);
      return [c[0], c[1], c[2], 0];
    });
  },
  /** thick creamy cloud deck with soft swirling stripes */
  venus: () =>
    paint('ds-venus', 256, 128, (x, y, z, lat) => {
      const w = fbm('vw', x * 1.6, y * 1.6, z * 1.6, 4);
      const s = Math.sin(lat * 6 + w * 3 + fbm('vs', x * 3.5, y * 3.5, z * 3.5, 3) * 1.6);
      const c = mul(mixRGB(hex('#F1DCAA'), hex('#C99C5E'), smooth(-0.7, 0.9, s) * 0.8), 0.94 + 0.08 * fbm('vh', x * 5, y * 5, z * 5, 3));
      return [c[0], c[1], c[2], 0];
    }),
  /** a banded gas giant: turbulent belts and zones, fine streaks, a great red storm with a pale collar, white ovals */
  jupiter: () =>
    paint('ds-jupiter', 1536, 768, (x, y, z, lat, lon) => {
      const t1 = fbm('jt', x * 2.6, y * 2.6, z * 2.6, 4);
      const t2 = fbm('ju', x * 8, y * 8, z * 8, 3);
      const t3 = fbm('jv', x * 18 + t2 * 0.8, y * 18, z * 18 + t2 * 0.8, 3); // small eddies along the band edges
      let c = JUP(lat * DEG + t1 * 3.4 + t2 * 1.2 + t3 * 0.9);
      c = mul(c, 0.93 + 0.1 * (noise3D('js', x * 3, y * 40, z * 3) * 0.6 + noise3D('js2', x * 7, y * 90, z * 7) * 0.4));
      const lonD = lon * DEG;
      const e = oval(lat * DEG + t2 * 0.8, lonD + t1 * 4, -22, 40, 14, 7);
      c = mixRGB(c, hex('#F3E3C8'), (1 - smooth(1.0, 1.6, e)) * smooth(0.75, 1.0, e) * 0.75);
      c = mixRGB(c, hex('#C35C38'), (1 - smooth(0.6, 1.0, e)) * 0.92);
      c = mixRGB(c, hex('#DB7C4E'), (1 - smooth(0.0, 0.55, e)) * 0.45);
      for (const [la, lo] of [[-33, -60], [-33, -18], [-41, 112], [38, 150]]) {
        c = mixRGB(c, hex('#F7F0E2'), (1 - smooth(0.55, 1.0, oval(lat * DEG + t2 * 0.4, lonD, la, lo, 3.6, 2.3))) * 0.85);
      }
      return [c[0], c[1], c[2], 0];
    }),
  /** a pale ringed giant with soft, calm bands */
  saturn: () =>
    paint('ds-saturn', 1024, 512, (x, y, z, lat) => {
      const c = mul(SAT(lat * DEG + fbm('st', x * 2.4, y * 2.4, z * 2.4, 4) * 1.6 + fbm('sv', x * 9, y * 9, z * 9, 2) * 0.35), 0.96 + 0.045 * noise3D('ss', x * 3, y * 36, z * 3));
      return [c[0], c[1], c[2], 0];
    }),
  /** a deep blue ice giant with faint bands and one dark storm */
  ice: () =>
    paint('ds-ice', 256, 128, (x, y, z, lat, lon) => {
      let c = mul(ICE(lat * DEG + fbm('it', x * 2.2, y * 2.2, z * 2.2, 4) * 2.4), 0.94 + 0.08 * noise3D('is', x * 3, y * 30, z * 3));
      const e = oval(lat * DEG, lon * DEG, -20, 30, 11, 6);
      c = mixRGB(c, hex('#1F3C8F'), (1 - smooth(0.6, 1.0, e)) * 0.85);
      c = mixRGB(c, hex('#DCE8FF'), (1 - smooth(0.4, 1.0, oval(lat * DEG, lon * DEG, -13, 42, 7, 1.6))) * 0.7);
      return [c[0], c[1], c[2], 0];
    }),
  /** a star's surface: boiling granulation over large bright and dim regions (shaded as emissive) */
  sun: () =>
    paint('ds-sun', 512, 256, (x, y, z) => {
      const v = clamp01(0.62 + 0.42 * fbm('sg', x * 16, y * 16, z * 16, 3) + 0.12 * fbm('ss2', x * 3, y * 3, z * 3, 4));
      const c = mixRGB(hex('#FF8A2A'), hex('#FFF3D2'), v);
      return [c[0], c[1], c[2], 0];
    }),
};
export type SurfaceName = keyof typeof SURFACES;

/** fine, uneven ring structure (ringlets) as a function of the distance from the planet in radii */
export const ringNoise = (rho: number) => 0.5 * noise2D('ring-a', rho * 70, 0.3) + 0.3 * noise2D('ring-b', rho * 230, 1.7) + 0.2 * noise2D('ring-c', rho * 610, 3.1);
