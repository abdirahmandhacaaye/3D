import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {Img} from 'remotion';
import {noise2D} from '@remotion/noise';
import {RGB, SURFACES, SurfaceName, Tex, clamp01, hex, mixRGB, ringNoise, smooth} from './surfaces';

// ============================================================================================================
// REAL-LOOKING PLANETS. Each planet is a <canvas> shaded pixel by pixel like a tiny 3D renderer:
//   - its surface texture is wrapped on the sphere and turns (spin = turns, so features roll across the face);
//   - soft day/night terminator, limb darkening, a blue/warm atmosphere that brightens toward the lit edge;
//   - a thin halo hugging the limb (fixed width: glows never grow or pulse);
//   - rings with real structure (gaps, ringlets), passing BEHIND the planet on the far side and IN FRONT on the near
//     side, the rings' shadow on the planet and the planet's shadow on the rings.
// Everything that does not change with spin is computed once into a lookup table (cached per size + light), so a
// frame only samples the texture. HiDPI aware: renders at devicePixelRatio, so a 4K render stays sharp.
// ============================================================================================================
export type V3 = [number, number, number];
export type RingSpec = {inner: number; outer: number; alpha: (rho: number) => number; color: (rho: number) => RGB};
export type Look = {
  surface: SurfaceName;
  clouds?: SurfaceName;
  atmo?: string; // rim + halo colour
  atmoStrength?: number; // inner rim scattering, 0..1
  halo?: number; // halo width outside the limb, in planet radii
  haloStrength?: number; // 0..1
  limb?: number; // limb darkening, 0..1 (gas giants ~0.4)
  spec?: number; // sun glint on oceans, 0..1
  emissive?: boolean; // a star: no lighting, strong limb darkening
  ring?: RingSpec;
  tilt?: number; // axis tilt in the screen plane, degrees (negative = north pole leans left)
  lean?: number; // axis lean toward the viewer, degrees (opens up the rings)
};

/** default light: the sun up-left and in front of the planet */
export const LIGHT: V3 = [-0.55, -0.4, 0.73];

const band = (rho: number, a: number, b: number, e = 0.006) => smooth(a - e, a + e, rho) * (1 - smooth(b - e, b + e, rho));
/** Saturn-like rings, in planet radii: faint C ring, bright dense B ring, the Cassini gap, A ring with a thin gap, F ring */
export const RINGS_SATURN: RingSpec = {
  inner: 1.2,
  outer: 2.36,
  alpha: (rho) => {
    const n = ringNoise(rho);
    let a = band(rho, 1.24, 1.53) * (0.16 + 0.08 * n) + band(rho, 1.53, 1.95, 0.004) * (0.8 + 0.15 * n) + band(rho, 2.03, 2.27, 0.004) * (0.55 + 0.14 * n);
    a *= 1 - 0.85 * Math.exp(-Math.pow((rho - 2.214) / 0.0035, 2));
    a += 0.42 * Math.exp(-Math.pow((rho - 2.325) / 0.004, 2));
    return Math.min(0.97, Math.max(0, a));
  },
  color: (rho) => {
    const n = 0.93 + 0.09 * ringNoise(rho + 3.7);
    const c = rho < 1.53 ? mixRGB(hex('#7D6E5C'), hex('#A8957A'), clamp01((rho - 1.24) / 0.29)) : rho < 1.99 ? mixRGB(hex('#EFE0BE'), hex('#D8C297'), clamp01((rho - 1.53) / 0.42)) : mixRGB(hex('#D6C4A0'), hex('#BBA884'), clamp01((rho - 2.03) / 0.3));
    return [c[0] * n, c[1] * n, c[2] * n];
  },
};

