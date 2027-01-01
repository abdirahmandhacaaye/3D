import React from 'react';
import {AbsoluteFill, Img, random} from 'remotion';
import {dustFrame, grainTile} from './textures';

/**
 * Gate weave: the picture drifts a fraction of a pixel like film in a projector gate (two slow sines + a tiny
 * per-frame jitter). The sines complete whole cycles over `loopFrames`, so a looping video stays seamless.
 */
export const FilmGate: React.FC<{frame: number; loopFrames: number; amount?: number; children: React.ReactNode}> = ({frame, loopFrames, amount = 1, children}) => {
  const ph = (2 * Math.PI * frame) / loopFrames;
  const wx = (0.34 * Math.sin(ph * 23 + 1.3) + 0.18 * Math.sin(ph * 61 + 0.4) + (random(`wx${frame}`) - 0.5) * 0.24) * amount;
  const wy = (0.32 * Math.sin(ph * 29 + 2.1) + 0.2 * Math.sin(ph * 47 + 0.9) + (random(`wy${frame}`) - 0.5) * 0.24) * amount;
  return <AbsoluteFill style={{transform: `translate(${wx.toFixed(2)}px, ${wy.toFixed(2)}px) scale(1.004)`}}>{children}</AbsoluteFill>;
};

/** Film on top of everything: dust and scratches (cached frames), moving grain, a +-flicker in brightness, a vignette. */
export const FilmOverlay: React.FC<{frame: number; dust?: number; grain?: number; flicker?: number}> = ({frame, dust = 0.3, grain = 0.085, flicker = 0.022}) => {
  const ox = Math.floor(random(`gx${frame}`) * 256);
  const oy = Math.floor(random(`gy${frame}`) * 256);
  const f = (random(`fl${frame}`) - 0.5) * 2 * flicker;
  return (
    <>
      {dust > 0.01 ? <Img src={dustFrame(Math.floor(frame / 2) % 6)} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: Math.min(0.999, dust)}} /> : null}
      <AbsoluteFill style={{backgroundImage: `url(${grainTile()})`, backgroundPosition: `${ox}px ${oy}px`, opacity: grain, mixBlendMode: 'overlay'}} />
      <AbsoluteFill style={{background: f > 0 ? '#FFF2D6' : '#000000', opacity: Math.abs(f)}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 76% at 50% 48%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.6) 100%)'}} />
    </>
  );
};
