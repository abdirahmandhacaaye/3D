import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {getLayout} from './kit/layout';
import {makeTimeline} from './kit/timeline';
import type {SceneProps} from './kit/scene';
import {CrtGlass, Snow, Tape} from './kit/Vhs';
import {VcrScreen} from './scenes/VcrScreen';
import {NeonNights} from './scenes/Neon';
import {TapeBox} from './scenes/TapeBox';
export const BEATS = [{id: 'open', sec: 3.5}, {id: 'neon', sec: 4.5}, {id: 'tape', sec: 5}];
export const MyVideo: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const {cx} = getLayout(webcam);
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const beat = BEATS.find((b) => frame >= T.start(b.id) && frame < T.end(b.id)) ?? BEATS[0];
  const t = frame - T.start(beat.id);
  const clockOn = frame % 60 < 40; // the 12:00 blink; for a looping video, count from the last blue screen instead
  const p: SceneProps = {t, dur: T.dur(beat.id), cx, webcam, frame, fps: 50};
  // one gliding world: pass the seconds since the first synthwave beat, not since this beat
  const worldSec = (T.start(beat.id) - T.start('neon') + t) / 50;
  let scene: React.ReactNode =
    beat.id === 'open' ? <VcrScreen label="PLAY" icon="play" cx={cx} clockOn={clockOn} />
    : beat.id === 'neon' ? <NeonNights {...p} worldSec={worldSec} />
    : <TapeBox {...p} worldSec={worldSec} />;
  if (beat.id === 'surf' && t < 6) scene = <Snow frame={frame} />;          // channel change
  const warp = beat.id === 'timeline' && t < 6 ? 0.8 * (1 - t / 6) : 0;     // tracking glitch
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Tape frame={frame} warp={warp}>{scene}</Tape>
      <CrtGlass frame={frame} />
    </AbsoluteFill>
  );
};
