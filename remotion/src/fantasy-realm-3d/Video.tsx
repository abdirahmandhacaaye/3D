// src/fantasy-realm-3d/Video.tsx
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, TL} from './config';
import {C, useLayout} from './kit/theme';
import {Stage, Sun, poseVec, project, vecPose, type Pose, type V3} from './kit/Stage';
import {AssetGate} from './kit/assets';
import {Island, Mountains, Tree, islandTop, type IslandSpec} from './kit/land';
import {Cloud, cloudOrders, cloudRing} from './kit/clouds';
import {Crystal, RuneCircle} from './kit/magic';
import {Film} from './kit/film';
import {GoldTitle, Layer, goldTitleW, useFontsReady} from './kit/ui';
import {eased, ramp, track, window01, type Key} from './kit/timing';

const P = (target: V3, dist: number, az: number, el: number, fov = 40): Pose => ({target, dist, az, el, fov});
const HIGH = P([0, 40, 0], 170, 30, 12); // above the cloud bank: first and last frame (the loop)
const KEYS: Key[] = [
  [0, HIGH],
  [TL.at('open', 3), P([0, 4, 0], 80, 24, 22)], // the island, 3/4 from above
  [TL.at('spell', 1.2), P([10, 2, -6], 30, 8, 24)], // down to the rune circle
  [TL.at('spell', -0.2), P([10, 2, -6], 27, -6, 26)], // keep drifting
  [TL.total, HIGH],
].map(([t, p]) => ({t: t as number, v: poseVec(p as Pose)}));

const MAIN: IslandSpec = {seed: 1, radius: 30, depth: 30};
const on = (x: number, z: number): V3 => [x, islandTop(MAIN, x, z), z];
const SEA = cloudRing(5, 40, 60, 380, -64, -50, 70, 140, '#E9B6B6'); // the sea of clouds below (hazy pink)
const BANK = cloudRing(9, 34, 10, 110, 34, 50, 50, 90, '#F2E2DA'); // the bank the camera starts above
const TREES: [number, number][] = [[-14, -10], [8, -18], [18, 8], [-10, 14], [2, 20], [-20, 2]];

export const Video: React.FC<{webcam?: boolean}> = ({webcam = true}) => {
  const t = useCurrentFrame() / FPS;
  const L = useLayout(webcam);
  const ok = useFontsReady();
  const p0 = vecPose(track(KEYS, t));
  const pose = {...p0, dist: p0.dist * L.zoom};
  // motion blur = where the point the camera looked at one frame ago lands now (x 0.5, a 180 degree shutter)
  const a = project(pose, vecPose(track(KEYS, t - 1 / FPS)).target, L.lensDx);
  const b = project(pose, pose.target, L.lensDx);
  const part = eased(t, 0.2, TL.at('open', 2.6)) * (1 - eased(t, TL.at('outro', 0.5), TL.total)); // clouds open, close
  // the spell: drawn in the spell beat, dark again before the clouds close (so the last frame matches frame 0)
  const rune = eased(t, TL.at('spell', 0.6), TL.at('spell', 3.2)) * (1 - eased(t, TL.at('outro', 0.2), TL.at('outro', 1.4)));
  // each bank cloud slides away from the centre as `part` goes 0 -> 1
  const bank = BANK.map((c) => ({...c, pos: [c.pos[0] * (1 + 0.9 * part), c.pos[1] + 20 * part, c.pos[2] * (1 + 0.9 * part)] as V3}));
  const order = cloudOrders(bank, pose, [{c: [10, 3, -6], r: 9}]); // clouds in front of the lit circle draw over it
  const title = window01(t, TL.at('open', 1.8), TL.at('open', -0.2), 0.5, 0.6);
  const W = goldTitleW('SKYHOLLOW VALE', 110);
  return (
    <AbsoluteFill style={{backgroundColor: C.skyTop}}>
      <Stage pose={pose} look={{motion: [(a.x - b.x) * 0.5, (a.y - b.y) * 0.5], fade: 0, vx: L.cx / 1920}} lensDx={L.lensDx}>
        <AssetGate>
          <Sun focus={[0, 0, 0]} area={60} />
          <Mountains />
          {SEA.map((c, i) => <Cloud key={i} {...c} />)}
          {bank.map((c, i) => <Cloud key={`b${i}`} {...c} order={order[i]} />)}
          <Island spec={MAIN}>
            {TREES.map(([x, z], i) => <Tree key={i} seed={i} kind={i % 3 ? 'round' : 'tall'} position={[x, islandTop(MAIN, x, z) - 0.3, z]} scale={1.2} />)}
            <RuneCircle position={[10, on(10, -6)[1] + 0.05, -6]} radius={5} k={rune} glow={rune} />
            <Crystal seed={1} position={on(17, -4)} scale={1.4 * rune} glow={rune} />
          </Island>
        </AssetGate>
      </Stage>
      {ok ? (
        <Layer opacity={title}>
          <div style={{position: 'absolute', left: L.cx - W / 2, top: 190}}>
            <GoldTitle text="SKYHOLLOW VALE" size={110} reveal={(i, n) => ramp(t, TL.at('open', 1.8) + (i * 0.5) / n, TL.at('open', 2.4) + (i * 0.5) / n)} sweep={-0.3 + 1.6 * ramp(t, TL.at('open', 2.3), TL.at('open', 3.4))} />
          </div>
        </Layer>
      ) : null}
      <Film />
    </AbsoluteFill>
  );
};
