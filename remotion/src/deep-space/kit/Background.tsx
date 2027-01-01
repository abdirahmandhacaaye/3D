import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {C} from './theme';
import {nebulaTile} from './textures';

const TILE_W = 2400; // nebula tile shown at 2400 x 1350

/** Deep space gradient + nebula. `panX` = nebula parallax offset in px (wraps every 2400 px). A few bright stars with a
 * soft halo; only every other one gets short cross spikes (more of them, or longer ones, look like clip-art sparkles). */
const BRIGHT: [number, number, number][] = [[310, 180, 1.0], [1180, 96, 0.7], [1650, 420, 0.85], [2140, 250, 0.6], [760, 860, 0.75], [1960, 930, 0.9], [420, 610, 0.55], [1420, 700, 0.5]];

export const SpaceBackground: React.FC<{panX: number; frame?: number; loopFrames?: number}> = ({panX, frame = 0, loopFrames = 2000}) => {
  const url = nebulaTile();
  const off = -(((panX % TILE_W) + TILE_W) % TILE_W);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.spaceTop} 0%, ${C.spaceMid} 58%, ${C.spaceLow} 100%)`}}>
      {url ? (
        <AbsoluteFill style={{opacity: 0.45}}>
          {[0, 1].map((k) => (
            <Img key={k} src={url} style={{position: 'absolute', left: 0, top: -135, width: TILE_W, height: 1350, transform: `translateX(${off + k * TILE_W}px)`}} />
          ))}
        </AbsoluteFill>
      ) : null}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="bs-halo">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.85} />
            <stop offset="0.16" stopColor="#CFE0FF" stopOpacity={0.32} />
            <stop offset="1" stopColor="#9DB4FF" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="bs-h" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#CFE0FF" stopOpacity={0} />
            <stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.85} />
            <stop offset="1" stopColor="#CFE0FF" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="bs-v" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#CFE0FF" stopOpacity={0} />
            <stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.85} />
            <stop offset="1" stopColor="#CFE0FF" stopOpacity={0} />
          </linearGradient>
        </defs>
        {[0, 1].flatMap((k) =>
          BRIGHT.map(([x, y, s], i) => {
            const X = x + off + k * TILE_W;
            if (X < -120 || X > 2040) return null;
            const tw = 0.86 + 0.14 * Math.sin((frame / loopFrames) * Math.PI * 2 * (9 + (i % 4)) + i * 1.7);
            return (
              <g key={`${k}-${i}`} opacity={tw}>
                <circle cx={X} cy={y} r={24 * s} fill="url(#bs-halo)" />
                {i % 2 === 0 ? (
                  <>
                    <rect x={X - 40 * s} y={y - 1} width={80 * s} height={2} fill="url(#bs-h)" />
                    <rect x={X - 1} y={y - 40 * s} width={2} height={80 * s} fill="url(#bs-v)" />
                  </>
                ) : null}
                <circle cx={X} cy={y} r={2.4 * s} fill="#FFFFFF" />
              </g>
            );
          }),
        )}
      </svg>
    </AbsoluteFill>
  );
};

/** A soft vignette (the film grain is kit/Grain.tsx, put last in the frame). */
export const GrainVignette: React.FC<{frame?: number}> = () => {
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(1,3,12,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};
