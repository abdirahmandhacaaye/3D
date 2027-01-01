import React from 'react';
import {AbsoluteFill} from 'remotion';
import {planeOpacity, planeTransform, Vec} from './camera';
import {clamp01} from './theme';

/**
 * A scene plane in the space. It is sharp and at scale 1 when the camera rests at `rest`.
 * - It only exists inside its time window [visFrom, visTo] (fades 0.3 s at both ends), so later scenes never peek in.
 * - Holds are perfectly still: no push-in, no drift (a slow zoom makes text shimmer). Life comes from the scene itself.
 * - No motion blur: moves are slow-fast-slow glides, drawn sharp on every frame.
 */
export const SceneLayer: React.FC<{
  id: string;
  rest: Vec;
  cam: (f: number) => Vec;
  frame: number;
  cx: number;
  visFrom: number;
  visTo: number;
  far?: [number, number];
  fps?: number;
  children: React.ReactNode;
}> = ({rest, cam, frame, cx, visFrom, visTo, far, fps = 50, children}) => {
  const win = clamp01((frame - visFrom) / (0.3 * fps)) * clamp01((visTo - frame) / (0.3 * fps));
  if (win <= 0.001) return null;
  const tr = planeTransform(rest, cam(frame));
  if (!tr || Math.abs(tr.tx) > 2700) return null;
  const op = planeOpacity(tr.s, far) * win;
  if (op <= 0.002) return null;
  return (
    <AbsoluteFill style={{opacity: Math.min(0.999, op), willChange: 'opacity'}}>
      <AbsoluteFill style={{transformOrigin: `${cx}px 540px`, transform: `translateX(${tr.tx.toFixed(3)}px) scale(${tr.s.toFixed(6)})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