export const LOOKS = {
  earth: {surface: 'earth', clouds: 'earthClouds', atmo: '#7FB0FF', atmoStrength: 0.8, halo: 0.08, haloStrength: 0.9, limb: 0.08, spec: 0.6},
  mercury: {surface: 'mercury', atmo: '#B9BED0', atmoStrength: 0.06, halo: 0.04, haloStrength: 0.22, limb: 0.15},
  venus: {surface: 'venus', atmo: '#FFE2B0', atmoStrength: 0.6, halo: 0.07, haloStrength: 0.7, limb: 0.25},
  mars: {surface: 'mars', atmo: '#FFB08A', atmoStrength: 0.35, halo: 0.05, haloStrength: 0.5, limb: 0.15},
  jupiter: {surface: 'jupiter', atmo: '#FFE3BF', atmoStrength: 0.35, halo: 0.045, haloStrength: 0.55, limb: 0.42, tilt: -3},
  saturn: {surface: 'saturn', atmo: '#FFE9C4', atmoStrength: 0.3, halo: 0.045, haloStrength: 0.5, limb: 0.4, tilt: -15, lean: 19, ring: RINGS_SATURN},
  ice: {surface: 'ice', atmo: '#9DC0FF', atmoStrength: 0.6, halo: 0.07, haloStrength: 0.8, limb: 0.3},
  sun: {surface: 'sun', emissive: true},
} satisfies Record<string, Look>;

const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

type Lut = {
  W: number;
  H: number;
  n: number;
  idx: Int32Array; // pixel index of each active pixel
  cov: Float32Array; // planet coverage (0 = no planet here)
  u0: Float32Array; // texture u (turns) at spin 0
  v: Float32Array; // texture v (0 = north pole, 1 = south pole)
  shade: Float32Array; // diffuse x limb x ring shadow
  atmoA: Float32Array; // atmosphere added at the rim
  spec: Float32Array; // ocean glint
  limbZ: Float32Array; // facing ratio (for stars)
  back: Float32Array; // premultiplied RGBA under the planet (halo, far ring)
  front: Float32Array; // premultiplied RGBA over the planet (near ring)
  img?: ImageData;
};

