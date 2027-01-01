import React, {useMemo} from 'react';
import {C, rnd} from './theme';

/**
 * Radial concentration lines (manga "focus lines"): thin wedges from far outside the frame that stop short of a clear
 * centre. Angles are fixed per seed; every `boil` frames the inner ends re-jitter, so they shimmer like hand-drawn lines
 * without strobing.
 */
export const SpeedLines: React.FC<{
  cx: number; cy: number; inner: number; frame: number; seed?: string; color?: string; opacity?: number; count?: number; width?: number; boil?: number; spread?: number;
}> = ({cx, cy, inner, frame, seed = 'sl', color = C.ink, opacity = 1, count = 96, width = 1, boil = 3, spread = 0.45}) => {
  const base = useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        a: ((i + rnd(`${seed}a${i}`) * 0.8) / count) * Math.PI * 2,
        w: (3 + 15 * Math.pow(rnd(`${seed}w${i}`), 2)) * width,
      })),
    [count, seed, width],
  );
  if (opacity <= 0.001) return null;
  const step = Math.floor(frame / boil);
  const R = 1700;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: Math.min(0.999, opacity)}}>
      {base.map((l, i) => {
        const r0 = inner * (1 + spread * rnd(`${seed}r${i}-${step}`));
        const dw = l.w / R;
        const tip: [number, number] = [cx + Math.cos(l.a) * r0, cy + Math.sin(l.a) * r0];
        return (
          <path
            key={i}
            d={`M${tip[0].toFixed(1)} ${tip[1].toFixed(1)}L${(cx + Math.cos(l.a - dw) * R).toFixed(1)} ${(cy + Math.sin(l.a - dw) * R).toFixed(1)}L${(cx + Math.cos(l.a + dw) * R).toFixed(1)} ${(cy + Math.sin(l.a + dw) * R).toFixed(1)}Z`}
            fill={color}
          />
        );
      })}
    </svg>
  );
};

/** Horizontal speed streaks streaming right-to-left (the background of a sprint). Wraps, so it can run forever. */
export const Streaks: React.FC<{frame: number; speed: number; seed?: string; color?: string; opacity?: number; count?: number; y0?: number; y1?: number}> = ({
  frame, speed, seed = 'st', color = '#FFFFFF', opacity = 1, count = 46, y0 = 0, y1 = 1080,
}) => {
  const lines = useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        y: y0 + (y1 - y0) * rnd(`${seed}y${i}`),
        len: 220 + 620 * rnd(`${seed}l${i}`),
        th: 2 + 7 * Math.pow(rnd(`${seed}t${i}`), 2),
        x0: rnd(`${seed}x${i}`) * 3000,
        k: 0.7 + 0.6 * rnd(`${seed}k${i}`),
      })),
    [count, seed, y0, y1],
  );
  if (opacity <= 0.001) return null;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: Math.min(0.999, opacity)}}>
      {lines.map((l, i) => {
        const W = 1920 + l.len + 200;
        const x = ((((l.x0 - frame * speed * l.k) % W) + W) % W) - l.len - 100;
        return <rect key={i} x={x.toFixed(1)} y={(l.y - l.th / 2).toFixed(1)} width={l.len} height={l.th} rx={l.th / 2} fill={color} />;
      })}
    </svg>
  );
};

/** Radial zoom blur: render `children(scale)` as ghost copies scaled out from a centre while a push-in is fast. */
export const ZoomGhosts: React.FC<{v: number; cx: number; cy: number; children: (k: number) => React.ReactNode}> = ({v, cx, cy, children}) => {
  if (v < 0.004) return null;
  return (
    <>
      {[1, 2, 3].map((m) => {
        const k = 1 + v * m * 1.4;
        return (
          <div key={m} style={{position: 'absolute', inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: `scale(${k.toFixed(4)})`, opacity: [0.32, 0.18, 0.09][m - 1]}}>
            {children(k)}
          </div>
        );
      })}
    </>
  );
};
