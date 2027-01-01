// « Le clin d'œil interdit », épisode 1 (~3 min, 1920x1080, 50 i/s). Construit avec le kit Anime Impact.
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import EP from './ep.json';
import {makeTimeline} from '../kit/timeline';
import {BODY, C, clamp01, in3, inOut, lerp, onTwos, out3, outExpo, prog, shakeAt} from '../kit/theme';
/** progression de 0 à 1 qui commence à a et dure d secondes */
const pd = (x: number, a: number, d: number) => prog(x, a, a + d);
import {Sky, cloudColors} from '../kit/Sky';
import {Eye} from '../kit/Eye';
import {Hero, HeroDefs, runPose, standPose} from '../kit/Hero';
import {ImpactFrame} from '../kit/ImpactFrame';
import {SpeedLines, Streaks, ZoomGhosts} from '../kit/SpeedLines';
import {Balloon, ImpactStar, Panel, ToneDefs} from '../kit/Manga';
import {Label, SlamText, Sfx, Subtitle} from '../kit/text';
import {CloudWall, Petals} from '../kit/Ambient';
import {Bloom, Split} from '../kit/Transitions';
import {FilmGrain} from '../kit/Grain';
import {Crow, Dojo, Master, Speck, Student, StudentHead, Waterfall} from './cast';

