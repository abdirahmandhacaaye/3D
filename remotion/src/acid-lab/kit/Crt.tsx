import React from 'react';
import {AbsoluteFill, Img, random} from 'remotion';
import {grainTile, scanlines} from './textures';

/** The CRT screen, always on top: fine static scanlines, a vignette and moving grain. */
export const Crt: React.FC<{frame: number}> = ({frame}) => {
  const ox = Math.floor(random(`gx${frame}`) * 256);
  const oy = Math.floor(random(`gy${frame}`) * 256);
  return (
    <>
      <Img src={scanlines()} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 72% 70% at 50% 50%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.5) 100%)'}} />
      <AbsoluteFill style={{backgroundImage: `url(${grainTile()})`, backgroundPosition: `${ox}px ${oy}px`, opacity: 0.07, mixBlendMode: 'overlay'}} />
    </>
  );
};

/** A bright scan band that sweeps down the screen once while p goes 0 -> 1. */
export const ScanSweep: React.FC<{p: number}> = ({p}) => {
  if (p <= 0 || p >= 1) return null;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: -220 + p * 1520,
          width: 1920,
          height: 220,
          background: 'linear-gradient(180deg, rgba(194,255,61,0) 0%, rgba(194,255,61,0.07) 70%, rgba(214,255,120,0.26) 97%, rgba(194,255,61,0) 100%)',
          mixBlendMode: 'screen',
        }}
      />
    </AbsoluteFill>
  );
};
