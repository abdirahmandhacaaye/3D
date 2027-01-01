import React from 'react';
import {Composition} from 'remotion';
import {Video as Fantasy} from './fantasy-realm-3d/Video';
import {DURATION_SEC as FR_SEC, FPS as FR_FPS} from './fantasy-realm-3d/config';
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Fantasy" component={Fantasy} durationInFrames={Math.round(FR_SEC * FR_FPS)} fps={FR_FPS} width={1920} height={1080} defaultProps={{webcam: false}} />
  </>
);
