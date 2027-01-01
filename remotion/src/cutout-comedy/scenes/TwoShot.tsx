// scenes/TwoShot.tsx
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Camera, Plane} from '../kit/Camera';
import {blob, box, P} from '../kit/paper';
import {C, EASE, mix, prog} from '../kit/theme';
import {blink, Look, reach, talk, Toon} from '../kit/Toon';
import {Strip} from '../kit/Type';

const ANA: Look = {seed: 10, skin: C.skin2, hair: '#2E1E16', style: 'bob', top: C.teal, top2: C.paper, pattern: 'collar', pants: '#34323C', shoes: C.red};
const BO: Look = {seed: 20, skin: C.skin1, hair: '#5A3A22', style: 'messy', top: C.orange, top2: C.yellow, pattern: 'stripes', pants: '#3F5E8C', shoes: '#2B2B30'};
const SLIDE = [0, 0.36, 0.64, 0.83, 0.94, 0.99, 1]; // slide-in, one value per step

export const TwoShot: React.FC<{frame: number; sf: number; t0: number; dur: number; cx: number; maxW: number}> = ({frame, sf, t0, dur, cx, maxW}) => {
  const ts = sf - t0; // stepped frames since this beat began
  const cam = {x: 960, y: 600, z: 1.25 + 0.06 * prog(frame, t0, dur, EASE.soft)}; // the hold breathes: slow push
  const at = (k: number) => SLIDE[Math.max(0, Math.min(k, SLIDE.length - 1))];
  const k = Math.floor(ts / 4), ax = mix(-400, 720, at(k)), dx = ax - mix(-400, 720, at(k - 1));
  return (
    <AbsoluteFill>
      <Camera cam={cam} cx={cx}>
        <Plane d={0.3}><P d={box(1, -600, -400, 3100, 1300, 0)} fill={C.sky} /></Plane>
        <Plane d={0.6}><P d={blob(2, 960, 860, 1600, 240, 3)} fill={C.grassPale} tex={1} sh={3} /></Plane>
        <Plane d={1}>
          <P d={box(3, -600, 860, 3100, 500, 2, 0.6)} fill="#CDD1D6" tex={2} sh={3} />
          <Toon id="ana" look={ANA} x={ax} y={880} s={0.9} pose={{aR: reach(112, -362), turn: 0.3}} face={{mouth: talk(ts, 40, 140, 0), lids: blink(ts, 3), look: [0.7, 0]}} />
          <Toon id="bo" look={BO} x={1200} y={880} s={0.9} pose={{turn: -0.3}} face={{mouth: 'flat', lids: blink(ts, 7, 0.3), look: [-0.7, 0]}} />
        </Plane>
      </Camera>
      <Strip who="ANA" color={C.teal} text="Wait. You read the whole chat?" at={36} out={dur - 40} ts={ts} cx={cx} y={958} maxW={maxW} />
    </AbsoluteFill>
  );
};