const buildLut = (look: Look, r0: number, dpr: number, light: V3): Lut => {
  const L = norm(light);
  const r = r0 * dpr;
  const ring = look.ring;
  const haloW = Math.max(1.5, (look.halo ?? 0.06) * r);
  const ext = Math.max(r + (look.emissive ? 1 : haloW * 4.5), ring ? ring.outer * r + 2 : 0) + 2;
  const W = Math.ceil(ext) * 2;
  const H = W;
  const half = W / 2;
  const la = ((look.lean ?? 0) * Math.PI) / 180;
  const tl = ((look.tilt ?? 0) * Math.PI) / 180;
  const P: V3 = [Math.cos(la) * Math.sin(tl), -Math.cos(la) * Math.cos(tl), Math.sin(la)]; // north pole
  const E: V3 = [-Math.sin(la) * Math.sin(tl), Math.sin(la) * Math.cos(tl), Math.cos(la)]; // longitude 0 (faces us)
  const F = cross(P, E);
  const Hv = norm([L[0], L[1], L[2] + 1]);
  const Lxy = Math.hypot(L[0], L[1]) || 1;
  const atmo = hex(look.atmo ?? '#7FA6FF');
  const LP = dot(L, P);
  const litSide = Math.sign(LP) === Math.sign(P[2]) ? 1 : 0.5; // we see the rings' unlit face: dimmer
  // the ring profile, sampled finely and kept as running sums, so each pixel averages exactly the slice of rings it
  // covers: fine ringlets never shimmer or turn into moire, at any size, angle or render scale
  const RT = 4096;
  const SA = new Float64Array(RT + 1);
  const SC = new Float64Array((RT + 1) * 3);
  if (ring) {
    for (let i = 0; i < RT; i++) {
      const rho = ring.inner + ((i + 0.5) / RT) * (ring.outer - ring.inner);
      const a = ring.alpha(rho);
      const c = ring.color(rho);
      SA[i + 1] = SA[i] + a;
      SC[(i + 1) * 3] = SC[i * 3] + a * c[0];
      SC[(i + 1) * 3 + 1] = SC[i * 3 + 1] + a * c[1];
      SC[(i + 1) * 3 + 2] = SC[i * 3 + 2] + a * c[2];
    }
  }
  const span = ring ? ring.outer - ring.inner : 1;
  const sumAt = (S: Float64Array, stride: number, ch: number, pos: number) => {
    if (pos <= 0) return 0;
    if (pos >= RT) return S[RT * stride + ch];
    const i = Math.floor(pos);
    const f = pos - i;
    return S[i * stride + ch] * (1 - f) + S[(i + 1) * stride + ch] * f;
  };
  const avg: number[] = [0, 0, 0, 0];
  /** mean alpha + mean premultiplied colour of the rings over [rho - foot/2, rho + foot/2] (planet radii) */
  const ringAvg = (rho: number, foot: number) => {
    const inner = ring ? ring.inner : 0;
    const a = ((rho - foot / 2 - inner) / span) * RT;
    const b = ((rho + foot / 2 - inner) / span) * RT;
    const w = Math.max(1e-6, b - a);
    avg[0] = (sumAt(SA, 1, 0, b) - sumAt(SA, 1, 0, a)) / w;
    avg[1] = (sumAt(SC, 3, 0, b) - sumAt(SC, 3, 0, a)) / w;
    avg[2] = (sumAt(SC, 3, 1, b) - sumAt(SC, 3, 1, a)) / w;
    avg[3] = (sumAt(SC, 3, 2, b) - sumAt(SC, 3, 2, a)) / w;
  };
  const rhoAt = (X: number, Y: number) => Math.hypot(X, Y, -(X * P[0] + Y * P[1]) / P[2]) / r;

  const N = W * H;
  const idx = new Int32Array(N);
  const cov = new Float32Array(N);
  const u0 = new Float32Array(N);
  const vv = new Float32Array(N);
  const shade = new Float32Array(N);
  const atmoA = new Float32Array(N);
  const spec = new Float32Array(N);
  const limbZ = new Float32Array(N);
  const back = new Float32Array(N * 4);
  const front = new Float32Array(N * 4);
  let n = 0;
  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      const x = px + 0.5 - half;
      const y = py + 0.5 - half;
      const d = Math.hypot(x, y);
      const cv = clamp01(r - d + 0.5);
      let pu = 0;
      let pv = 0;
      let sh = 0;
      let at = 0;
      let sp = 0;
      let lz = 0;
      if (cv > 0) {
        const dd = Math.min(d, r - 0.01);
        const k = d > 0 ? dd / d : 0;
        const nx = (x * k) / r;
        const ny = (y * k) / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const nv: V3 = [nx, ny, nz];
        pu = Math.atan2(dot(nv, F), dot(nv, E)) / (2 * Math.PI) + 0.5;
        pv = 0.5 - Math.asin(Math.max(-1, Math.min(1, dot(nv, P)))) / Math.PI;
        lz = nz;
        if (look.emissive) {
          sh = 1;
        } else {
          const nl = dot(nv, L);
          const diff = Math.pow(clamp01((nl + 0.08) / 1.08), 1.2);
          const limb = 1 - (look.limb ?? 0.2) * (1 - nz);
          let rs = 1;
          if (ring && Math.abs(LP) > 1e-4) {
            // the rings' shadow: follow the light from this surface point to the ring plane
            const S: V3 = [nx * r, ny * r, nz * r];
            const tt = -dot(S, P) / LP;
            if (tt > 0) {
              const rho = Math.hypot(S[0] + tt * L[0], S[1] + tt * L[1], S[2] + tt * L[2]) / r;
              if (rho >= ring.inner - 0.02 && rho <= ring.outer + 0.02) {
                ringAvg(rho, 1.6 / r);
                rs = 1 - 0.88 * Math.min(0.97, avg[0]);
              }
            }
          }
          sh = diff * limb * rs + 0.028;
          at = Math.pow(1 - nz, 2.4) * smooth(-0.3, 0.5, nl) * (look.atmoStrength ?? 0.55);
          sp = Math.pow(Math.max(0, dot(nv, Hv)), 60) * (look.spec ?? 0) * rs;
        }
      }
      let bR = 0;
      let bG = 0;
      let bB = 0;
      let bA = 0;
      let fR = 0;
      let fG = 0;
      let fB = 0;
      let fA = 0;
      if (!look.emissive && d > r - 1.5) {
        const e = Math.max(0, d - r) / haloW;
        if (e < 5) {
          const lb = smooth(-0.4, 0.7, (x / (d || 1)) * (L[0] / Lxy) + (y / (d || 1)) * (L[1] / Lxy));
          const ha = Math.exp(-e * 1.3) * (0.15 + 0.85 * lb) * (look.haloStrength ?? 0.8) * clamp01(d - r + 1.5);
          bR = atmo[0] * ha;
          bG = atmo[1] * ha;
          bB = atmo[2] * ha;
          bA = ha;
        }
      }
      if (ring && Math.abs(P[2]) > 1e-4) {
        const zr = -(x * P[0] + y * P[1]) / P[2]; // depth of the ring plane at this pixel
        const rho = rhoAt(x, y);
        const foot = Math.max(0.35 / r, Math.hypot(rhoAt(x + 1, y) - rho, rhoAt(x, y + 1) - rho)); // what one pixel spans
        if (rho + foot / 2 >= ring.inner && rho - foot / 2 <= ring.outer) {
          ringAvg(rho, foot);
          const al = Math.min(0.97, avg[0]);
          const inv = 1 / Math.max(1e-6, avg[0]);
          if (al > 0.002) {
            let br = litSide;
            const tq = -(x * L[0] + y * L[1] + zr * L[2]);
            if (tq > 0) {
              // the planet's shadow on the rings
              const dist = Math.sqrt(Math.max(0, x * x + y * y + zr * zr - tq * tq));
              br *= 0.08 + 0.92 * smooth(r * 0.985, r * 1.02, dist);
            }
            const cR = avg[1] * inv * br;
            const cG = avg[2] * inv * br;
            const cB = avg[3] * inv * br;
            const zs = d < r ? Math.sqrt(r * r - d * d) : -1e9;
            if (zr > zs) {
              fR = cR * al;
              fG = cG * al;
              fB = cB * al;
              fA = al;
            } else {
              bR = cR * al + bR * (1 - al);
              bG = cG * al + bG * (1 - al);
              bB = cB * al + bB * (1 - al);
              bA = al + bA * (1 - al);
            }
          }
        }
      }
      if (cv > 0 || bA > 0.002 || fA > 0.002) {
        idx[n] = py * W + px;
        cov[n] = cv;
        u0[n] = pu;
        vv[n] = pv;
        shade[n] = sh;
        atmoA[n] = at;
        spec[n] = sp;
        limbZ[n] = lz;
        back[n * 4] = bR;
        back[n * 4 + 1] = bG;
        back[n * 4 + 2] = bB;
        back[n * 4 + 3] = bA;
        front[n * 4] = fR;
        front[n * 4 + 1] = fG;
        front[n * 4 + 2] = fB;
        front[n * 4 + 3] = fA;
        n++;
      }
    }
  }
  return {W, H, n, idx: idx.slice(0, n), cov: cov.slice(0, n), u0: u0.slice(0, n), v: vv.slice(0, n), shade: shade.slice(0, n), atmoA: atmoA.slice(0, n), spec: spec.slice(0, n), limbZ: limbZ.slice(0, n), back: back.slice(0, n * 4), front: front.slice(0, n * 4)};
};

