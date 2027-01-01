import React from 'react';
import {AbsoluteFill, Img, random} from 'remotion';
import {scanlines, snow, tapeNoise} from './textures';

/** SVG filter: VHS chroma bleed (red shifted right, blue shifted left) + a soft horizontal luma smear. */
export const BleedDefs: React.FC<{id: string; split?: number}> = ({id, split = 1.6}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="0.9 0.15" result="soft" />
        <feColorMatrix in="soft" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
        <feOffset in="r" dx={split} dy="0" result="ro" />
        <feColorMatrix in="soft" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
        <feColorMatrix in="soft" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
        <feOffset in="b" dx={-split} dy="0" result="bo" />
        <feBlend in="ro" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="bo" mode="screen" />
      </filter>
    </defs>
  </svg>
);

/**
 * The tape: everything inside wobbles a fraction of a pixel sideways (seeded per frame) and goes through the bleed
 * filter. `warp` adds the tracking wobble: horizontal slices bent by a travelling sine (0 = none).
 */
export const Tape: React.FC<{frame: number; warp?: number; children: React.ReactNode}> = ({frame, warp = 0, children}) => {
  const jx = (random(`wob${frame}`) - 0.5) * 1.2;
  const body =
    warp <= 0.01 ? (
      children
    ) : (
      <>
        {Array.from({length: 18}, (_, i) => {
          const y0 = i * 60;
          const dx = Math.sin(i * 0.9 + frame * 0.55) * warp * 22 + (random(`tw${i}-${frame}`) - 0.5) * warp * 10;
          return (
            <AbsoluteFill key={i} style={{clipPath: `inset(${y0}px 0px ${1080 - y0 - 60}px 0px)`, transform: `translateX(${dx.toFixed(1)}px)`}}>
              {children}
            </AbsoluteFill>
          );
        })}
      </>
    );
  return (
    <>
      <BleedDefs id="vhs-bleed" />
      <AbsoluteFill style={{filter: 'url(#vhs-bleed)', transform: `translateX(${jx.toFixed(2)}px)`}}>{body}</AbsoluteFill>
    </>
  );
};

/** A tracking band rolling down (p 0 -> 1): the picture inside it slips sideways and fills with noise. */
export const TrackingBand: React.FC<{p: number; frame: number; children: React.ReactNode; h?: number}> = ({p, frame, children, h = 90}) => {
  if (p <= 0 || p >= 1) return null;
  const y = -h + p * (1080 + h);
  return (
    <AbsoluteFill style={{clipPath: `inset(${y.toFixed(0)}px 0px ${(1080 - y - h).toFixed(0)}px 0px)`}}>
      <AbsoluteFill style={{transform: `translateX(${(18 + random(`tb${frame}`) * 14).toFixed(1)}px)`}}>{children}</AbsoluteFill>
      <Img src={tapeNoise(Math.floor(frame + 2) % 4)} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 0.9, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.18) 50%, rgba(255,255,255,0) 100%)', top: y, height: h}} />
    </AbsoluteFill>
  );
};

/** Full-screen TV static. */
export const Snow: React.FC<{frame: number; opacity?: number}> = ({frame, opacity = 1}) => (
  <Img src={snow(Math.floor(frame) % 4)} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity, imageRendering: 'pixelated'}} />
);

/** The CRT glass on top of everything: 2 px scanlines, light tape noise, a warm cast, a vignette and rounded corners. */
export const CrtGlass: React.FC<{frame: number}> = ({frame}) => (
  <>
    <Img src={tapeNoise(Math.floor(frame) % 4)} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 0.55, mixBlendMode: 'screen'}} />
    <Img src={scanlines()} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />
    <AbsoluteFill style={{background: 'rgba(255,138,61,0.05)', mixBlendMode: 'soft-light'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 78% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.6) 100%)'}} />
    <AbsoluteFill style={{borderRadius: 44, boxShadow: '0 0 0 80px #000, inset 0 0 70px rgba(0,0,0,0.65)'}} />
  </>
);