type SP = {t: number; dur: number; cx: number; frame: number; total: number};
type V = [number, number];
const FULL: React.CSSProperties = {position: 'absolute', inset: 0};
const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg width={1920} height={1080} style={{...FULL, ...style}}>{children}</svg>
);
const shake = (t: number, hits: number[]) => {
  const [x, y] = shakeAt(t, hits);
  return {transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`};
};
const DARK = 'radial-gradient(ellipse at 50% 45%, #3B2A63 0%, #1A1430 70%, #0E0E14 100%)';

// 1. Titre : ciel, carte ÉPISODE 1, le titre claque.
const Open: React.FC<SP> = ({t, dur, cx, frame, total}) => {
  const card = outExpo(pd(t, 0.45, 0.9)), lift = inOut(pd(t, 1.55, 1.9)) * 120;
  return (
    <AbsoluteFill style={shake(t, [1.55, 2.25])}>
      <Sky frame={frame} total={total} camX={t * 14} />
      <Svg>
        {t > 1.55 && <SpeedLines cx={cx} cy={520} inner={330} frame={frame} color={C.white} opacity={Math.max(0, 1 - (t - 1.55) / 1.1)} />}
        <g transform={`translate(${lerp(-700, 0, card)} ${-lift}) skewX(-8)`} opacity={t < 0.45 ? 0 : 1}>
          <rect x={cx - 250 + 10} y={238 + 10} width={500} height={120} fill={C.ink} />
          <rect x={cx - 250} y={238} width={500} height={120} fill={C.white} />
          <rect x={cx - 250} y={238} width={22} height={120} fill={C.red} />
          <Label text="第1話 · ÉPISODE 1" x={cx + 10} y={315} size={50} />
        </g>
      </Svg>
      <SlamText text="LE CLIN D'ŒIL" t={t - 1.55} out={t - (dur - 0.7)} x={cx} y={520} size={130} />
      <SlamText text="INTERDIT" t={t - 2.25} out={t - (dur - 0.7)} x={cx} y={680} size={150} fill={C.yellow} />
    </AbsoluteFill>
  );
};

// 2. Page manga : le dojo, l'œil du maître, バン, le maître de dos.
const MangaPage: React.FC<SP> = ({t, frame}) => {
  const k = (i: number) => outExpo(pd(t, 0.2 + i * 0.34, 0.6));
  const push = 1 + 0.035 * clamp01(t / 12);
  const off: V[] = [[-1400, 0], [0, -900], [0, 900], [1400, 0]];
  const d = (i: number): {dx: number; dy: number} => ({dx: off[i][0] * (1 - k(i)), dy: off[i][1] * (1 - k(i))});
  return (
    <AbsoluteFill style={{background: C.paper, transform: `scale(${push})`}}>
      <Svg>
        <ToneDefs />
        <HeroDefs />
        <Panel id="m1" poly={[[24, 24], [1090, 24], [1050, 560], [24, 580]]} bg="url(#tone-l)" {...d(0)}>
          <Dojo x={560 } y={600 } s={0.85} rim={C.white} />
        </Panel>
        <Panel id="m2" poly={[[1110, 24], [1896, 24], [1896, 540], [1070, 558]]} {...d(1)}>
          <Eye id="me" x={1490 } y={290 } s={0.95} open={1} mono />
        </Panel>
        <Panel id="m3" poly={[[24, 600], [1048, 580], [1010, 1056], [24, 1056]]} bg={C.red} {...d(2)}>
          <ImpactStar x={520 } y={820 } r={230} />
          {t > 1.4 && <Label text="300 ANS" x={520 } y={845 } size={70} />}
        </Panel>
        <Panel id="m4" poly={[[1068, 578], [1896, 560], [1896, 1056], [1030, 1056]]} bg="url(#tone-m)" {...d(3)}>
          <Master x={1460 } y={1120 } s={0.95} t={t} rim={C.white} />
        </Panel>
      </Svg>
      <Sfx chars="バン" t={t - 1.4} x={760} y={690} size={140} fill={C.yellow} frame={frame} rot={-12} />
    </AbsoluteFill>
  );
};

// 3. Les élèves tiennent : trois yeux qui tremblent, des larmes.
const Eyes: React.FC<SP> = ({t, frame}) => {
  const ft = onTwos(frame) / 50;
  const xs = [380, 960, 1540];
  return (
    <AbsoluteFill style={{background: DARK}}>
      <Svg>
        {xs.map((x, i) => {
          const j: V = [Math.sin(ft * 40 + i) * 4, Math.cos(ft * 37 + i * 2) * 3];
          const tear = (ft * 0.9 + i * 0.33) % 1;
          return (
            <g key={i}>
              <Eye id={`e${i}`} x={x} y={470} s={0.5} open={0.9} pupil={0.75} jitter={j} brow={0.6} />
              {[0, 1, 2].map((q) => {
                const u = (tear + q / 3) % 1;
                return <ellipse key={q} cx={x + 40 + Math.sin(q) * 10} cy={590 + u * 420} rx={14} ry={22} fill="#7FD3FF" opacity={1 - u * 0.6} />;
              })}
            </g>
          );
        })}
      </Svg>
      <Sfx chars="ゴゴゴ" t={t - 2.2} x={1600} y={200} size={110} fill={C.white} stroke={C.ink} frame={frame} />
    </AbsoluteFill>
  );
};

// 4. Le corbeau s'endort les yeux ouverts, puis tombe du toit.
const CrowShot: React.FC<SP> = ({t, frame, total, cx}) => {
  const fall = in3(clamp01((t - 7.6) / 1.2));
  const zz = ['Z', 'z', 'Z'];
  return (
    <AbsoluteFill>
      <Sky frame={frame} total={total} camY={-40} flare={0.6} />
      <Svg>
        {/* le bord du toit recourbé */}
        <path d="M-40 760 L900 700 L1500 650 L1990 560 L1990 1120 L-40 1120 Z" fill={C.ink} />
        <path d="M-40 760 L900 700 L1500 650 L1990 560" stroke={C.rim} strokeWidth={8} fill="none" />
        <Crow x={cx + 80 + fall * 200} y={660 + fall * 700} s={1.6} t={t} rot={fall * 80} />
        {t < 7.6 && zz.map((z, i) => {
          const u = ((t * 0.5 + i / 3) % 1);
          return <text key={i} x={cx + 200 + u * 120} y={420 - u * 160} fontSize={60 + 20 * i} fontFamily="Dela Gothic One" fill={C.white} stroke={C.ink} strokeWidth={6} paintOrder="stroke" opacity={1 - u}>{z}</text>;
        })}
      </Svg>
    </AbsoluteFill>
  );
};

// 5. Fiche du maître : les barres se remplissent, puis le chiffre claque.
const Stat: React.FC<SP> = ({t, frame, cx}) => {
  const slide = outExpo(pd(t, 0, 0.7));
  const rows = [{n: 'REGARD', v: 100, at: 2.6}, {n: 'PATIENCE', v: 100, at: 3.6}, {n: 'CLIGNEMENTS', v: 0, at: 4.6}];
  return (
    <AbsoluteFill style={{background: DARK}}>
      <Svg>
        <HeroDefs />
        <g transform={`translate(${lerp(-600, 0, slide)} 0)`}>
          <Master x={430} y={1380} s={2.1} t={t} rim={C.rim} />
        </g>
        <g transform={`translate(${lerp(900, 0, outExpo(pd(t, 0.6, 0.7)))} 0) skewX(-6)`}>
          <rect x={900 + 14} y={330 + 14} width={860} height={560} fill={C.red} />
          <rect x={900} y={330} width={860} height={560} fill={C.white} />
          {rows.map((r, i) => {
            const p = out3(pd(t, r.at, 0.55));
            const y = 470 + i * 140;
            return (
              <g key={i}>
                <Label text={r.n} x={960} y={y} size={44} anchor="start" />
                <rect x={960} y={y + 20} width={640} height={34} fill="#E6E6EE" />
                <rect x={960} y={y + 20} width={640 * (r.v / 100) * p} height={34} fill={r.v ? C.red : C.ink} />
                {t > r.at + 0.55 && <Label text={String(r.v)} x={1680} y={y + 50} size={r.v ? 64 : 90} color={r.v ? C.ink : C.red} />}
              </g>
            );
          })}
          <Label text="FICHE POUR RIRE" x={1640} y={870} size={32} color="#8A8A99" />
        </g>
      </Svg>
      <SlamText text="MAÎTRE KÔRO" t={t - 1.6} x={1330} y={250} size={110} />
    </AbsoluteFill>
  );
};

// 6. TOP 3 : soleil qui tourne sur jaune, 3 cartes qui claquent, la n°1 avec l'image choc.
const Card: React.FC<{x: number; y: number; s: number; rank: number; name: string; time: string; hair: number; gag: 'sourcils' | 'etoiles' | 'eternue'; t: number; color: string}> = ({x, y, s, rank, name, time, hair, gag, t, color}) => {
  if (t < 0) return null;
  const f = t * 50, sc = f < 3 ? 1 + 0.4 * Math.pow(1 - f / 3, 2) : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * sc}) rotate(${rank === 1 ? 0 : rank === 2 ? -3 : 3})`}>
      <rect x={-220 + 14} y={-300 + 14} width={440} height={600} fill={C.ink} />
      <rect x={-220} y={-300} width={440} height={600} fill={C.white} stroke={C.ink} strokeWidth={8} />
      <rect x={-220} y={-300} width={440} height={110} fill={color} />
      <Label text={`N°${rank}`} x={0} y={-222} size={72} color={C.white} stroke={C.ink} strokeW={10} />
      <rect x={-190} y={-170} width={380} height={270} fill="#DDEBFA" />
      <StudentHead x={0} y={-10} s={0.95} hair={hair} gag={gag} t={t} />
      <Label text={name} x={0} y={170} size={62} />
      <Label text={time} x={0} y={250} size={56} color={C.red} />
    </g>
  );
};
const Rank: React.FC<SP> = ({t, frame, cx}) => {
  const rot = (frame * 0.2) % 30;
  const inv = t >= 16 && t < 16.04; // 2 images d'image choc sur la n°1
  if (inv) return <ImpactFrame cx={cx} cy={540} seed="r1" />;
  return (
    <AbsoluteFill style={{background: C.yellow, ...shake(t, [0.2, 3.5, 10, 16.05])}}>
      <Svg>
        <g transform={`translate(${cx} 560) rotate(${rot})`}>
          {Array.from({length: 12}, (_, i) => <path key={i} d={`M0 0 L${(Math.cos((i * 30 * Math.PI) / 180) * 1600).toFixed(0)} ${(Math.sin((i * 30 * Math.PI) / 180) * 1600).toFixed(0)} L${(Math.cos(((i * 30 + 14) * Math.PI) / 180) * 1600).toFixed(0)} ${(Math.sin(((i * 30 + 14) * Math.PI) / 180) * 1600).toFixed(0)} Z`} fill="#FFD21F" />)}
        </g>
        <Card x={1490} y={600} s={0.8} rank={3} name="RINA" time="4 SECONDES" hair={0} gag="sourcils" t={t - 3.5} color={C.iris} />
        <Card x={430} y={600} s={0.8} rank={2} name="BOSCO" time="8 SECONDES" hair={2} gag="etoiles" t={t - 10} color="#4FB3FF" />
        <Card x={cx} y={570} s={0.9} rank={1} name="TAÏGA" time="12 SECONDES" hair={1} gag="eternue" t={t - 16.05} color={C.red} />
        {t > 16.05 && t < 17.2 && <SpeedLines cx={cx} cy={560} inner={420} frame={frame} opacity={1 - (t - 16.05) / 1.15} />}
      </Svg>
      <SlamText text="TOP 3" t={t - 0.2} x={cx} y={150} size={120} />
      {t > 19.2 && <Sfx chars="ATCHOUM" t={t - 19.2} x={cx + 300} y={880} size={80} fill={C.white} frame={frame} />}
    </AbsoluteFill>
  );
};

