import React, {useMemo} from 'react';
import {C, mix, rnd} from './theme';

// The anime sky: a deep blue gradient, painted cumulus in three parallax layers drifting one full tile per loop, a few
// high wisps, and a sun with a soft flare. Everything mixes to a sunset palette with `dusk` (0..1).

type Puff = {x: number; y: number; r: number};

/** One cumulus as a heap of puffs: a flat base at y = 0 and two to four towers on top. Deterministic from `seed`. */
export const makeCloud = (seed: string, w: number, h: number): Puff[] => {
  const puffs: Puff[] = [];
  const n = Math.max(5, Math.round(w / 64));
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const edge = Math.sin(Math.PI * (0.08 + 0.84 * u));
    const r = (0.16 + 0.3 * edge) * h * (0.82 + 0.36 * rnd(`${seed}r${i}`));
    puffs.push({x: (u - 0.5) * w, y: -r * 0.5, r});
  }
  const k = 2 + Math.floor(rnd(seed + 'k') * 3);
  for (let j = 0; j < k; j++) {
    const u = 0.22 + 0.56 * rnd(`${seed}tx${j}`);
    const r = (0.28 + 0.2 * rnd(`${seed}tr${j}`)) * h;
    puffs.push({x: (u - 0.5) * w * 0.85, y: -h * (0.42 + 0.26 * rnd(`${seed}ty${j}`)), r});
    // two small puffs that crown each tower, so the silhouette billows instead of reading as circles
    for (let q = 0; q < 2; q++) {
      const a = -Math.PI / 2 + (q ? 0.75 : -0.85) + 0.3 * rnd(`${seed}ca${j}${q}`);
      puffs.push({x: (u - 0.5) * w * 0.85 + Math.cos(a) * r * 0.78, y: -h * (0.42 + 0.26 * rnd(`${seed}ty${j}`)) + Math.sin(a) * r * 0.78, r: r * (0.42 + 0.14 * rnd(`${seed}cr${j}${q}`))});
    }
  }
  return puffs;
};

export type CloudColors = {lit: string; shade: string; deep: string};
export const cloudColors = (dusk: number, haze = 0): CloudColors => {
  const sky = mix(C.skyLow, C.duskLow, dusk);
  return {
    lit: mix(mix(C.cloud, C.duskCloud, dusk), sky, haze),
    shade: mix(mix(C.cloudShade, C.duskShade, dusk), sky, haze * 0.8),
    deep: mix(mix(C.cloudDeep, C.duskDeep, dusk), sky, haze * 0.6),
  };
};

/**
 * A painted cumulus, cel-shaded: the whole silhouette in the shade colour, the lit side (the same puffs pushed up-left
 * and shrunk) in the lit colour, a darker flat underside, all clipped to the silhouette and cut flat at the base.
 */
export const Cumulus: React.FC<{id: string; puffs: Puff[]; h: number; col: CloudColors; x: number; y: number; s?: number}> = ({id, puffs, h, col, x, y, s = 1}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>
    <defs>
      <clipPath id={`${id}-sil`}>
        {puffs.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.r} />
        ))}
      </clipPath>
      <clipPath id={`${id}-cut`}>
        <rect x={-5000} y={-5000} width={10000} height={5000 + h * 0.06} />
      </clipPath>
      <linearGradient id={`${id}-under`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={col.deep} stopOpacity="0" />
        <stop offset="1" stopColor={col.deep} stopOpacity="0.95" />
      </linearGradient>
    </defs>
    <g clipPath={`url(#${id}-cut)`}>
      <g clipPath={`url(#${id}-sil)`}>
        <rect x={-5000} y={-5000} width={10000} height={10000} fill={col.shade} />
        {puffs.map((p, i) => (
          <circle key={i} cx={p.x - p.r * 0.13} cy={p.y - p.r * 0.17} r={p.r * 0.86} fill={col.lit} />
        ))}
        <rect x={-5000} y={-h * 0.2} width={10000} height={h * 0.3} fill={`url(#${id}-under)`} />
      </g>
    </g>
  </g>
);

type CloudSpec = {seed: string; x: number; base: number; w: number; h: number};
const layer = (seed: string, tile: number, n: number, base: [number, number], w: [number, number], hk: number): CloudSpec[] =>
  Array.from({length: n}, (_, i) => {
    const ww = w[0] + (w[1] - w[0]) * rnd(`${seed}w${i}`);
    return {seed: `${seed}${i}`, x: (i + 0.15 + 0.7 * rnd(`${seed}x${i}`)) * (tile / n), base: base[0] + (base[1] - base[0]) * rnd(`${seed}b${i}`), w: ww, h: ww * hk * (0.85 + 0.3 * rnd(`${seed}h${i}`))};
  });

// three parallax layers; each drifts exactly one tile over the loop (seamless)
const LAYERS = [
  {key: 'far', tile: 2200, specs: layer('far', 2200, 6, [700, 760], [240, 380], 0.5), haze: 0.5, par: 0.25},
  {key: 'mid', tile: 2800, specs: layer('mid', 2800, 5, [830, 900], [420, 640], 0.55), haze: 0.18, par: 0.5},
  {key: 'near', tile: 3600, specs: layer('near', 3600, 4, [1080, 1150], [760, 1080], 0.5), haze: 0, par: 1},
];

