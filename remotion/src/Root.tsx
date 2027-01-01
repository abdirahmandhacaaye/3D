import React from 'react';
import {Composition} from 'remotion';
import {Episode, BEATS} from './cutout-comedy/Episode';
import {makeTimeline} from './cutout-comedy/kit/timeline';
import {Video as PaperDesk} from './paper-desk/Video';
import {TOTAL_FRAMES as PD_TOTAL, FPS as PD_FPS} from './paper-desk/config';
import {Video as CaseFile} from './case-file-3d/Video';
import {DURATION_SEC as CF_SEC, FPS as CF_FPS} from './case-file-3d/config';
import {MyVideo as DeepSpace, DS_BEATS} from './deep-space/MyVideo';
import {MyVideo as Stickman, BEATS as SM_BEATS} from './stickman/MyVideo';
import {Video as Fantasy} from './fantasy-realm-3d/Video';
import {DURATION_SEC as FR_SEC, FPS as FR_FPS} from './fantasy-realm-3d/config';
import {MyVideo as IsoWorld, BEATS as IW_BEATS} from './iso-world/MyVideo';
import {MyVideo as AcidLab, BEATS as AL_BEATS} from './acid-lab/MyVideo';
import {MyVideo as VhsRetro, BEATS as VR_BEATS} from './vhs-retro/MyVideo';
import {MyVideo as Anime, BEATS as AI_BEATS} from './anime-impact/MyVideo';
import {MyMap as WarRoom, BEATS as WR_BEATS} from './war-room/MyMap';
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="CutoutTest" component={Episode} width={1920} height={1080} fps={50} durationInFrames={makeTimeline(BEATS, 50).total} defaultProps={{webcam: false}} />
    <Composition id="PaperDesk" component={PaperDesk} durationInFrames={PD_TOTAL} fps={PD_FPS} width={1920} height={1080} />
    <Composition id="CaseFile" component={CaseFile} durationInFrames={Math.round(CF_SEC * CF_FPS)} fps={CF_FPS} width={1920} height={1080} defaultProps={{webcam: false}} />
    <Composition id="DeepSpace" component={DeepSpace} durationInFrames={Math.round(DS_BEATS.reduce((a, b) => a + b.sec, 0) * 50)} fps={50} width={1920} height={1080} defaultProps={{webcam: false}} />
    <Composition id="Stickman" component={Stickman} durationInFrames={Math.round(SM_BEATS.reduce((a, b) => a + b.sec, 0) * 50)} fps={50} width={1920} height={1080} defaultProps={{webcam: false}} />
    <Composition id="Fantasy" component={Fantasy} durationInFrames={Math.round(FR_SEC * FR_FPS)} fps={FR_FPS} width={1920} height={1080} defaultProps={{webcam: false}} />
    <Composition id="IsoWorld" component={IsoWorld} durationInFrames={Math.round(IW_BEATS.reduce((a, b) => a + b.sec, 0) * 50)} fps={50} width={1920} height={1080} defaultProps={{webcam: false}} />
    <Composition id="AcidLab" component={AcidLab} durationInFrames={Math.round(AL_BEATS.reduce((a, b) => a + b.sec, 0) * 50)} fps={50} width={1920} height={1080} defaultProps={{webcam: false}} />
    <Composition id="VhsRetro" component={VhsRetro} durationInFrames={Math.round(VR_BEATS.reduce((a, b) => a + b.sec, 0) * 50)} fps={50} width={1920} height={1080} defaultProps={{webcam: false}} />
    <Composition id="AnimeImpact" component={Anime} durationInFrames={Math.round(AI_BEATS.reduce((a, b) => a + b.sec, 0) * 50)} fps={50} width={1920} height={1080} defaultProps={{webcam: false}} />
    <Composition id="WarRoom" component={WarRoom} durationInFrames={Math.round(WR_BEATS.reduce((a, b) => a + b.sec, 0) * 50)} fps={50} width={1920} height={1080} defaultProps={{webcam: false}} />
  </>
);
