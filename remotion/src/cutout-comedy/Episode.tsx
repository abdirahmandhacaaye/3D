import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {getLayout} from './kit/layout';
import {makeTimeline} from './kit/timeline';
import {onFours} from './kit/theme';
import {PaperDefs} from './kit/paper';
import {Lamp, FilmGrain} from './kit/Grain';
import {TwoShot} from './scenes/TwoShot';
export const BEATS = [{id: 'talk', sec: 5}];
export const Episode: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const {cx, maxW} = getLayout(webcam);
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const sf = onFours(frame);
  return (
    <AbsoluteFill style={{background: '#2A1F17', overflow: 'hidden'}}>
      <PaperDefs />
      <TwoShot frame={frame} sf={sf} t0={T.start('talk')} dur={T.dur('talk')} cx={cx} maxW={maxW} />
      <Lamp cx={cx} />
      <FilmGrain />
    </AbsoluteFill>
  );
};
