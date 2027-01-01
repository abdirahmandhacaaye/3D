// Vérification de chaque pièce du kit (une image par pièce).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from './kit/theme';
import {Sky, cloudColors} from './kit/Sky';
import {Eye} from './kit/Eye';
import {Hero, HeroDefs, runPose, standPose} from './kit/Hero';
import {slashPose} from './kit/ImpactFrame';
import {SpeedLines, Streaks, ZoomGhosts} from './kit/SpeedLines';
import {Balloon, ImpactStar, Panel, ToneDefs} from './kit/Manga';
import {Label, SlamText, Subtitle} from './kit/text';
import {CloudWall, Petals} from './kit/Ambient';
import {Bloom, Split} from './kit/Transitions';
import {FilmGrain} from './kit/Grain';
const F: React.CSSProperties = {position: 'absolute', inset: 0};
export const Verif: React.FC<{k: number}> = ({k}) => {
  const frame = useCurrentFrame(), t = frame / 50, total = 500, cx = 960;
  let body: React.ReactNode = null;
  if (k === 0) body = (
    <AbsoluteFill style={{background: C.paper}}>
      <svg width={1920} height={1080} style={F}>
        <ToneDefs />
        <Panel id="p1" poly={[[20, 20], [1000, 20], [960, 520], [20, 540]]} bg="url(#tone-l)"><HeroDefs /><Hero pose={standPose(t)} x={520} y={560} s={0.5} /></Panel>
        <Panel id="p2" poly={[[1020, 20], [1900, 20], [1900, 500], [980, 520]]}><Eye id="m" x={1440} y={270} s={0.9} open={1} mono /></Panel>
        <Panel id="p3" poly={[[20, 560], [958, 540], [920, 1060], [20, 1060]]} bg={C.red}><ImpactStar x={480} y={800} r={220} /></Panel>
        <Panel id="p4" poly={[[978, 540], [1900, 520], [1900, 1060], [940, 1060]]}><Balloon x={1420} y={760} rx={300} ry={130} tail={[1300, 960]} text={['Enfin…', 'un vrai disciple.']} /></Panel>
      </svg>
    </AbsoluteFill>);
  if (k === 1) body = (
    <AbsoluteFill style={{background: C.sky}}>
      <Streaks frame={frame} speed={40} opacity={0.7} />
      <svg width={1920} height={1080} style={F}><HeroDefs /><Hero pose={runPose(t)} x={cx} y={900} s={1.1} /></svg>
      <Streaks frame={frame} speed={80} seed="b" count={14} />
    </AbsoluteFill>);
  if (k === 2) body = (
    <AbsoluteFill style={{background: C.red}}>
      <svg width={1920} height={1080} style={F}><SpeedLines cx={cx} cy={540} inner={300} frame={frame} /></svg>
      <ZoomGhosts v={0.3} cx={cx} cy={540}>{(s) => <svg width={1920} height={1080} style={{...F, transform: `scale(${s})`}}><HeroDefs /><Hero pose={slashPose()} x={cx} y={900} s={1.1} /></svg>}</ZoomGhosts>
    </AbsoluteFill>);
  if (k === 3) body = (<><Sky frame={frame} total={total} dusk={1} /><Split p={0.45} angle={62} cx={cx}><Sky frame={frame} total={total} /><SlamText text="AVANT" t={1} x={cx} y={560} size={200} /></Split></>);
  if (k === 4) body = (<><Sky frame={frame} total={total} /><Bloom a={0.6} cx={cx} /></>);
  if (k === 5) body = (<><Sky frame={frame} total={total} dusk={1} /><svg width={1920} height={1080} style={F}><CloudWall x={200} w={3600} col={cloudColors(0.5)} /></svg></>);
  if (k === 6) body = (
    <AbsoluteFill style={{background: C.yellow}}>
      <svg width={1920} height={1080} style={F}><Label text="TOP 3" x={cx} y={200} size={120} color={C.red} stroke={C.ink} strokeW={6} /><Label text="EXEMPLE" x={cx} y={300} size={44} /></svg>
    </AbsoluteFill>);
  if (k === 7) body = (<><Sky frame={frame} total={total} dusk={1} /><Petals t={t} /><Subtitle text="Chaque histoire finit quelque part." t={2} x={cx} y={900} /></>);
  return <AbsoluteFill style={{overflow: 'hidden', background: C.ink}}>{body}<FilmGrain strength={0.55} /></AbsoluteFill>;
};
