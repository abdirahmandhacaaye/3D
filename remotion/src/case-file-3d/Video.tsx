// src/case-file-3d/Video.tsx
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {DURATION_SEC, FPS, TL} from './config';
import {C, useLayout} from './kit/theme';
import {Stage, poseBasis, poseVec, vecPose, type Pose, type V3} from './kit/Stage';
import {AssetGate} from './kit/assets';
import {BOOK, CaseBook} from './kit/CaseBook';
import {fillPaper, typeText, typed, caretOn, useCanvasTexture} from './kit/paper';
import {Film, HEAD, TitleLine, useFontsReady} from './kit/overlay';
import {inOut, ramp, track, type Key} from './kit/timing';

const P = (target: V3, dist: number, az: number, el: number, fov = 30): Pose => ({target, dist, az, el, fov});
const WIDE = P([0, 0.09, -0.08], 1.25, 23, 21); // opening and closing pose (the loop point)
const camKeys: Key[] = [
  [0, WIDE],
  [TL.end('open'), P([0.122, 0.017, -0.045], 0.66, 13, 51)], // close 3/4 on the cover label
  [TL.at('cover', 2.4), P([0, 0.008, 0.004], 0.8, 0, 80)], // crane up over the open file
  [TL.end('cover'), P([0, 0.008, 0.002], 0.76, 1.5, 81.5)], // keep drifting
  [TL.end('outro'), WIDE],
].map(([t, p]) => ({t: t as number, v: poseVec(p as Pose)}));
const focusKeys: Key[] = [
  [0, [0.122, BOOK.coverTop, -0.03], 46],
  [TL.at('cover', 1.6), [0.02, 0.01, 0], 70],
  [TL.end('outro'), [0.122, BOOK.coverTop, -0.03], 46],
].map(([t, p, b]) => ({t: t as number, v: [...(p as V3), b as number]}));

const World: React.FC<{t: number}> = ({t}) => {
  const tt = t - TL.at('open', 1.1);
  const shown = Math.min(17, typed(tt, 20));
  const cover = useCanvasTexture('cover', 1280, 1648, `${Math.floor(shown)}|${caretOn(tt)}`, (g, w, h) => {
    fillPaper(g, w, h, C.manila, 11, 1);
    typeText(g, 'THE MISSING HOURS', 198, 525, shown, {size: 86, seed: 3, caret: tt > 0 && shown < 17 && caretOn(tt)});
  });
  const inside = useCanvasTexture('inside', 1280, 1648, '', (g, w, h) => fillPaper(g, w, h, C.manila, 12, 1));
  const under = useCanvasTexture('under', 1240, 1610, '', (g, w, h) => fillPaper(g, w, h, C.paper, 13, 0.9));
  const page = useCanvasTexture('page', 1240, 1610, '', (g, w, h) => fillPaper(g, w, h, C.paper, 14, 0.9));
  const open = inOut(ramp(t, TL.at('cover', 0.3), TL.at('cover', 1.5))) - inOut(ramp(t, TL.at('outro', 1.0), TL.at('outro', 2.5)));
  return <CaseBook open={Math.max(0, open)} coverOut={cover} coverIn={inside} under={under} pages={[{front: page, back: page, flip: 0}]} />;
};

export const Video: React.FC<{webcam?: boolean}> = ({webcam = true}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const L = useLayout(webcam);
  const ok = useFontsReady();
  const p0 = vecPose(track(camKeys, t));
  const pose = {...p0, dist: p0.dist * L.zoom};
  const f = track(focusKeys, t);
  const {pos, f: fwd} = poseBasis(pose);
  const focus = new THREE.Vector3(f[0], f[1], f[2]).sub(pos).dot(fwd);
  const lamp = ramp(t, TL.at('open', 0.55), TL.at('open', 0.6)) * (1 - inOut(ramp(t, TL.at('outro', 3.1), TL.at('outro', 4.3))));
  return (
    <AbsoluteFill style={{backgroundColor: C.black}}>
      <Stage pose={pose} look={{focus, blur: f[3], fade: 0, motion: [0, 0], vx: L.cx / 1920}} lensDx={L.lensDx} lamp={lamp} t={t} total={DURATION_SEC}>
        <AssetGate>
          <World t={t} />
        </AssetGate>
      </Stage>
      {ok ? <TitleLine text="The case remains open." t={t - TL.at('outro', 2.35)} exitAt={1.5} font={HEAD} size={84} maxW={L.safeRight - L.safeLeft} x={L.cx} y={968} align="center" /> : null}
      <Film />
    </AbsoluteFill>
  );
};
