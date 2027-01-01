import React from 'react';
import {C, shade} from './theme';
import {iso, S, V2, V3} from './iso';

/** Body gradients for the creatures and tree crowns (light from the upper left). Put inside <IsoDefs>' svg once. */
export const BLOB_COLORS = {teal: C.teal, coral: C.coral, yellow: C.yellow, lilac: C.lilac, green: C.green, leaf: '#3FB37A'};
export const BlobDefs: React.FC = () => (
  <defs>
    {Object.entries(BLOB_COLORS).map(([k, c]) => (
      <radialGradient key={k} id={`iw-b-${k}`} cx="0.36" cy="0.3" r="0.78">
        <stop offset="0" stopColor={shade(c, 1.22)} />
        <stop offset="0.5" stopColor={c} />
        <stop offset="1" stopColor={shade(c, 0.78)} />
      </radialGradient>
    ))}
  </defs>
);
export type BlobColor = keyof typeof BLOB_COLORS;

export type BlobbyProps = {
  at: V3;
  color: BlobColor;
  r?: number; // body radius in world units
  look?: V2; // pupils, -1..1
  blink?: number; // 0 open .. 1 shut
  walk?: number; // walk phase in radians (undefined = standing)
  sleep?: boolean;
  mouth?: 'smile' | 'o' | 'flat';
  arm?: number; // -1 none, else arm angle in radians (stirring, waving, typing)
  shadow?: boolean;
};
/** An original little round creature: big white eyes, tiny feet, soft gradient body. Feet stand on `at`. */
export const Blobby: React.FC<BlobbyProps> = ({at, color, r = 0.3, look = [0, 0], blink = 0, walk, sleep = false, mouth = 'smile', arm = -1, shadow = true}) => {
  const [x, y] = iso(...at);
  const R = r * S;
  const c = BLOB_COLORS[color];
  const step = walk === undefined ? 0 : Math.sin(walk);
  const bob = walk === undefined ? 0 : Math.abs(Math.cos(walk)) * R * 0.08;
  const eyeY = -R * 1.12 - bob;
  const sh = blink > 0.5 || sleep;
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})${sleep ? ' rotate(-82)' : ''}`}>
      {shadow && !sleep ? <ellipse cx={R * 0.08} cy={0} rx={R * 0.95} ry={R * 0.34} fill={C.navy} opacity={0.16} /> : null}
      {[-1, 1].map((sd) => (
        <ellipse key={sd} cx={sd * R * 0.38} cy={-R * 0.08 - Math.max(0, sd * step) * R * 0.16} rx={R * 0.21} ry={R * 0.13} fill={shade(c, 0.62)} />
      ))}
      {arm >= 0 ? (
        <path d={`M${R * 0.82} ${-R * 0.95 - bob} l${Math.cos(arm) * R * 0.55} ${-Math.sin(arm) * R * 0.55}`} stroke={shade(c, 0.62)} strokeWidth={R * 0.16} strokeLinecap="round" />
      ) : null}
      <ellipse cx={0} cy={-R * 1.02 - bob} rx={R} ry={R * 0.96} fill={`url(#iw-b-${color})`} />
      <ellipse cx={-R * 0.62} cy={-R * 0.78 - bob} rx={R * 0.15} ry={R * 0.09} fill="#FF8FA3" opacity={0.45} />
      <ellipse cx={R * 0.62} cy={-R * 0.78 - bob} rx={R * 0.15} ry={R * 0.09} fill="#FF8FA3" opacity={0.45} />
      {[-1, 1].map((sd) => {
        const ex = sd * R * 0.33 + look[0] * R * 0.07;
        return sh ? (
          <path key={sd} d={`M${ex - R * 0.2} ${eyeY} q${R * 0.2} ${R * 0.16} ${R * 0.4} 0`} stroke={C.navy} strokeWidth={R * 0.08} fill="none" strokeLinecap="round" />
        ) : (
          <g key={sd}>
            <ellipse cx={ex} cy={eyeY} rx={R * 0.27} ry={R * 0.31 * (1 - blink * 0.9)} fill="#FFFFFF" />
            <circle cx={ex + look[0] * R * 0.1} cy={eyeY + look[1] * R * 0.1} r={R * 0.14 * (1 - blink * 0.6)} fill={C.navy} />
            <circle cx={ex + look[0] * R * 0.1 - R * 0.05} cy={eyeY + look[1] * R * 0.1 - R * 0.06} r={R * 0.05} fill="#FFFFFF" />
          </g>
        );
      })}
      {mouth === 'o' ? (
        <ellipse cx={look[0] * R * 0.06} cy={-R * 0.7 - bob} rx={R * 0.09} ry={R * 0.11} fill={C.navy} />
      ) : (
        <path d={`M${-R * 0.13 + look[0] * R * 0.06} ${-R * 0.74 - bob} q${R * 0.13} ${mouth === 'smile' ? R * 0.12 : 0} ${R * 0.26} 0`} stroke={C.navy} strokeWidth={R * 0.07} fill="none" strokeLinecap="round" />
      )}
    </g>
  );
};