// 7. Abdi monte les mille marches en courant.
const Sprint: React.FC<SP> = ({t, frame, cx, total}) => {
  const ft = onTwos(frame) / 50;
  const step = (ft * 420) % 120;
  return (
    <AbsoluteFill>
      <Sky frame={frame} total={total} camY={80} flare={0.4} />
      <Streaks frame={frame} speed={30} opacity={0.5} />
      <Svg>
        <HeroDefs />
        {/* escalier en diagonale qui défile */}
        <g fill={C.ink}>
          {Array.from({length: 24}, (_, i) => {
            const x = -200 + i * 120 - step, y = 1100 - (i * 120 - step) * 0.42;
            return <rect key={i} x={x} y={y} width={122} height={900} />;
          })}
        </g>
        {[2, 1].map((k) => <g key={k} opacity={0.18 * (3 - k)}><Hero pose={runPose(ft - k * 0.06)} x={cx - 80 - k * 60} y={810 + k * 25} s={0.95} /></g>)}
        <Hero pose={runPose(ft)} x={cx - 80} y={810} s={0.95} rim={C.rim} light={[1, -0.5]} />
      </Svg>
      <Streaks frame={frame} speed={70} seed="av" count={12} opacity={0.8} />
    </AbsoluteFill>
  );
};

