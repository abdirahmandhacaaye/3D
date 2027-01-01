// The rostrum camera over a multiplane paper set. The camera is the ONE thing on the smooth 50 fps clock: it holds
// perfectly still on a framing and makes calm eased moves between framings (and the stepped snap zoom for a joke); the
// paper on the set moves on fours. Planes at different depths give real parallax when it moves.
import React, {createContext, useContext} from 'react';
import {AbsoluteFill} from 'remotion';

/** x, y = the world point at the centre of the picture, z = zoom. World = a 1920x1080 stage (drawn past its edges). */
export type Cam = {x: number; y: number; z: number};
const CamCtx = createContext<{cam: Cam; cx: number}>({cam: {x: 960, y: 540, z: 1}, cx: 960});

export const Camera: React.FC<{cam: Cam; cx: number; children: React.ReactNode}> = ({cam, cx, children}) => (
  <CamCtx.Provider value={{cam, cx}}>
    <AbsoluteFill style={{overflow: 'hidden'}}>{children}</AbsoluteFill>
  </CamCtx.Provider>
);
const planeT = (cam: Cam, cx: number, d: number) => {
  const z = 1 + (cam.z - 1) * d;
  return {z, fx: 960 + (cam.x - 960) * d, fy: 540 + (cam.y - 540) * d, cx};
};
/** Where a world point on plane d lands on screen (to pin screen-space labels to the set). */
export const toScreen = (cam: Cam, cx: number, d: number, wx: number, wy: number) => {
  const p = planeT(cam, cx, d);
  return {x: cx + (wx - p.fx) * p.z, y: 540 + (wy - p.fy) * p.z, s: p.z};
};
/** A layer of the set. d = 1 main plane (characters), < 1 further away (sky 0.3, hills 0.5), > 1 nearer (foreground). */
export const Plane: React.FC<{d?: number; children: React.ReactNode}> = ({d = 1, children}) => {
  const {cam, cx} = useContext(CamCtx);
  const p = planeT(cam, cx, d);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${cx}px, 540px) scale(${p.z.toFixed(5)}) translate(${(-p.fx).toFixed(2)}px, ${(-p.fy).toFixed(2)}px)`}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>
    </div>
  );
};
