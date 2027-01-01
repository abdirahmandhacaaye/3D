import React from 'react';
import {cloudTile} from './textures';

// The opening planet: a huge sphere whose limb arcs across the bottom of the frame, a bright atmosphere line,
// slowly turning cloud swirls and a sunrise flare on the limb.
export const PLANET_R = 2300;
export const LIMB_Y = 800;
const TILE_W = 2600;

export const PlanetHorizon: React.FC<{cx: number; frame: number; loopFrames: number}> = ({cx, frame, loopFrames}) => {
  const R = PLANET_R;
  const cy = LIMB_Y + R;
  const fx = cx - 430;
  const fy = cy - Math.sqrt(R * R - 430 * 430);
  const clouds = cloudTile();
  const off = -(((frame / loopFrames) * TILE_W) % TILE_W); // one full turn per loop = seamless
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <defs>
        <radialGradient id="ph-body" gradientUnits="userSpaceOnUse" cx={fx} cy={fy + 30} r={1600}>
          <stop offset="0" stopColor="#4A78FF" />
          <stop offset="0.1" stopColor="#2349C2" />
          <stop offset="0.36" stopColor="#0C2172" />
          <stop offset="1" stopColor="#030A2A" />
        </radialGradient>
        <clipPath id="ph-clip">
          <circle cx={cx} cy={cy} r={R} />
        </clipPath>
        <filter id="ph-glow" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation={26} />
        </filter>
        <filter id="ph-soft" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation={7} />
        </filter>
        <linearGradient id="ph-rim" gradientUnits="userSpaceOnUse" x1={cx - 1100} y1={0} x2={cx + 1100} y2={0}>
          <stop offset="0" stopColor="#9DB4FF" stopOpacity={0.35} />
          <stop offset="0.305" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="0.62" stopColor="#9DB4FF" stopOpacity={0.6} />
          <stop offset="1" stopColor="#5B8CFF" stopOpacity={0.3} />
        </linearGradient>
        <linearGradient id="ph-shade" gradientUnits="userSpaceOnUse" x1={0} y1={LIMB_Y} x2={0} y2={LIMB_Y + 320}>
          <stop offset="0" stopColor="#01040F" stopOpacity={0} />
          <stop offset="1" stopColor="#01040F" stopOpacity={0.75} />
        </linearGradient>
        <radialGradient id="ph-flare">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="0.12" stopColor="#E8EEFF" stopOpacity={0.8} />
          <stop offset="0.45" stopColor="#9DB4FF" stopOpacity={0.18} />
          <stop offset="1" stopColor="#9DB4FF" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="ph-streak" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9DB4FF" stopOpacity={0} />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.95} />
          <stop offset="1" stopColor="#9DB4FF" stopOpacity={0} />
        </linearGradient>
      </defs>
      <circle cx={cx} cy={cy} r={R + 14} fill="none" stroke="#4F7DFF" strokeWidth={70} opacity={0.42} filter="url(#ph-glow)" />
      <circle cx={cx} cy={cy} r={R} fill="url(#ph-body)" />
      <g clipPath="url(#ph-clip)">
        {clouds
          ? [0, 1].map((k) => <image key={k} href={clouds} x={off + k * TILE_W} y={LIMB_Y - 24} width={TILE_W} height={310} preserveAspectRatio="none" opacity={0.3} />)
          : null}
        <rect x={0} y={LIMB_Y - 30} width={1920} height={420} fill="url(#ph-shade)" />
      </g>
      <circle cx={cx} cy={cy} r={R + 5} fill="none" stroke="url(#ph-rim)" strokeWidth={12} opacity={0.4} filter="url(#ph-soft)" />
      <circle cx={cx} cy={cy} r={R - 1} fill="none" stroke="url(#ph-rim)" strokeWidth={3} />
      <circle cx={fx} cy={fy} r={110} fill="url(#ph-flare)" opacity={0.9} />
      <ellipse cx={fx} cy={fy} rx={560} ry={2.2} fill="url(#ph-streak)" opacity={0.75} />
    </svg>
  );
};
