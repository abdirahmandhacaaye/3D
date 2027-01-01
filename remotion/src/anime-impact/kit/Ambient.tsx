import React, {useMemo} from 'react';
import {CloudColors} from './Sky';
import {rnd} from './theme';

/**
 * Sakura petals: few and slow. Each drifts down-left, sways, spins and tumbles (scaleX = cos) so it reads as a thin petal
 * turning in the air. Positions wrap inside a margin box, so any `t` is valid.
 */
export const Petals: React.FC<{t: number; n?: number; seed?: string; opacity?: number; speed?: number}> = ({t, n = 20, seed = 'pt', opacity = 1, speed = 1}) => {
  const P = useMemo(
    () =>
      Array.from({length: n}, (_, i) => ({
        x0: rnd(`${seed}x${i}`) * 2400 - 200,
        y0: rnd(`${seed}y${i}`) * 1480 - 200,
        vx: -(36 + 50 * rnd(`${seed}vx${i}`)),
        vy: 34 + 40 * rnd(`${seed}vy${i}`),
        sw: 18 + 34 * rnd(`${seed}sw${i}`),
        fq: 0.5 + 0.6 * rnd(`${seed}f${i}`),
        rot: rnd(`${seed}r${i}`) * 360,
        vr: (rnd(`${seed}vr${i}`) - 0.5) * 120,
        flip: 0.6 + 0.9 * rnd(`${seed}fl${i}`),
        s: 1.1 + 1.2 * rnd(`${seed}s${i}`),
        ph: rnd(`${seed}p${i}`) * 6.28,
      })),
    [n, seed],
  );
  if (opacity <= 0.001) return null;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: Math.min(0.999, opacity)}}>
      <defs>
        <linearGradient id="petal-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE3EA" />
          <stop offset="1" stopColor="#F59AB4" />
        </linearGradient>
      </defs>
      {P.map((p, i) => {
        const tt = t * speed;
        const x = ((((p.x0 + p.vx * tt + p.sw * Math.sin(p.fq * tt * 6.28 + p.ph) + 200) % 2400) + 2400) % 2400) - 200;
        const y = ((((p.y0 + p.vy * tt + 200) % 1480) + 1480) % 1480) - 200;
        const fx = Math.cos(p.flip * tt * 6.28 + p.ph);
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(p.rot + p.vr * tt).toFixed(1)}) scale(${(p.s * (0.25 + 0.75 * Math.abs(fx))).toFixed(3)} ${p.s.toFixed(3)})`}>
            <path d="M-4 -13L0 -8L4 -13C10 -10 12 3 0 14C-12 3 -10 -10 -4 -13Z" fill="url(#petal-g)" />
          </g>
        );
      })}
    </svg>
  );
};

/**
 * A wall of cloud that sweeps across the frame (a transition). Built like a real cumulus mass: scalloped leading and
 * trailing edges, and inside, rows of cel-shaded billows (each a shade puff with its lit side pushed up-left), lower rows
 * overlapping upper ones, so even the moment it covers the whole frame has form and depth, never a flat colour.
 * `x` = left edge of the wall in px; the wall is `w` wide (make it > 1920 + 700 to fully cover).
 */
export const CloudWall: React.FC<{x: number; w: number; col: CloudColors; seed?: string}> = ({x, w, col, seed = 'wall'}) => {
  const {edge, inner} = useMemo(() => {
    const e: {x: number; y: number; r: number}[] = [];
    [0, 1].forEach((side) => {
      for (let k = 0; k < 11; k++) {
        e.push({x: side ? w - 360 + rnd(`${seed}${side}x${k}`) * 120 : 360 - rnd(`${seed}${side}x${k}`) * 120, y: -160 + k * 150 + rnd(`${seed}${side}y${k}`) * 60, r: 170 + 140 * rnd(`${seed}${side}r${k}`)});
      }
    });
    const n: {x: number; y: number; r: number}[] = [];
    for (let r = 0; r < 5; r++) {
      const cols = Math.ceil((w - 420) / 340);
      for (let c = 0; c < cols; c++) {
        if (rnd(`${seed}skip${r}-${c}`) < 0.16) continue; // gaps become deeper valleys
        n.push({
          x: 320 + c * 340 + (r % 2) * 170 + (rnd(`${seed}ix${r}-${c}`) - 0.5) * 260,
          y: -170 + r * 300 + (rnd(`${seed}iy${r}-${c}`) - 0.5) * 220,
          r: 200 + 210 * Math.pow(rnd(`${seed}ir${r}-${c}`), 0.8),
        });
      }
    }
    n.sort((a, b) => a.y + a.r * 0.3 - (b.y + b.r * 0.3)); // lower billows overlap the ones above
    return {edge: e, inner: n};
  }, [w, seed]);
  const vis = (px: number, r: number) => x + px + r > -40 && x + px - r < 1960;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs>
        <clipPath id={`${seed}-sil`}>
          <rect x={x + 330} y={-400} width={w - 660} height={1900} />
          {edge.map((p, i) => (
            <circle key={i} cx={x + p.x} cy={p.y} r={p.r} />
          ))}
        </clipPath>
        <linearGradient id={`${seed}-under`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.55" stopColor={col.deep} stopOpacity="0" />
          <stop offset="1" stopColor={col.deep} stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${seed}-sil)`}>
        <rect x={Math.max(-40, x - 400)} y={-400} width={Math.min(w + 800, 2000)} height={1900} fill={col.shade} />
        {inner.map((p, i) =>
          vis(p.x, p.r) ? (
            <g key={i}>
              <circle cx={x + p.x} cy={p.y} r={p.r} fill={col.shade} />
              <circle cx={x + p.x - p.r * 0.15} cy={p.y - p.r * 0.21} r={p.r * 0.78} fill={col.lit} />
            </g>
          ) : null,
        )}
        {edge.map((p, i) =>
          vis(p.x, p.r) ? (
            <g key={'e' + i}>
              <circle cx={x + p.x} cy={p.y} r={p.r} fill={col.shade} />
              <circle cx={x + p.x - p.r * 0.12} cy={p.y - p.r * 0.16} r={p.r * 0.86} fill={col.lit} />
            </g>
          ) : null,
        )}
        <rect x={-40} y={0} width={2000} height={1080} fill={`url(#${seed}-under)`} />
      </g>
    </svg>
  );
};