// 8. Abdi arrive en haut, face au maître. Le vent dans le manteau.
const Arrive: React.FC<SP> = ({t, frame, total, cx}) => (
  <AbsoluteFill>
    <Sky frame={frame} total={total} flare={0.8} />
    <Svg>
      <HeroDefs />
      <path d="M-40 900 Q960 840 1960 900 L1960 1120 L-40 1120 Z" fill={C.ink} />
      <Master x={560} y={880} s={0.55} t={t} rim={C.rim} />
      <Hero pose={standPose(t, 2)} x={cx + 420} y={1180} s={1.35} rim={C.rim} light={[-1, -0.4]} />
    </Svg>
    <Petals t={t} n={10} opacity={0.6} speed={1.6} />
  </AbsoluteFill>
);

// 9. Face-à-face : la cascade s'arrête net en l'air.
const Face: React.FC<SP> = ({t, frame, total, cx}) => {
  const push = 1 + 0.05 * clamp01(t / 10);
  return (
    <AbsoluteFill style={{transform: `scale(${push})`}}>
      <Sky frame={frame} total={total} flare={0.5} clouds={0.8} />
      <Svg>
        <HeroDefs />
        <Waterfall x={cx} y0={120} y1={860} w={200} t={t} frozenAt={1.0} />
        <path d="M-40 880 Q960 850 1960 880 L1960 1120 L-40 1120 Z" fill={C.ink} />
        <Master x={520} y={900} s={0.85} t={t} rim={C.rim} />
        <Hero pose={standPose(t, 0.2)} x={1420} y={900} s={0.85} rim={C.rim} />
      </Svg>
      {t > 1.0 && <Sfx chars="SILENCE" gap={0.72} t={t - 1.2} x={cx - 300} y={170} size={90} fill={C.white} frame={frame} rot={-4} />}
    </AbsoluteFill>
  );
};

