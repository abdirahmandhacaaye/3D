import React from 'react';
import {AbsoluteFill} from 'remotion';
import {NeonText} from '../kit/Neon';
import {SynthWorld} from '../kit/Synth';
import {C} from '../kit/theme';
import {SceneProps} from '../kit/scene';

export const NeonNights: React.FC<SceneProps & {worldSec: number}> = ({t, dur, cx, webcam, fps, worldSec}) => {
  const s = (x: number) => x * fps;
  const k = webcam ? 0.84 : 1;
  return (
    <AbsoluteFill>
      <SynthWorld sec={worldSec} cx={cx} />
      <div style={{position: 'absolute', left: cx - 960, width: 1920, top: 150 + (1 - k) * 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 * k}}>
        <NeonText text="RETRO" t={t} inAt={s(0.35)} outAt={dur - 1} color={C.magenta} core="#FFC2E0" size={176 * k} seed="rn1" />
        <NeonText text="NIGHTS" t={t} inAt={s(0.9)} outAt={dur - 1} color={C.cyan} core="#D4FFFF" size={156 * k} seed="rn2" />
      </div>
    </AbsoluteFill>
  );
};
