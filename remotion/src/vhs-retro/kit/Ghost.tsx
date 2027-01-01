import React from 'react';
import {AbsoluteFill} from 'remotion';

/** VHS motion smear: a ghost copy trails the motion by (dx, dy) px, at low opacity. Off when the move is slow. */
export const Ghost: React.FC<{dx: number; dy: number; children: React.ReactNode}> = ({dx, dy, children}) => {
  const on = Math.hypot(dx, dy) > 0.8;
  return (
    <>
      {on ? <AbsoluteFill style={{transform: `translate(${(-dx).toFixed(1)}px, ${(-dy).toFixed(1)}px)`, opacity: 0.3}}>{children}</AbsoluteFill> : null}
      {on ? <AbsoluteFill style={{transform: `translate(${(-dx * 0.5).toFixed(1)}px, ${(-dy * 0.5).toFixed(1)}px)`, opacity: 0.35}}>{children}</AbsoluteFill> : null}
      <AbsoluteFill>{children}</AbsoluteFill>
    </>
  );
};