// 10. Duel de regards : gros plans alternés.
const Duel: React.FC<SP> = ({t, frame, cx}) => {
  const k = Math.floor(t / 1.25) % 2;
  const ft = onTwos(frame) / 50;
  const j: V = [Math.sin(ft * 50) * (k ? 1 : 3), Math.cos(ft * 43) * 2];
  return (
    <AbsoluteFill style={{background: k ? C.paper : DARK}}>
      <Svg>
        <ToneDefs />
        {k ? <rect x={0} y={0} width={1920} height={1080} fill="url(#tone-l)" opacity={0.6} /> : null}
        <SpeedLines cx={cx} cy={540} inner={560} frame={frame} color={k ? C.ink : C.white} opacity={0.5} />
        <Eye id={`d${k}`} x={cx} y={560} s={1.5} open={1} mono={k === 1} pupil={k ? 0.6 : 0.8} jitter={j} />
      </Svg>
      <Sfx chars="ゴゴゴ" t={t - 0.8} x={1650} y={230} size={110} fill={k ? C.ink : C.white} stroke={k ? C.white : C.ink} frame={frame} />
    </AbsoluteFill>
  );
};

// 11. Une poussière approche, au ralenti. Battements de cœur.
const Dust: React.FC<SP> = ({t, cx}) => {
  const u = clamp01(t / 7.6);
  const sx = lerp(1850, cx + 60, inOut(u)), sy = lerp(160, 520, inOut(u)) + Math.sin(t * 1.4) * 30;
  const pupil = t > 6.6 ? 0.42 : 0.8;
  const j: V = t > 6.6 ? [Math.sin(t * 90) * 3, 0] : [0, 0];
  return (
    <AbsoluteFill style={{background: DARK}}>
      <Svg>
        <Eye id="dust" x={cx} y={600} s={1.9} open={1} pupil={pupil} jitter={j} />
        <Speck x={sx} y={sy} r={14 + 20 * u} t={t} />
      </Svg>
      <Petals t={t * 0.2} n={8} opacity={0.5} speed={0.3} />
    </AbsoluteFill>
  );
};

// 12. Il cligne. BAN ! Image choc, le ciel se fend en deux.
const Hit: React.FC<SP> = ({t, cx, frame}) => {
  if (t < 0.5) {
    const o = t < 0.25 ? 1 - t / 0.25 : (t - 0.25) / 0.25;
    return <AbsoluteFill style={{background: DARK}}><Svg><Eye id="bl" x={cx} y={600} s={1.9} open={Math.max(0.02, o)} pupil={0.42} /></Svg></AbsoluteFill>;
  }
  if (t < 0.54) return <ImpactFrame cx={cx} cy={540} seed="hit" />;
  const crack: V[] = [[-40, 480], [300, 430], [420, 520], [700, 400], [880, 470], [1100, 360], [1320, 450], [1560, 330], [1960, 380]];
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, ${C.yellow} 0%, ${C.red} 55%, #B0101E 100%)`, ...shake(t, [0.54, 1.1])}}>
      <Svg>
        <SpeedLines cx={cx} cy={540} inner={260} frame={frame} />
        <path d={'M' + crack.map((p) => p.join(' ')).join('L')} stroke={C.white} strokeWidth={26} fill="none" strokeLinejoin="miter" />
        <path d={'M' + crack.map((p) => p.join(' ')).join('L')} stroke={C.ink} strokeWidth={8} fill="none" />
      </Svg>
      <Sfx chars="バン" t={t - 0.55} x={cx - 160} y={700} size={280} fill={C.white} frame={frame} rot={-10} />
    </AbsoluteFill>
  );
};

