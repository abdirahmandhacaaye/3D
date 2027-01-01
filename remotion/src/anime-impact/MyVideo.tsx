import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {getLayout} from './kit/layout';
import {makeTimeline} from './kit/timeline';
import {C, inOut, prog, shakeAt} from './kit/theme';
import {Sky} from './kit/Sky';
import {Eye} from './kit/Eye';
import {Hero, HeroDefs, standPose} from './kit/Hero';
import {ImpactFrame} from './kit/ImpactFrame';
import {SpeedLines} from './kit/SpeedLines';
import {SlamText, Sfx} from './kit/text';
import {Petals} from './kit/Ambient';
import {Bloom, Split} from './kit/Transitions';
import {FilmGrain} from './kit/Grain';

// Scènes de test (l'exemple du skill ne les fournit pas).
const Open: React.FC<SceneProps> = ({t, dur, cx, frame, total}) => {
  const [sx, sy] = shakeAt(t, [1.2]);
  return (
    <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px)`}}>
      <Sky frame={frame} total={total} />
      {t > 1.2 && <svg width={1920} height={1080} style={{position: 'absolute'}}><SpeedLines cx={cx} cy={540} inner={420} frame={frame} opacity={Math.max(0, 1 - (t - 1.2) / 1.2)} color={C.white} /></svg>}
      <SlamText text="AURA" t={t - 1.2} out={t - (dur - 0.5)} x={cx} y={560} size={260} />
    </AbsoluteFill>
  );
};
const EyeShot: React.FC<SceneProps> = ({t, cx, frame}) => (
  <AbsoluteFill style={{background: C.paper}}>
    <svg width={1920} height={1080}><Eye id="e" x={cx} y={540} s={2.2} open={inOut(prog(t, 0.3, 1.2))} pupil={t > 2 ? 0.55 : 1} /></svg>
    <Sfx chars="ゴゴゴ" t={t - 1.6} x={cx + 520} y={300} size={150} frame={frame} />
  </AbsoluteFill>
);
const Impact: React.FC<SceneProps> = ({t, cx}) => <ImpactFrame cx={cx} cy={540} seed={t < 0.5 ? 'a' : 'b'} />;
const Sunset: React.FC<SceneProps> = ({t, cx, frame, total}) => (
  <AbsoluteFill>
    <Sky frame={frame} total={total} dusk={1} />
    <svg width={1920} height={1080} style={{position: 'absolute'}}><HeroDefs /><Hero pose={standPose(t)} x={cx} y={980} s={1} /></svg>
    <Petals t={t} />
  </AbsoluteFill>
);
type SceneProps = {t: number; dur: number; cx: number; frame: number; total: number; webcam: boolean};
export const BEATS = [{id: 'open', sec: 4}, {id: 'eye', sec: 4}, {id: 'impact', sec: 3}, {id: 'sunset', sec: 4.5}];
const SCENES: Record<string, React.FC<SceneProps>> = {open: Open, eye: EyeShot, impact: Impact, sunset: Sunset};
const HAND: Record<string, {type: 'split' | 'under' | 'cut' | 'light'; d: number; angle?: number}> = {
  open: {type: 'split', d: 0.42, angle: 62}, eye: {type: 'cut', d: 0},
  impact: {type: 'cut', d: 0}, sunset: {type: 'cut', d: 0},
};
export const MyVideo: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const {cx} = getLayout(webcam);
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const i = Math.max(0, BEATS.findIndex((b) => frame >= T.start(b.id) && frame < T.end(b.id)));
  const beat = BEATS[i], next = BEATS[i + 1];
  const t = (frame - T.start(beat.id)) / 50, dur = T.dur(beat.id) / 50;
  const props = (id: string, tt: number): SceneProps => ({t: tt, dur: T.dur(id) / 50, cx, frame, total: T.total, webcam});
  const Scene = SCENES[beat.id], hand = HAND[beat.id];
  const cur = <Scene {...props(beat.id, t)} />;
  let body: React.ReactNode = cur;
  if (next && hand.d > 0 && t > dur - hand.d) {
    const Next = SCENES[next.id];
    if (hand.type === 'split') body = (<><Next {...props(next.id, t - dur)} /><Split p={prog(t, dur - hand.d, dur)} angle={hand.angle ?? 62} cx={cx}>{cur}</Split></>);
    if (hand.type === 'under') body = (<><Next {...props(next.id, t - dur)} />{cur}</>);
  }
  if (hand.type === 'light') body = (<>{cur}<Bloom a={inOut(prog(t, dur - hand.d, dur))} cx={cx} /></>);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.ink}}>
      {body}
      <FilmGrain strength={0.55} />
    </AbsoluteFill>
  );
};
