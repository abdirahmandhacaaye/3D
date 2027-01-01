import React from 'react';
import {Composition} from 'remotion';
import {MyVideo as Anime, BEATS as AI_BEATS} from './anime-impact/MyVideo';
import {Verif} from './anime-impact/Verif';
import {Episode as Clin, BEATS as CLIN_BEATS} from './anime-impact/clin/Episode';
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="AnimeImpact" component={Anime} durationInFrames={Math.round(AI_BEATS.reduce((a, b) => a + b.sec, 0) * 50)} fps={50} width={1920} height={1080} defaultProps={{webcam: false}} />
    <Composition id="Verif" component={Verif} durationInFrames={500} fps={50} width={1920} height={1080} defaultProps={{k: 0}} />
    <Composition id="Clin" component={Clin} durationInFrames={Math.round(CLIN_BEATS.reduce((a, b) => a + b.sec, 0) * 50)} fps={50} width={1920} height={1080} />
  </>
);