// 13. Après le choc : les nuages explosent, la cascade repart, les élèves tombent.
const After: React.FC<SP> = ({t, frame, total, cx}) => {
  const blast = outExpo(clamp01(t / 1.6));
  return (
    <AbsoluteFill>
      <Sky frame={frame} total={total} clouds={Math.max(0, 1 - blast)} flare={1} />
      <Streaks frame={frame} speed={60} opacity={Math.max(0, 1 - t / 3)} />
      <Svg>
        <HeroDefs />
        <g opacity={Math.max(0, 1 - blast)}>
          <CloudWall x={-400 - blast * 1800} w={1400} col={cloudColors(0)} seed="gl" />
          <CloudWall x={900 + blast * 1800} w={1400} col={cloudColors(0)} seed="gr" />
        </g>
        <Waterfall x={cx} y0={120} y1={860} w={200} t={t} frozenAt={-1} unfreezeAt={0.2} />
        <path d="M-40 880 Q960 850 1960 880 L1960 1120 L-40 1120 Z" fill={C.ink} />
        {[0, 1, 2].map((i) => <Student key={i} x={380 + i * 170} y={900} s={0.6} t={t} hair={i} rim={C.rim} fall={out3(pd(t, 3 + i * 0.15, 0.5))} seed={i} face={-1} />)}
        <Hero pose={standPose(t, 1.5)} x={1420} y={900} s={0.85} rim={C.rim} />
      </Svg>
    </AbsoluteFill>
  );
};

// 14. Page manga avec deux bulles.
const Talk: React.FC<SP> = ({t}) => {
  const k = (i: number) => outExpo(pd(t, 0.1 + i * 0.3, 0.6));
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Svg>
        <ToneDefs />
        <HeroDefs />
        <Panel id="t1" poly={[[24, 24], [1000, 24], [930, 1056], [24, 1056]]} bg="url(#tone-l)" dx={-1100 * (1 - k(0))}>
          <Master x={500} y={1400} s={1.5} t={t} rim={C.white} />
        </Panel>
        <Panel id="t2" poly={[[1020, 24], [1896, 24], [1896, 1056], [950, 1056]]} bg="url(#tone-m)" dx={1100 * (1 - k(1))}>
          <Hero pose={standPose(t, 0.6)} x={1500} y={1500} s={1.5} rim={C.white} />
        </Panel>
        {t > 0.9 && <Balloon x={470} y={240} rx={330} ry={130} tail={[520, 420]} text={['Tu as cligné.']} size={56} />}
        {t > 3.1 && <Balloon x={1450} y={240} rx={360} ry={130} tail={[1420, 420]} text={['Oui.', 'Une poussière.']} size={56} />}
      </Svg>
    </AbsoluteFill>
  );
};

// 15. La chute : le maître cligne enfin et pleure de soulagement.
const Twist: React.FC<SP> = ({t, frame, total, cx}) => {
  if (t < 7.6) {
    const b = t > 4.6 && t < 6.2 ? Math.sin(((t - 4.6) / 1.6) * Math.PI) : 0;
    return (
      <AbsoluteFill style={{background: C.paper}}>
        <Svg>
          <ToneDefs />
          <rect x={0} y={0} width={1920} height={1080} fill="url(#tone-l)" opacity={0.5} />
          <Eye id="ko" x={cx} y={560} s={1.5} open={1 - b * 0.98} mono brow={1.2} />
          {t > 6.2 && [0, 1, 2, 3].map((q) => {
            const u = ((t - 6.2) * 1.4 + q / 4) % 1;
            return <ellipse key={q} cx={cx + 280 + q * 20} cy={700 + u * 380} rx={24} ry={36} fill="#7FD3FF" opacity={1 - u * 0.5} />;
          })}
        </Svg>
        {t > 4.6 && <Sfx chars="CLIC" t={t - 4.7} x={cx + 420} y={260} size={110} frame={frame} />}
      </AbsoluteFill>
    );
  }
  const tt = t - 7.6;
  return (
    <AbsoluteFill style={shake(tt, [0.1])}>
      <Sky frame={frame} total={total} flare={0.9} />
      <Svg>
        <HeroDefs />
        <path d="M-40 880 Q960 850 1960 880 L1960 1120 L-40 1120 Z" fill={C.ink} />
        <Master x={760} y={900} s={1.0} t={tt} rim={C.rim} cry={clamp01(tt * 2)} />
        {[0, 1, 2].map((i) => <Student key={i} x={1250 + i * 150} y={900} s={0.55} t={tt} hair={i} rim={C.rim} face={-1} seed={i} />)}
      </Svg>
      <Sfx chars="OUIIIN" t={tt - 0.3} x={560} y={260} size={110} fill={C.white} frame={frame} />
    </AbsoluteFill>
  );
};

