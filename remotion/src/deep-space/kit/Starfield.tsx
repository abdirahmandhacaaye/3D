import React, {useMemo} from 'react';
import {random} from 'remotion';
import {Vec, FOCAL} from './camera';
import {clamp01} from './theme';

// A 3D star volume that wraps around the camera. Width wraps every STAR_W world units, depth every `depth`.
// Motion blur: every star is drawn as a streak from where it was half a frame ago to where it is now.
export const STAR_W = 8000;
const STAR_H = 5200;
const ZNEAR = 70;
const MAX_STREAK = 230;
const mod = (a: number, n: number) => ((a % n) + n) % n;

export const Starfield: React.FC<{cam: Vec; camPrev: Vec; depth: number; vpX: number; vpY?: number; frame: number; loopFrames: number; count?: number}> = ({
  cam,
  camPrev,
  depth,
  vpX,
  vpY = 540,
  frame,
  loopFrames,
  count = 2600,
}) => {
  const stars = useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        x: random(`sx${i}`) * STAR_W,
        y: (random(`sy${i}`) - 0.5) * STAR_H,
        z: random(`sz${i}`),
        size: 0.5 + Math.pow(random(`ss${i}`), 2.8) * 2.4,
        bright: 0.38 + 0.62 * random(`sb${i}`),
        phase: random(`sp${i}`) * Math.PI * 2,
        cyc: 2 + Math.floor(random(`sc${i}`) * 5),
        warm: random(`sw${i}`) > 0.92,
      })),
    [count],
  );
  const glows: React.ReactNode[] = [];
  const dots: React.ReactNode[] = [];
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    const zr = mod(s.z * depth - cam.z, depth) + ZNEAR;
    const xr = mod(s.x - cam.x + STAR_W / 2, STAR_W) - STAR_W / 2;
    const sx = vpX + (FOCAL * xr) / zr;
    const sy = vpY + (FOCAL * s.y) / zr;
    if (sx < -260 || sx > 2180 || sy < -260 || sy > 1340) continue;
    const far = clamp01((depth + ZNEAR - zr) / (depth * 0.35));
    const near = clamp01((zr - ZNEAR) / 260);
    const twinkle = 0.84 + 0.16 * Math.sin((2 * Math.PI * s.cyc * frame) / loopFrames + s.phase);
    const a = s.bright * far * near * twinkle;
    if (a < 0.03) continue;
    const r = Math.min(3.4, Math.max(0.5, ((s.size * 820) / zr) * 0.58 + 0.36));
    const zp = mod(s.z * depth - camPrev.z, depth) + ZNEAR;
    const xp = mod(s.x - camPrev.x + STAR_W / 2, STAR_W) - STAR_W / 2;
    let dx = 0;
    let dy = 0;
    if (Math.abs(zp - zr) < depth / 2 && Math.abs(xp - xr) < STAR_W / 2) {
      dx = sx - (vpX + (FOCAL * xp) / zp);
      dy = sy - (vpY + (FOCAL * s.y) / zp);
    }
    let L = Math.hypot(dx, dy);
    if (L > MAX_STREAK) {
      dx *= MAX_STREAK / L;
      dy *= MAX_STREAK / L;
      L = MAX_STREAK;
    }
    const col = s.warm ? '#FFE4C2' : '#DCE6FF';
    if (L < 1.4) {
      dots.push(<circle key={i} cx={sx} cy={sy} r={r} fill={col} opacity={Math.min(0.999, a)} />);
      if (s.size > 2.0 && a > 0.45) glows.push(<circle key={`g${i}`} cx={sx} cy={sy} r={r * 7} fill="url(#ds-starglow)" opacity={a * 0.5} />);
    } else {
      const thin = 1 / Math.sqrt(1 + L / 18);
      dots.push(<line key={i} x1={sx - dx} y1={sy - dy} x2={sx} y2={sy} stroke={col} strokeWidth={r * 2.1} strokeLinecap="round" opacity={Math.min(0.999, a * (0.7 + thin))} />);
    }
  }
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="ds-starglow">
          <stop offset="0" stopColor="#DCE6FF" stopOpacity={0.85} />
          <stop offset="0.22" stopColor="#9DB4FF" stopOpacity={0.3} />
          <stop offset="1" stopColor="#9DB4FF" stopOpacity={0} />
        </radialGradient>
      </defs>
      {glows}
      {dots}
    </svg>
  );
};
