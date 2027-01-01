import React from 'react';
import {AbsoluteFill, random} from 'remotion';

/**
 * Glitch smear: the content is cut into horizontal slices that jump sideways. Seeded; the pattern changes every
 * `every` frames. amount 0 renders the content once, untouched; amount 1 = jumps up to 170 px.
 */
export const Slices: React.FC<{amount: number; seed: string; frame: number; n?: number; every?: number; children: React.ReactNode}> = ({
  amount,
  seed,
  frame,
  n = 9,
  every = 2,
  children,
}) => {
  if (amount <= 0.001) return <AbsoluteFill>{children}</AbsoluteFill>;
  const tick = Math.floor(frame / every);
  const cuts: number[] = [0];
  for (let i = 1; i < n; i++) cuts.push(Math.round((i / n) * 1080 + (random(`${seed}c${i}-${tick}`) - 0.5) * (1080 / n) * 0.8));
  cuts.push(1080);
  return (
    <AbsoluteFill>
      {cuts.slice(0, -1).map((y0, i) => {
        const y1 = cuts[i + 1];
        const still = random(`${seed}s${i}-${tick}`) < 0.35;
        const dx = still ? 0 : (random(`${seed}d${i}-${tick}`) - 0.5) * 2 * amount * 170;
        return (
          <AbsoluteFill key={i} style={{clipPath: `inset(${y0}px 0px ${1080 - y1}px 0px)`, transform: `translateX(${dx.toFixed(1)}px)`}}>
            {children}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