// 16. Coucher de soleil calme : le maître et Abdi sur la colline, pétales.
const Sunset: React.FC<SP> = ({t, frame, total}) => (
  <AbsoluteFill>
    <Sky frame={frame} total={total} dusk={1} sun={[1380, 380]} />
    <Svg>
      <HeroDefs />
      <path d="M-40 840 Q700 700 1400 800 T1960 820 L1960 1120 L-40 1120 Z" fill="#3A2347" />
      <g>
        <rect x={380} y={560} width={26} height={220} fill={C.ink} />
        {[[-80, -40, 110], [40, -70, 120], [120, -10, 90], [-20, 30, 100], [-130, 40, 80]].map(([dx, dy, r], i) => (
          <g key={i}><circle cx={392 + dx} cy={540 + dy} r={r} fill="#C96A93" /><circle cx={380 + dx} cy={528 + dy} r={r * 0.8} fill="#F4A7C4" /></g>
        ))}
      </g>
      <Master x={760} y={800} s={0.5} t={t} rim="#FFD6A0" light={[1, -0.4]} bow={out3(pd(t, 1.2, 0.8)) * 0.6} />
      <Hero pose={standPose(t, 0.5)} x={980} y={806} s={0.5} rim="#FFD6A0" light={[1, -0.4]} />
    </Svg>
    <Petals t={t} n={22} />
  </AbsoluteFill>
);