const draw = (ctx: CanvasRenderingContext2D, lut: Lut, look: Look, tex: Tex, clouds: Tex | null, spin: number, cloudSpin: number) => {
  if (!lut.img) lut.img = ctx.createImageData(lut.W, lut.H);
  const D = lut.img.data;
  const {n, idx, cov, u0, v, shade, atmoA, spec, limbZ, back, front} = lut;
  const atmo = hex(look.atmo ?? '#7FA6FF');
  const tw = tex.w;
  const th = tex.h;
  const td = tex.data;
  const em = !!look.emissive;
  for (let k = 0; k < n; k++) {
    const k4 = k * 4;
    let R = back[k4];
    let G = back[k4 + 1];
    let B = back[k4 + 2];
    let A = back[k4 + 3];
    const cv = cov[k];
    if (cv > 0) {
      let fu = (u0[k] + spin) * tw - 0.5;
      fu -= Math.floor(fu / tw) * tw;
      const x0 = fu | 0;
      const ax = fu - x0;
      const x1 = x0 + 1 >= tw ? 0 : x0 + 1;
      let fv = v[k] * th - 0.5;
      if (fv < 0) fv = 0;
      if (fv > th - 1.001) fv = th - 1.001;
      const y0 = fv | 0;
      const ay = fv - y0;
      const y1 = y0 + 1;
      const i00 = (y0 * tw + x0) * 4;
      const i10 = (y0 * tw + x1) * 4;
      const i01 = (y1 * tw + x0) * 4;
      const i11 = (y1 * tw + x1) * 4;
      const w00 = (1 - ax) * (1 - ay);
      const w10 = ax * (1 - ay);
      const w01 = (1 - ax) * ay;
      const w11 = ax * ay;
      let r = td[i00] * w00 + td[i10] * w10 + td[i01] * w01 + td[i11] * w11;
      let g = td[i00 + 1] * w00 + td[i10 + 1] * w10 + td[i01 + 1] * w01 + td[i11 + 1] * w11;
      let b = td[i00 + 2] * w00 + td[i10 + 2] * w10 + td[i01 + 2] * w01 + td[i11 + 2] * w11;
      let ocean = (td[i00 + 3] * w00 + td[i10 + 3] * w10 + td[i01 + 3] * w01 + td[i11 + 3] * w11) / 255;
      if (clouds) {
        const cw = clouds.w;
        let cu = (u0[k] + cloudSpin) * cw - 0.5;
        cu -= Math.floor(cu / cw) * cw;
        const cx0 = cu | 0;
        const cyy = Math.min(clouds.h - 1, Math.max(0, Math.round(v[k] * clouds.h - 0.5)));
        const ca = clouds.data[(cyy * cw + cx0) * 4 + 3] / 255;
        r += (246 - r) * ca;
        g += (249 - g) * ca;
        b += (255 - b) * ca;
        ocean *= 1 - ca;
      }
      let cr: number;
      let cg: number;
      let cb: number;
      if (em) {
        const z = limbZ[k];
        const I = 0.5 + 0.62 * Math.sqrt(z);
        cr = r * I;
        cg = g * I * (0.8 + 0.2 * z);
        cb = b * I * (0.55 + 0.45 * z);
      } else {
        const s = shade[k];
        const at = atmoA[k];
        const sp = spec[k] * ocean * 255;
        cr = r * s + atmo[0] * at + sp;
        cg = g * s + atmo[1] * at + sp;
        cb = b * s + atmo[2] * at + sp;
      }
      if (cr > 255) cr = 255;
      if (cg > 255) cg = 255;
      if (cb > 255) cb = 255;
      R = R * (1 - cv) + cr * cv;
      G = G * (1 - cv) + cg * cv;
      B = B * (1 - cv) + cb * cv;
      A = A * (1 - cv) + cv;
    }
    const fa = front[k4 + 3];
    if (fa > 0) {
      R = R * (1 - fa) + front[k4];
      G = G * (1 - fa) + front[k4 + 1];
      B = B * (1 - fa) + front[k4 + 2];
      A = A * (1 - fa) + fa;
    }
    const p = idx[k] * 4;
    if (A > 0.0005) {
      const ia = 1 / A;
      D[p] = R * ia;
      D[p + 1] = G * ia;
      D[p + 2] = B * ia;
      D[p + 3] = A * 255;
    } else {
      D[p + 3] = 0;
    }
  }
  ctx.putImageData(lut.img, 0, 0);
};

