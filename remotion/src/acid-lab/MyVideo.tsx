import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {getLayout} from './kit/layout';
import {makeTimeline} from './kit/timeline';
import {C, MONO} from './kit/theme';
import type {SceneProps} from './kit/scene';
import {Slices} from './kit/Slices';
import {Crt} from './kit/Crt';
import {Stretch} from './kit/Stretch';
import {Prompt, typed} from './kit/Prompt';
import {WireGlobe} from './kit/WireGlobe';
import {Grid} from './kit/Grid';
import {Scramble} from './kit/Scramble';

// Scènes de test (l'exemple du skill ne les fournit pas).
const Center: React.FC<{cx: number; y: number; children: React.ReactNode}> = ({cx, y, children}) => (
  <div style={{position: 'absolute', left: cx - 900, width: 1800, top: y, display: 'flex', justifyContent: 'center'}}>{children}</div>
);
const Open: React.FC<SceneProps> = ({t, dur, cx}) => (
  <Center cx={cx} y={400}><Stretch text="ACID LAB" t={t} inAt={6} outAt={dur - 2} size={220} /></Center>
);
const Terminal: React.FC<SceneProps> = ({t, frame}) => (
  <Prompt x={180} y={420} text={typed('npm run build --prod', t, 10, 14)} cursor="blink" frame={frame} size={56} />
);
const Globe: React.FC<SceneProps> = ({t, cx}) => (
  <WireGlobe t={t} cx={cx} cy={540} r={380} yaw={t * 0.01} reveal={Math.min(1, t / 60)} arcs={[{from: [2.35, 48.85], to: [-74, 40.7], at: 40}, {from: [2.35, 48.85], to: [139.7, 35.7], at: 70}]} />
);
const Stat: React.FC<SceneProps> = ({t, dur, cx}) => (
  <>
    <Grid t={t} inAt={0} outAt={dur - 2} x0={120} x1={1800} y0={120} y1={960} />
    <Center cx={cx} y={330}><Stretch text="97%" t={t} inAt={4} outAt={dur - 2} size={300} /></Center>
    <Center cx={cx} y={720}><Scramble text="SAMPLE DATA" t={t} inAt={12} outAt={dur - 2} seed="s" style={{fontFamily: MONO, fontSize: 48, color: C.white}} /></Center>
  </>
);
export const BEATS = [{id: 'open', sec: 4}, {id: 'terminal', sec: 5.5}, {id: 'globe', sec: 6}, {id: 'stat', sec: 4.5}];
export const MyVideo: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const {cx} = getLayout(webcam);
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const beat = BEATS.find((b) => frame >= T.start(b.id) && frame < T.end(b.id)) ?? BEATS[0];
  const p: SceneProps = {t: frame - T.start(beat.id), dur: T.dur(beat.id), cx, webcam, frame, fps: 50};
  const onCut = BEATS.slice(1).some((b) => frame === T.start(b.id) || frame === T.start(b.id) - 1);
  const scene = beat.id === 'open' ? <Open {...p} /> : beat.id === 'terminal' ? <Terminal {...p} /> : beat.id === 'globe' ? <Globe {...p} /> : <Stat {...p} />;
  return (
    <AbsoluteFill style={{background: C.black, overflow: 'hidden'}}>
      <Slices amount={onCut ? 0.5 : 0} seed="cut" frame={frame} every={1} n={7}>{scene}</Slices>
      <Crt frame={frame} />
    </AbsoluteFill>
  );
};
