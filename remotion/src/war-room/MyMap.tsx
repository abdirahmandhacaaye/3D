import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {getLayout} from './kit/layout';
import {makeTimeline} from './kit/timeline';
import {C, EASE, clamp01, mix, prog} from './kit/theme';
import {CITIES, proj} from './kit/geo';
import {arcLengths, spline, type P} from './kit/path';
import {mixCam, push, view, type Cam} from './kit/camera';
import {FilmGate, FilmOverlay} from './kit/Film';
import {MapLabels, MapLayer, SeaBackground} from './kit/MapLayer';
import {CampaignArrow} from './kit/Arrow';
import {CornerShade} from './kit/Type';
import {ChapterCard} from './scenes/ChapterCard';
export const BEATS = [{id: 'open', sec: 5}, {id: 'map', sec: 5}, {id: 'advance', sec: 6}];
// A route = a smooth spline through real places (lon/lat -> map px); arrows and units follow it by fraction 0..1.
const ll = (c: {lon: number; lat: number}): P => proj(c.lon, c.lat);
const ROUTE = spline([proj(22.3, 54.72), ll(CITIES.kovno), ll(CITIES.vilna), ll(CITIES.vitebsk), ll(CITIES.smolensk)], 48);
const ROUTE_L = arcLengths(ROUTE);
type Stage = {to: Cam; at: number; len: number; lin?: boolean};
// Camera inside a beat: sequential moves (seconds from the beat start); eased glides, linear slow pushes.
const stageCam = (from: Cam, stages: Stage[], sec: number): Cam => {
  let cur = from;
  for (const s of stages) {
    const p = clamp01((sec - s.at) / Math.max(0.001, s.len));
    if (p <= 0) return cur;
    if (p < 1) return mixCam(cur, s.to, s.lin ? p : EASE(p));
    cur = s.to;
  }
  return cur;
};
export const MyMap: React.FC<{webcam?: boolean}> = ({webcam = false}) => {
  const frame = useCurrentFrame();
  const {cx} = getLayout(webcam);
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const lt = (id: string) => frame - T.start(id);
  const sec = (id: string) => lt(id) / 50;
  const room = view(17.5, 52.3, 0.5), river = view(24.5, 54.8, 1.25), east = view(28.4, 55.05, 1.0);
  const cam =
    frame < T.end('open') ? room
    : frame < T.end('map') ? stageCam(room, [{to: river, at: 0.2, len: 2.8}], sec('map'))
    : stageCam(river, [{to: east, at: 0, len: 2.6}, {to: push(east, 1.04), at: 2.6, len: 3.4, lin: true}], sec('advance'));
  const pArrow = prog(lt('advance'), 0.4 * 50, 4.6 * 50);      // 0..1 of the route, steady
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <FilmGate frame={frame} loopFrames={T.total}>
        <SeaBackground />
        <MapLayer cam={cam} cx={cx} id="map" />
        <MapLabels cam={cam} cx={cx} opacity={1} webcam={webcam} />
        <CampaignArrow id="adv" pts={ROUTE} lens={ROUTE_L} to={pArrow} cam={cam} cx={cx}
          width={(s) => mix(30, 17, s)} fill={C.red} edge={C.redEdge} />
      </FilmGate>
      <CornerShade opacity={1} />
      {/* pins (CityPin), units (UnitBox), DateSlate, scene titles here ... */}
      {frame < T.end('open') ? <ChapterCard t={lt('open')} dur={T.dur('open')} fps={50} cx={cx} webcam={webcam} /> : null}
      <FilmOverlay frame={frame} dust={0.26} grain={0.085} flicker={0.02} />
    </AbsoluteFill>
  );
};