const lutCache = new Map<string, Lut>();

/**
 * A planet (or star) centred at (x, y) with radius r (design px).
 * spin / cloudSpin: turns of the surface / cloud layer (animate them with time; whole turns per loop = seamless).
 * light: direction TO the sun in screen space (x right, y down, z toward the viewer).
 * cacheKey: give one when the light never changes, so the lookup table is computed once for the whole video.
 */
export const Sphere: React.FC<{
  look: Look;
  r: number;
  x: number;
  y: number;
  spin?: number;
  cloudSpin?: number;
  light?: V3;
  scale?: number;
  opacity?: number;
  cacheKey?: string;
}> = ({look, r, x, y, spin = 0, cloudSpin = 0, light = LIGHT, scale = 1, opacity = 1, cacheKey}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const dpr = typeof window === 'undefined' ? 1 : Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  const lk = `${light[0].toFixed(3)},${light[1].toFixed(3)},${light[2].toFixed(3)}`;
  const lut = useMemo(() => {
    const key = cacheKey ? `${cacheKey}|${r}|${dpr}|${lk}` : '';
    const hit = key ? lutCache.get(key) : undefined;
    if (hit) return hit;
    const built = buildLut(look, r, dpr, light);
    if (key) lutCache.set(key, built);
    return built;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey, r, dpr, lk, look]);
  const tex = useMemo(() => SURFACES[look.surface](), [look.surface]);
  const clouds = useMemo(() => (look.clouds ? SURFACES[look.clouds]() : null), [look.clouds]);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (ctx) draw(ctx, lut, look, tex, clouds, spin, cloudSpin);
  }, [lut, look, tex, clouds, spin, cloudSpin]);
  const w = lut.W / dpr;
  return (
    <canvas
      ref={ref}
      width={lut.W}
      height={lut.H}
      style={{position: 'absolute', left: x - w / 2, top: y - w / 2, width: w, height: w, opacity: Math.min(0.999, opacity), transform: scale !== 1 ? `scale(${scale.toFixed(4)})` : undefined}}
    />
  );
};

