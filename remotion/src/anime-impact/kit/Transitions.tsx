import React from 'react';
import {AbsoluteFill} from 'remotion';
import {in3, inOut, prog} from './theme';

/**
 * Anime panel split: the outgoing scene is slashed along a diagonal (a white slash line flashes first) and the two halves
 * slide apart, revealing the next scene underneath. Render the NEXT scene first, then <Split p angle cx>{current}</Split>
 * with p going 0 -> 1 over the last ~0.42 s of the beat. angle in degrees (62 = steep "/", 118 = steep "\").
 */
export const Split: React.FC<{p: number; angle: number; cx: number; children: React.ReactNode}> = ({p, angle, cx, children}) => {
  const a = (angle * Math.PI) / 180;
  const d = [Math.cos(a), Math.sin(a)], n = [-Math.sin(a), Math.cos(a)];
  const c = [cx, 540];
  const poly = (sgn: number) =>
    [
      [c[0] - d[0] * 3000, c[1] - d[1] * 3000],
      [c[0] + d[0] * 3000, c[1] + d[1] * 3000],
      [c[0] + d[0] * 3000 + sgn * n[0] * 3000, c[1] + d[1] * 3000 + sgn * n[1] * 3000],
      [c[0] - d[0] * 3000 + sgn * n[0] * 3000, c[1] - d[1] * 3000 + sgn * n[1] * 3000],
    ]
      .map(([x, y]) => `${x.toFixed(0)}px ${y.toFixed(0)}px`)
      .join(',');
  const sep = 1250 * inOut(p) + 40 * prog(p, 0, 0.12);
  const slide = 160 * in3(p);
  const slash = 1 - prog(p, 0.08, 0.3);
  return (
    <>
      {[-1, 1].map((sgn) => (
        <AbsoluteFill key={sgn} style={{clipPath: `polygon(${poly(sgn)})`, transform: `translate(${(sgn * (n[0] * sep + d[0] * slide)).toFixed(1)}px, ${(sgn * (n[1] * sep + d[1] * slide)).toFixed(1)}px)`}}>
          {children}
        </AbsoluteFill>
      ))}
      {slash > 0 ? (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: Math.min(0.999, slash)}}>
          <line x1={c[0] - d[0] * 1500} y1={c[1] - d[1] * 1500} x2={c[0] + d[0] * 1500} y2={c[1] + d[1] * 1500} stroke="#FFFFFF" strokeWidth={16 * (1 - p)} strokeLinecap="round" />
        </svg>
      ) : null}
    </>
  );
};

/** Light flood: a warm white bloom that fills the frame toward the sun side, then opens on the next scene. a = 0..1. */
export const Bloom: React.FC<{a: number; cx: number}> = ({a, cx}) =>
  a > 0.001 ? (
    <AbsoluteFill style={{opacity: Math.min(0.999, a), background: `radial-gradient(ellipse 90% 90% at ${((cx + 520) / 19.2).toFixed(1)}% 46%, #FFFFFF 0%, #FFF4DE 45%, #FFE2B8 100%)`, willChange: 'opacity'}} />
  ) : null;
