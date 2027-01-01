import React from 'react';
import {Composition} from 'remotion';
import {MyVideo as Stickman, BEATS as SM_BEATS} from './stickman/MyVideo';
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Stickman" component={Stickman} durationInFrames={Math.round(SM_BEATS.reduce((a, b) => a + b.sec, 0) * 50)} fps={50} width={1920} height={1080} defaultProps={{webcam: false}} />
  </>
);