// ---- the star's glow: a warm bloom, a wide soft haze and a slowly turning corona of fine streaks ----
let coronaUrl = '';
const corona = () => {
  if (coronaUrl || typeof document === 'undefined') return coronaUrl;
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = (x + 0.5 - S / 2) / 64;
      const dy = (y + 0.5 - S / 2) / 64;
      const rho = Math.hypot(dx, dy); // in star radii (the image spans 4 radii each way)
      const th = Math.atan2(dy, dx);
      const streak = 0.55 + 0.45 * (0.6 * noise2D('co1', Math.cos(th) * 3, Math.sin(th) * 3) + 0.4 * noise2D('co2', Math.cos(th) * 11, Math.sin(th) * 11));
      const I = rho < 1 ? 1 : Math.exp(-(rho - 1) / 0.28) * (0.55 + 0.45 * streak) + 0.3 * Math.exp(-(rho - 1) / 1.0) * streak;
      const fade = clamp01((4 - rho) / 0.6);
      const k = (y * S + x) * 4;
      img.data[k] = 255;
      img.data[k + 1] = 206;
      img.data[k + 2] = 140;
      img.data[k + 3] = Math.round(clamp01(I) * fade * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  coronaUrl = c.toDataURL('image/png');
  return coronaUrl;
};

export const SunGlow: React.FC<{x: number; y: number; r: number; a: number; sec: number}> = ({x, y, r, a, sec}) => {
  const url = corona();
  if (a <= 0.001) return null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: Math.min(0.999, a), willChange: 'opacity'}}>
      <div style={{position: 'absolute', left: x - r * 6, top: y - r * 6, width: r * 12, height: r * 12, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,190,120,0.22) 0%, rgba(255,150,80,0.08) 32%, rgba(255,150,80,0) 70%)'}} />
      {url ? <Img src={url} style={{position: 'absolute', left: x - r * 4, top: y - r * 4, width: r * 8, height: r * 8, mixBlendMode: 'screen', transform: `rotate(${(sec * 2.2).toFixed(3)}deg)`}} /> : null}
      <div style={{position: 'absolute', left: x - r * 2, top: y - r * 2, width: r * 4, height: r * 4, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,244,214,0.9) 0%, rgba(255,214,150,0.5) 26%, rgba(255,180,100,0.12) 52%, rgba(255,180,100,0) 72%)', mixBlendMode: 'screen'}} />
    </div>
  );
};
