import React from 'react';
import {random} from 'remotion';
import {C} from './theme';

/** Slow drifting snow (few flakes, deterministic). `sec` = seconds since it started. */
export const Snow: React.FC<{sec: number; opacity: number; count?: number}> = ({sec, opacity, count = 70}) => {
  if (opacity <= 0.001) return null;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(0.999, opacity), willChange: 'opacity'}}>
      <defs>
        <filter id="wr-snow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.3" />
        </filter>
      </defs>
      {Array.from({length: count}, (_, i) => {
        const sp = 28 + random(`sv${i}`) * 36;
        const y = ((random(`sy${i}`) * 1180 + sec * sp) % 1180) - 50;
        const x = random(`sx${i}`) * 2040 - 60 + Math.sin(sec * (0.4 + random(`sw${i}`) * 0.5) + i) * (14 + random(`sa${i}`) * 24) - sec * 14;
        const r = 1.3 + random(`sr${i}`) * 2.9;
        return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(2)} fill={C.cream} opacity={0.3 + random(`so${i}`) * 0.5} filter={r > 3.2 ? 'url(#wr-snow)' : undefined} />;
      })}
    </svg>
  );
};
