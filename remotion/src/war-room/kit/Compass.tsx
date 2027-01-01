import React from 'react';
import {C, SERIF} from './theme';

/** Half of a compass point: the lit half is solid gold, the shaded half is dark with a gold edge (an engraving look). */
const Point: React.FC<{len: number; wid: number; rot: number}> = ({len, wid, rot}) => (
  <g transform={`rotate(${rot})`}>
    <polygon points={`0,${-len} ${-wid},0 0,0`} fill={C.gold} fillOpacity={0.85} />
    <polygon points={`0,${-len} ${wid},0 0,0`} fill={C.ink} fillOpacity={0.55} stroke={C.gold} strokeWidth={1} strokeLinejoin="round" />
  </g>
);

/**
 * An engraved compass rose for the map beats, fixed in a corner of the frame: two thin rings with 32 ticks, four long
 * cardinal points, four short diagonal ones, and N above. Keep it small and quiet: it dresses the map, it never leads.
 */
export const Compass: React.FC<{x: number; y: number; size?: number; opacity: number}> = ({x, y, size = 150, opacity}) => {
  if (opacity <= 0.001) return null;
  const R = size / 2;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(0.999, opacity), willChange: 'opacity'}}>
      <g transform={`translate(${x} ${y})`}>
        <circle r={R * 0.74} fill="none" stroke={C.gold} strokeOpacity={0.55} strokeWidth={1.2} />
        <circle r={R * 0.66} fill="none" stroke={C.gold} strokeOpacity={0.35} strokeWidth={1} />
        {Array.from({length: 32}, (_, i) => {
          const a = (i / 32) * Math.PI * 2;
          const r0 = R * (i % 4 === 0 ? 0.6 : 0.66);
          return <line key={i} x1={Math.sin(a) * r0} y1={-Math.cos(a) * r0} x2={Math.sin(a) * R * 0.74} y2={-Math.cos(a) * R * 0.74} stroke={C.gold} strokeOpacity={0.45} strokeWidth={1} />;
        })}
        {[45, 135, 225, 315].map((r) => (
          <Point key={`d${r}`} len={R * 0.5} wid={R * 0.09} rot={r} />
        ))}
        {[0, 90, 180, 270].map((r) => (
          <Point key={`c${r}`} len={R * 0.92} wid={R * 0.13} rot={r} />
        ))}
        <circle r={R * 0.06} fill={C.gold} />
        <text y={-R * 1.04} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={34} fill={C.gold} textRendering="geometricPrecision">
          N
        </text>
      </g>
    </svg>
  );
};
