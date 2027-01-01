// src/deep-space/MyVideo.tsx
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {getLayout} from './kit/layout';
import {makeTimeline} from './kit/timeline';
import {camAt, type Move} from './kit/camera';
import {EASE, FLY} from './kit/theme';
import {STAR_W, Starfield} from './kit/Starfield';
import {GrainVignette, SpaceBackground} from './kit/Background';
import {SceneLayer} from './kit/SceneLayer';
import {FilmGrain} from './kit/Grain';
import {PlanetHorizon} from './kit/PlanetHorizon';
import {LOOKS, RINGS_SATURN, Sphere, SunGlow} from './kit/Sphere';
import {WarpText} from './kit/WarpText';
// Petite scène de test (l'exemple du skill ne la fournit pas) : deux planètes qui tournent.
const Orbits: React.FC<{t: number; dur: number; cx: number}> = ({t, cx}) => (
  <>
    <Sphere look={LOOKS.earth as never} r={250} x={cx - 330} y={560} spin={t * 0.002} cloudSpin={t * 0.003} cacheKey="e" />
    <Sphere look={LOOKS.mars as never} r={120} x={cx + 420} y={470} spin={t * 0.003} cacheKey="m" />
  </>
);
const BEATS = [
  {id: 'open', sec: 4}, {id: 'fly', sec: 2.5}, {id: 'orbits', sec: 5}, {id: 'scale', sec: 5}, {id: 'return', sec: 4},
];
export const MyVideo: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const {cx} = getLayout(webcam);
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const s = T.sec;
  // 1. The camera path: forward flies (dz) into a scene, sideways pans (dx) between scenes. Keyed to beat starts.
  const moves: Move[] = [
    {from: T.start('fly') - s(0.4), to: T.start('orbits') + s(0.9), dz: 6000, ease: FLY},
    {from: T.start('scale') - s(0.6), to: T.start('scale') + s(0.9), dx: 2000, ease: EASE},
    {from: T.start('return') - s(0.15), to: T.total, dz: 6000, ease: FLY},
  ];
  const cam = (f: number) => camAt(moves, f);
  // 2. Stars: total dx must equal STAR_W (or scale x like below) and the depth must divide the total z travel -> seamless loop.
  const totalX = moves.reduce((a, m) => a + (m.dx ?? 0), 0);
  const totalZ = moves.reduce((a, m) => a + (m.dz ?? 0), 0) + 26 * (T.total / 50);
  const depth = totalZ / Math.max(1, Math.round(totalZ / 4200));
  const starCam = (f: number) => ({x: (cam(f).x * STAR_W) / Math.max(1, totalX), z: cam(f).z + 26 * (f / 50)});
  return (
    <AbsoluteFill>
      <SpaceBackground panX={(cam(frame).x / Math.max(1, totalX)) * 2400} frame={frame} loopFrames={T.total} />
      {/* streaks only from flying forward: camPrev keeps this frame's x */}
      <Starfield cam={starCam(frame)} camPrev={{x: starCam(frame).x, z: starCam(frame - 1.4).z}} depth={depth} vpX={cx} frame={frame} loopFrames={T.total} />
      {/* 3. Each scene is a plane resting where the camera is at the middle of its beat. */}
      <SceneLayer id="orbits" rest={cam(T.mid('orbits'))} cam={cam} frame={frame} cx={cx}
        visFrom={T.start('orbits') - s(2.9)} visTo={T.end('orbits') + s(1.2)} far={[0.07, 0.3]}>
        <Orbits t={frame - T.start('orbits')} dur={T.dur('orbits')} cx={cx} />
      </SceneLayer>
      {frame < T.start('orbits') && <PlanetHorizon cx={cx} frame={frame} loopFrames={T.total} />}
      {frame < T.start('fly') && <WarpText text="DEEP SPACE" t={frame} inAt={20} outAt={T.start('fly') - 30} size={150} />}
      <GrainVignette frame={frame} />
      <FilmGrain strength={1} />
    </AbsoluteFill>
  );
};

export const DS_BEATS = BEATS;
