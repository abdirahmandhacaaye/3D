import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {Hero, Pose, runPose} from './Hero';
import {ImpactStar} from './Manga';
import {C, rnd} from './theme';

/** The hero mid-slash: a lunge (from the run cycle) with the sword swung forward. */
export const slashPose = (): Pose => {
  const p = runPose(0.13);
  return {...p, sword: {grip: p.haB, ang: -0.42}, hair: 1};
};

/**
 * An anime impact frame: two frames of pure black and white that hit right before the colour shot. Black ground, sharp
 * white speed wedges converging on the hit, a jagged white burst and the hero mid-slash in black with a heavy white rim.
 * Show it for 2 frames only, at most once every 2 seconds.
 */
export const ImpactFrame: React.FC<{cx: number; cy: number; seed?: string; hx?: number; hy?: number; s?: number}> = ({cx, cy, seed = 'if', hx, hy, s = 1.0}) => {
  const wedges = useMemo(
    () =>
      Array.from({length: 54}, (_, i) => {
        const a = (i / 54) * Math.PI * 2 + (rnd(`${seed}a${i}`) - 0.5) * 0.09;
        const w = 0.006 + 0.022 * Math.pow(rnd(`${seed}w${i}`), 2);
        const r0 = 230 + 260 * rnd(`${seed}r${i}`);
        return {a, w, r0};
      }),
    [seed],
  );
  const pose = useMemo(() => slashPose(), []);
  const R = 2400;
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {wedges.map((q, i) => (
          <path
            key={i}
            d={`M${(cx + Math.cos(q.a) * q.r0).toFixed(1)} ${(cy + Math.sin(q.a) * q.r0).toFixed(1)}L${(cx + Math.cos(q.a - q.w) * R).toFixed(1)} ${(cy + Math.sin(q.a - q.w) * R).toFixed(1)}L${(cx + Math.cos(q.a + q.w) * R).toFixed(1)} ${(cy + Math.sin(q.a + q.w) * R).toFixed(1)}Z`}
            fill={C.white}
          />
        ))}
        <ImpactStar x={cx} y={cy} r={330} spikes={16} seed={`${seed}star`} fill={C.white} stroke="none" sw={0} />
        <g transform={`rotate(-8 ${cx} ${cy})`}>
          <Hero pose={pose} x={hx ?? cx - 40} y={hy ?? cy + 300} s={s} color={C.ink} rim={C.white} light={[-1, -0.4]} rimW={16} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