// 17. Clin d'œil final, puis le mur de nuages ramène au début (boucle).
const Outro: React.FC<SP> = ({t, frame, total, cx}) => {
  const w = t > 4.3 && t < 5.0 ? Math.sin(((t - 4.3) / 0.7) * Math.PI) : 0;
  const sweep = t > 5 ? clamp01((t - 5) / 3) : 0;
  const e = sweep * sweep * (3 - 2 * sweep);
  const wallX = lerp(1920, -3600, e);
  const swapped = e > 0.5;
  return (
    <AbsoluteFill>
      {swapped ? <Sky frame={frame} total={total} camX={0} /> : (
        <AbsoluteFill style={{background: DARK}}>
          <Svg>
            <Eye id="wink" x={cx} y={560} s={1.5} open={1 - w * 0.97} />
            {t > 4.6 && t < 5.6 && <ImpactStar x={cx + 380} y={330} r={70} spikes={8} fill={C.yellow} />}
          </Svg>
        </AbsoluteFill>
      )}
      {t > 5 && <Svg><CloudWall x={wallX} w={3600} col={cloudColors(swapped ? 0 : 0.6)} seed="home" /></Svg>}
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<SP>> = {
  open: Open, manga: MangaPage, eyes: Eyes, crow: CrowShot, stat: Stat, rank: Rank, sprint: Sprint, arrive: Arrive,
  face: Face, duel: Duel, dust: Dust, hit: Hit, after: After, talk: Talk, twist: Twist, sunset: Sunset, outro: Outro,
};
// Comment chaque scène passe à la suivante.
const HAND: Record<string, {type: 'split' | 'under' | 'cut' | 'light'; d: number; angle?: number}> = {
  open: {type: 'split', d: 0.42, angle: 62}, manga: {type: 'cut', d: 0}, eyes: {type: 'cut', d: 0}, crow: {type: 'split', d: 0.42, angle: 118},
  stat: {type: 'split', d: 0.42, angle: 62}, rank: {type: 'light', d: 0.6}, sprint: {type: 'light', d: 0.6}, arrive: {type: 'cut', d: 0},
  face: {type: 'cut', d: 0}, duel: {type: 'cut', d: 0}, dust: {type: 'cut', d: 0}, hit: {type: 'cut', d: 0}, after: {type: 'split', d: 0.42, angle: 118},
  talk: {type: 'cut', d: 0}, twist: {type: 'light', d: 0.8}, sunset: {type: 'cut', d: 0}, outro: {type: 'cut', d: 0},
};

/** Découpe une phrase en morceaux de 1 à 4 mots, répartis sur la durée de la voix. */
const chunks = (text: string, dur: number) => {
  const words = text.split(' ');
  const out: {s: string; a: number; b: number}[] = [];
  let cur: string[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const end = /[.,:;!?…]$/.test(w) || cur.length >= 4 || i === words.length - 1;
    if (end) { out.push({s: cur.join(' '), a: 0, b: 0}); cur = []; }
  });
  const total = out.reduce((n, c) => n + c.s.length, 0);
  let acc = 0;
  out.forEach((c) => { c.a = (acc / total) * dur; acc += c.s.length; c.b = (acc / total) * dur; });
  return out;
};
import DUR from './durees.json';

export const BEATS = EP.beats;
export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const cx = 960;
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const i = Math.max(0, BEATS.findIndex((b) => frame >= T.start(b.id) && frame < T.end(b.id)));
  const beat = BEATS[i], next = BEATS[i + 1];
  const t = (frame - T.start(beat.id)) / 50, dur = T.dur(beat.id) / 50;
  const props = (id: string, tt: number): SP => ({t: tt, dur: T.dur(id) / 50, cx, frame, total: T.total});
  const Scene = SCENES[beat.id], hand = HAND[beat.id];
  const cur = <Scene {...props(beat.id, t)} />;
  let body: React.ReactNode = cur;
  if (next && hand.d > 0 && t > dur - hand.d) {
    const Next = SCENES[next.id];
    if (hand.type === 'split') body = (<><Next {...props(next.id, t - dur)} /><Split p={prog(t, dur - hand.d, dur)} angle={hand.angle ?? 62} cx={cx}>{cur}</Split></>);
    if (hand.type === 'under') body = (<><Next {...props(next.id, t - dur)} />{cur}</>);
  }
  if (hand.type === 'light') body = (<>{cur}<Bloom a={inOut(prog(t, dur - hand.d, dur))} cx={cx} /></>);
  // une scène qui suit un flash de lumière s'ouvre dans la lumière
  const prev = BEATS[i - 1];
  if (prev && HAND[prev.id].type === 'light' && t < 0.5) body = (<>{body}<Bloom a={1 - inOut(clamp01(t / 0.5))} cx={cx} /></>);
  const sec = frame / 50;
  // sous-titres : la phrase en cours, 1 à 4 mots à la fois
  const subs: React.ReactNode[] = [];
  EP.voices.forEach((v, k) => {
    const at = T.start(v.beat) / 50 + v.at, d = (DUR as Record<string, number>)[v.file];
    if (sec < at || sec > at + d + 0.2) return;
    chunks(v.text, d).forEach((c, q) => {
      const lt = sec - at - c.a;
      const last = q === chunks(v.text, d).length - 1;
      if (lt >= 0 && (sec - at < c.b || (last && sec - at < c.b + 0.2))) subs.push(<Subtitle key={`${k}-${q}`} text={(v.who ? v.who + ' : ' : '') + c.s} t={lt} x={cx} y={985} size={v.who ? 52 : 58} color={v.who === 'KÔRO' ? C.yellow : v.who === 'ABDI' ? '#9FE3FF' : C.white} />);
    });
  });
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.ink}}>
      {body}
      {subs}
      {EP.abonne.map((a, k) => (sec > a && sec < a + 2.6 ? <AbonneToi key={k} t={sec - a} /> : null))}
      <Svg><text x={1880} y={1050} textAnchor="end" fontFamily={BODY} fontWeight={800} fontSize={30} fill={C.white} opacity={0.55} stroke={C.ink} strokeWidth={4} paintOrder="stroke">@abdicity.3d</text></Svg>
      <FilmGrain strength={0.55} />
    </AbsoluteFill>
  );
};

/** « ABONNE-TOI » : une petite plaque rouge qui claque en haut à droite, puis repart. */
const AbonneToi: React.FC<{t: number}> = ({t}) => {
  const f = t * 50, s = f < 3 ? 1 + 0.4 * Math.pow(1 - f / 3, 2) : 1;
  const out = inOut(clamp01((t - 2.2) / 0.4));
  return (
    <Svg style={{opacity: 1 - out}}>
      <g transform={`translate(${1640 + out * 120} 90) scale(${s}) skewX(-8)`}>
        <rect x={-210 + 8} y={-46 + 8} width={420} height={92} fill={C.ink} />
        <rect x={-210} y={-46} width={420} height={92} fill={C.red} />
        <Label text="ABONNE-TOI !" x={0} y={16} size={48} color={C.white} />
      </g>
    </Svg>
  );
};