export type SkyProps = {
  frame: number; // global frame (drives the drift, so the loop is seamless)
  total: number; // loop length in frames
  dusk?: number; // 0 day .. 1 sunset
  camX?: number; // extra camera pan in px (parallax applied per layer)
  camY?: number; // camera tilt in px (positive = look down: things move up)
  sun?: [number, number];
  flare?: number; // 0..1
  clouds?: number; // 0..1 cloud opacity (1 = all)
};

export const Sky: React.FC<SkyProps> = ({frame, total, dusk = 0, camX = 0, camY = 0, sun = [430, 210], flare = 1, clouds = 1}) => {
  const shapes = useMemo(() => LAYERS.map((L) => L.specs.map((c) => makeCloud(c.seed, c.w, c.h))), []);
  const top = mix(C.skyTop, C.duskTop, dusk), mid = mix(C.sky, C.dusk, dusk), low = mix(C.skyLow, C.duskLow, dusk);
  const sunCol = mix('#FFFFFF', '#FFF0D0', dusk);
  const sx = sun[0] - camX * 0.08, sy = sun[1] - camY * 0.15;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="sky-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.52" stopColor={mid} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
        <radialGradient id="sky-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={sunCol} stopOpacity="1" />
          <stop offset="0.18" stopColor={sunCol} stopOpacity="0.85" />
          <stop offset="0.5" stopColor={sunCol} stopOpacity="0.22" />
          <stop offset="1" stopColor={sunCol} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sky-warm" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={mix('#FFF6D8', '#FFD08A', dusk)} stopOpacity="0.55" />
          <stop offset="1" stopColor={mix('#FFF6D8', '#FFD08A', dusk)} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sky-streak" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id="sky-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <rect width={1920} height={1080} fill="url(#sky-g)" />
      {/* sun: warm wash, glow, rays, core (fixed radii; only opacity changes) */}
      <circle cx={sx} cy={sy} r={620} fill="url(#sky-warm)" />
      <g opacity={0.5 * flare}>
        {Array.from({length: 9}, (_, i) => {
          const a = (i / 9) * Math.PI * 2 + (frame / total) * ((Math.PI * 2) / 9) * 3; // whole ray spacings per loop: seamless
          const L = 900, wd = 0.035;
          return <path key={i} d={`M${sx} ${sy}L${sx + Math.cos(a - wd) * L} ${sy + Math.sin(a - wd) * L}L${sx + Math.cos(a + wd) * L} ${sy + Math.sin(a + wd) * L}Z`} fill="#FFFFFF" opacity={0.16} />;
        })}
      </g>
      <circle cx={sx} cy={sy} r={250} fill="url(#sky-sun)" />
      <circle cx={sx} cy={sy} r={34} fill={sunCol} />
      {/* high wisps */}
      {[
        [300, 120, 420, 0.32],
        [1200, 70, 560, 0.25],
        [1850, 160, 380, 0.28],
      ].map(([x, y, w, o], i) => {
        const xx = ((((x - (frame / total) * 2400 - camX * 0.1) % 2400) + 2400) % 2400) - 240; // one wrap per loop: seamless
        return <ellipse key={i} cx={xx} cy={y - camY * 0.12} rx={w / 2} ry={9} fill="#FFFFFF" opacity={o * (1 - dusk * 0.5)} filter="url(#sky-soft)" />;
      })}
      {LAYERS.map((L, li) => {
        const drift = (frame / total) * L.tile; // one full tile per loop
        const col = cloudColors(dusk, L.haze);
        return (
          <g key={L.key} opacity={Math.min(0.999, clouds)}>
            {L.specs.map((c, i) =>
              [0, 1].map((rep) => {
                const x = ((((c.x - drift - camX * L.par) % L.tile) + L.tile) % L.tile) - 400 + rep * L.tile;
                if (x < -c.w || x > 1920 + c.w) return null;
                return <Cumulus key={`${i}-${rep}`} id={`cl-${L.key}-${i}-${rep}`} puffs={shapes[li][i]} h={c.h} col={col} x={x} y={c.base - camY * L.par} />;
              }),
            )}
          </g>
        );
      })}
      {/* lens flare: a horizontal streak and three ghosts on the line through the frame centre */}
      <g opacity={flare}>
        <ellipse cx={sx} cy={sy} rx={560} ry={5} fill="url(#sky-streak)" opacity={0.75} />
        {[
          [0.55, 46, '#BFF3FF', 0.22],
          [1.05, 80, '#FFF3B0', 0.16],
          [1.42, 26, '#FFC3E6', 0.26],
        ].map(([k, r, c, o], i) => (
          <circle key={i} cx={sx + (960 - sx) * (k as number) * 1.6} cy={sy + (540 - sy) * (k as number) * 1.6} r={r as number} fill={c as string} opacity={o as number} filter="url(#sky-soft)" />
        ))}
      </g>
    </svg>
  );
};
