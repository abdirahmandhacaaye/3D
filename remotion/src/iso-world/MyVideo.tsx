import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {getLayout} from './kit/layout';
import {makeTimeline} from './kit/timeline';
import {C, clamp01, out3} from './kit/theme';
import {camAt, camT, iso, roundRect, toScreen, type CamKey, type V3} from './kit/iso';
import {Backdrop} from './kit/Backdrop';
import {IsoDefs, Prism, Shadows} from './kit/Prism';
import {BlobDefs, Blobby} from './kit/Blobby';
import {Barn, House, Silo, Tree, Pine, Turbine, Boat, Smoke, chimneyTop} from './kit/props';
import {Leader, PopTitle} from './kit/text';
import {FilmGrain} from './kit/Grain';

// Petit monde de test (l'exemple du skill ne le fournit pas) : l'île sort de l'eau, des maisons, des arbres, une éolienne.
const MyWorld: React.FC<{so: number; sf: number; sc: number}> = ({so}) => {
  const rise = out3(clamp01(so / 1.4));
  const zi = -0.6 + 0.6 * rise;
  const items: {d: number; el: React.ReactNode}[] = [
    {d: 1, el: <House key="h1" x={1.2} y={-1.4} z={zi + 0.35} w={1.1} d={0.9} h={0.8} chimney />},
    {d: 2, el: <House key="h2" x={2.4} y={0.2} z={zi + 0.35} w={0.9} d={0.9} h={0.7} roof={C.lilac} ridge="y" />},
    {d: -5.6, el: <Barn key="b" x={-2.9} y={-2.7} z={zi + 0.35} w={1.2} d={0.9} h={0.8} />},
    {d: -4, el: <Silo key="s" x={-1.6} y={-2.4} z={zi + 0.35} r={0.32} h={1.3} />},
    {d: 0.5, el: <Tree key="t1" x={0.2} y={0.3} z={zi + 0.35} />},
    {d: 3.5, el: <Pine key="t2" x={1.0} y={2.5} z={zi + 0.35} />},
    {d: -1.5, el: <Tree key="t3" x={-2.2} y={0.7} z={zi + 0.35} color="leaf" />},
    {d: 0.2, el: <Turbine key="w" x={-1.4} y={1.6} z={zi + 0.35} ang={so * 90} light={0} />},
    {d: 0.9, el: <Blobby key="p" at={[0.8, 0.1, zi + 0.35]} color="coral" />},
  ];
  items.sort((a, b) => a.d - b.d);
  return (
    <>
      <Prism poly={roundRect(-5.5, -5.5, 5.5, 5.5, 0.6)} z0={-1.2} z1={0} top={C.water} side={C.waterSide} />
      <Prism poly={roundRect(-4, -4, 4, 4, 1.2)} z0={-1} z1={zi + 0.35} top={C.grass} side={C.soil} />
      <Boat x={4.4} y={-2} z={0} a={0.4} />
      {items.map((i) => i.el)}
      <Smoke at={chimneyTop(1.2 - 0.55, -1.4 - 0.45, 1.2 + 0.55, -1.4 + 0.45, zi + 0.35 + 0.8)} sec={so} />
    </>
  );
};
export const BEATS = [{id: 'open', sec: 4.5}, {id: 'labels', sec: 4}, {id: 'flow', sec: 5.5}, {id: 'chart', sec: 5}];
export const MyVideo: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const {cx} = getLayout(webcam);
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const s = (id: string) => (frame - T.start(id)) / 50; // seconds into a beat
  const st = (id: string, sec = 0) => T.start(id) + Math.round(sec * 50);
  const keys: CamKey[] = [
    {f: 0, at: [0, 0.28, 0.25], k: 0.96},
    {f: st('flow'), at: [0, 0.28, 0.25], k: 0.96},              // a hold is keyed twice: perfectly still
    {f: st('flow', 1), at: [-2.9, -0.7, 0.8], k: 2.2},          // close on the farm road
    {f: st('chart', 0.8), at: [-1.4, 2.9, 1.7], k: 2.2},        // rise to the towers
    {f: st('chart', 4.2), at: [-1.4, 2.9, 1.7], k: 2.2},        // hold on the chart
    {f: T.total, at: [0, 0.28, 0.25], k: 0.96},                 // last key = first key: seamless loop
  ];
  const cam = camAt(keys, frame, cx, 575);
  const scr = (p: V3) => toScreen(cam, iso(...p));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Backdrop />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <IsoDefs /><BlobDefs />
        <g transform={camT(cam)}><MyWorld so={s('open')} sf={s('flow')} sc={s('chart')} /></g>
      </svg>
      <PopTitle words={['HOW', 'A', 'CITY', 'WORKS']} accent={2} t={s('open') - 2.1} out={s('open') - 4} x={cx} y={92} size={92} />
      <Leader anchor={scr([-2.9, -2.7, 0.55])} dir={-1} len={150} text="FARMS" dot={C.green} t={s('labels') - 0.35} out={s('labels') - 3.3} />
      <FilmGrain strength={0.9} />
    </AbsoluteFill>
  );
};
