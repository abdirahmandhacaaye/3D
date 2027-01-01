import React from 'react';
import {Hairline, SpacedTitle} from '../kit/Type';
import {C, OSWALD, SERIF} from '../kit/theme';

/** Chapter card: CHAPTER III, then THE ROAD TO / MOSCOW with tracking that tightens, a gold hairline and an italic line. */
export const ChapterCard: React.FC<{t: number; dur: number; fps: number; cx: number; webcam: boolean}> = ({t, dur, fps, cx, webcam}) => {
  const s = (x: number) => x * fps;
  const out = dur - s(0.15);
  return (
    <div style={{position: 'absolute', left: cx - 960, width: 1920, top: 268, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <SpacedTitle text="CHAPTER III" t={t} inAt={s(0.3)} outAt={out} size={40} fps={fps} font={OSWALD} weight={500} color={C.gold} from={0.6} to={0.34} />
      <div style={{height: 34}} />
      <SpacedTitle text="THE ROAD TO" t={t} inAt={s(0.7)} outAt={out} size={64} fps={fps} from={0.3} to={0.1} />
      <div style={{height: 10}} />
      <SpacedTitle text="MOSCOW" t={t} inAt={s(0.95)} outAt={out} size={webcam ? 190 : 210} fps={fps} />
      <div style={{height: 26}} />
      <Hairline t={t} inAt={s(1.6)} outAt={out} width={560} fps={fps} />
      <div style={{height: 22}} />
      <SpacedTitle text="Napoleon's invasion of Russia, 1812" t={t} inAt={s(2.2)} outAt={out} size={48} fps={fps} font={SERIF} weight={600} italic from={0.08} to={0.02} color="#E4D9BF" />
    </div>
  );
};
