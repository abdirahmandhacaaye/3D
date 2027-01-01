// src/Video.tsx
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {BEATS, CAM, FPS} from './config';
import {CameraRig, Desk, Grain, KitDefs, LayoutCtx, layoutFor, Light} from './kit/desk';
import {cameraAt, cameraLife} from './kit/motion';
import {C, useFontsReady} from './kit/theme';
import {ListPaper} from './scenes/List';
import {TitlePaper, TitleTools} from './scenes/Title';

export const Video: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const ready = useFontsReady();
  const t = frame / FPS;
  const cam = cameraAt(t, BEATS, CAM);
  const a = cameraAt(t - 0.5 / FPS, BEATS, CAM), b = cameraAt(t + 0.5 / FPS, BEATS, CAM); // velocity -> motion blur
  const life = cameraLife(t, BEATS, CAM); // the slow push-in and drift while the camera rests
  return (
    <LayoutCtx.Provider value={layoutFor(webcam)}>
      <AbsoluteFill style={{backgroundColor: C.oak}}>
        <KitDefs />
        <CameraRig cam={cam} vel={{x: b.x - a.x, y: b.y - a.y}} zoom={life.zoom} dy={life.dy} tools={ready && <TitleTools frame={frame} />}>
          <Desk x={-1600} y={-1100} w={6000} h={3400} photo={staticFile('paper-desk/desk-oak.jpg')} tile={[3520, 2160]} />
          {/* desk objects (mug, plant, clips) go here, BEFORE the paper, so paper passes over them */}
          {ready && (
            <>
              <TitlePaper frame={frame} />
              <ListPaper frame={frame} />
            </>
          )}
        </CameraRig>
        <Light />
        <Grain frame={frame} />
      </AbsoluteFill>
    </LayoutCtx.Provider>
  );
};
// Root.tsx: <Composition id="PaperDesk" component={Video} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
