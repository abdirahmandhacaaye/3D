// « Pourquoi ta chambre n'est jamais rangée » v2 : vraie animation (marches, gestes, caméra qui suit, transitions).
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import EP from './ep.json';
import {ellipse, type P} from '../kit/boil';
import {Arrow, drawP, Ink} from '../kit/Ink';
import {anklesOf, plant, type Pose, reach, track, walk, walkEnd, type Walk} from '../kit/rig';
import {FACE, type Face, type Hand, Shadow, Stick} from '../kit/Stick';
import {blinkAt, bump, C, clamp01, EASE, HAND, LW, mix, useFontsReady} from '../kit/theme';
import {Caption, Label, Punch} from '../kit/Type';
import {BoilCtx, boilAt} from '../kit/boil';
import {Bubble} from '../kit/Bubble';
import {PaperTooth} from '../kit/Paper';
import {FilmGrain} from '../kit/Grain';
import {makeTimeline} from '../kit/timeline';
import {frontIdle, frontStand, sideStand, turnOnSpot} from '../scenes/common';
import {At, Box, Cam, Cat, CatWalk, Chair, Decor, G, type Item, MESS, MS, NIGHT, NIGHT_INK, Puff, Room, Thing} from './props';

type SP = {t: number; dur: number};
const S = (s: number) => s * 50; // secondes -> images
const SPR = 20; // écart des pieds de face
const e01 = (t: number, a: number, len: number, ease = EASE.inOut) => ease(clamp01((t - a) / Math.max(1, len)));

// ---------------------------------------------------------------- l'acteur : marche, se retourne, joue
/** Gestes de face (les bras), avec leurs mains. */
const GEST: Record<string, [Partial<Pose>, [Hand, Hand]]> = {
  rest: [{}, ['none', 'none']],
  hips: [{aS: 38, aE: -112, bS: -38, bE: 112}, ['fist', 'fist']],
  point: [{aS: 96, aE: 4}, ['point', 'none']],
  pointL: [{bS: -96, bE: -4}, ['none', 'point']],
  up: [{aS: 158, aE: 8}, ['point', 'none']],
  shrug: [{aS: 46, aE: -96, bS: -46, bE: 96, tilt: 6}, ['open', 'open']],
  scratch: [{aS: 150, aE: 118, tilt: -6}, ['open', 'none']],
  present: [{aS: 74, aE: 22, bS: -22, bE: -6}, ['open', 'none']],
  presentL: [{bS: -74, bE: -22, aS: 22, aE: 6}, ['none', 'open']],
  cheer: [{aS: 160, aE: 14, bS: -160, bE: -14, tilt: -3}, ['open', 'open']],
  cross: [{aS: 64, aE: -150, bS: -64, bE: 150}, ['none', 'none']],
  wave: [{aS: 120, aE: 40, tilt: 4}, ['open', 'none']],
  face: [{aS: 150, aE: 150, bS: -150, bE: -150, tilt: 8}, ['open', 'open']],
  thumb: [{aS: 70, aE: 70}, ['fist', 'none']],
};
type Plan = {
  x: number; // où il se tient (de face)
  walk?: {from: number; at: number; steps: number; dur?: number}; // arrive en marchant
  gest?: [number, string][]; // [seconde, geste]
  face?: (t: number) => Face;
  look?: (t: number) => number;
  hop?: [number, number][]; // petits sauts [seconde, hauteur]
  s?: number; g?: number; hat?: boolean; seed?: number; ink?: string;
};
type Drawn = {pose: Pose; f: 1 | -1; flip: boolean; look: number; hands?: [Hand, Hand]; sway: number; lift: number};
const actorAt = (t: number, pl: Plan): Drawn => {
  const s = pl.s ?? MS, g = pl.g ?? G, x = pl.x;
  const lift = (pl.hop ?? []).reduce((a, [at, h]) => a + h * bump(t, S(at), 22), 0);
  if (pl.walk) {
    const left = pl.walk.from > x; // marche vers la gauche : on calcule en miroir
    const x0 = left ? 2 * x - pl.walk.from : pl.walk.from;
    const wk: Walk = {t0: S(pl.walk.at), steps: pl.walk.steps, dur: pl.walk.dur ?? 17, x0, x1: x, ground: g, s};
    const end = walkEnd(wk);
    if (t <= end) {
      const w = walk(t, wk);
      return {pose: w.pose, f: 1, flip: left, look: 0.75, sway: w.sway, lift: 0};
    }
    if (t < end + 18) {
      const fin = walk(end, wk).pose, [fa, fb] = anklesOf(fin, 1, s);
      const F = frontStand(x, g, s, {}, SPR);
      const u = e01(t, end, 18);
      const r = turnOnSpot(fin, F, u, g, s, fa, fb, [x + SPR * s, g], [x - SPR * s, g]);
      return {pose: r.pose, f: 1, flip: left, look: r.look, sway: 4 * Math.sin(Math.PI * u), lift: 0};
    }
  }
  const base = frontStand(x, g, s, {}, SPR);
  const gs = pl.gest ?? [[0, 'rest']];
  const keys = gs.flatMap(([at, k], i) => {
    const p = {...base, ...GEST[k][0]};
    const t0 = S(at), next = i + 1 < gs.length ? S(gs[i + 1][0]) : 1e9;
    return [{t: t0, p}, {t: Math.max(t0 + 1, next - 9), p}];
  });
  const lag = track(t - 3, keys); // les avant-bras suivent un peu après
  let p = track(t, keys);
  p = {...p, aE: lag.aE, bE: lag.bE};
  p = frontIdle(p, t, g, s, SPR, pl.seed ?? 1);
  let cur = gs[0][1];
  for (const [at, k] of gs) if (t >= S(at) - 4) cur = k;
  if (cur === 'wave') p = {...p, aE: p.aE + 24 * Math.sin(t / 4)};
  return {pose: p, f: 1, flip: false, look: pl.look ? pl.look(t) : 0, hands: GEST[cur][1], sway: 0, lift};
};
const Actor: React.FC<{t: number; pl: Plan}> = ({t, pl}) => {
  const d = actorAt(t, pl), s = pl.s ?? MS, g = pl.g ?? G;
  const face = pl.face ? pl.face(t) : FACE.neutral;
  const body = (
    <Stick pose={{...d.pose, y: d.pose.y - d.lift}} f={d.f} s={s} face={face} look={d.look} blink={blinkAt(t, pl.seed ?? 1)} sway={d.sway} hands={d.hands} hat={pl.hat} seed={pl.hat ? 'maman' : 'momo'} />
  );
  return (
    <g>
      <Shadow x={d.flip ? 2 * pl.x - d.pose.x : d.pose.x} ground={g} s={s} lift={d.lift} />
      {d.flip ? <g transform={`translate(${2 * pl.x} 0) scale(-1 1)`}>{body}</g> : body}
    </g>
  );
};
/** Position x du corps d'un acteur (pour que la caméra le suive). */
const actorX = (t: number, pl: Plan) => {
  const d = actorAt(t, pl);
  return d.flip ? 2 * pl.x - d.pose.x : d.pose.x;
};

// ---------------------------------------------------------------- caméra : suit, avance, recule
type CamK = {x: number; y: number; k: number};
const View: React.FC<{c: CamK; children: React.ReactNode; bg?: string}> = ({c, children, bg}) => (
  <AbsoluteFill style={{background: bg}}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <g transform={`translate(${(960 - c.x * c.k).toFixed(2)} ${(540 - c.y * c.k).toFixed(2)}) scale(${c.k.toFixed(4)})`}>{children}</g>
    </svg>
  </AbsoluteFill>
);
const camLerp = (a: CamK, b: CamK, u: number): CamK => ({x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), k: mix(a.k, b.k, u)});
const punchK = (t: number, at: number, amt = 0.14) => 1 + amt * EASE.snap(clamp01((t - at) / 10));
const RoomSet: React.FC<{t: number; mess?: number; door?: number; bulge?: number; noChair?: boolean; chairPile?: number; basket?: number; night?: boolean; hour?: number}> = ({t, night, hour, ...r}) => (
  <g>
    <Decor t={t} night={night} hour={hour} ink={night ? NIGHT_INK : C.ink} fill={night ? NIGHT : C.paper} />
    <Room {...r} ink={night ? NIGHT_INK : C.ink} fill={night ? NIGHT : C.paper} />
  </g>
);

// ---------------------------------------------------------------- scènes
const PL_OPEN: Plan = {x: 820, walk: {from: 260, at: 0, steps: 7}, gest: [[0, 'rest'], [2.9, 'hips']], face: (t) => (t > S(2.9) ? FACE.joy : FACE.happy), hop: [[2.9, 14]]};
const Open: React.FC<SP> = ({t}) => {
  const c = camLerp({x: 700, y: 640, k: 1.22}, {x: 820, y: 620, k: 1.3}, e01(t, 0, S(5.5), EASE.soft));
  return (
    <View c={c}>
      <RoomSet t={t} />
      <Actor t={t} pl={PL_OPEN} />
      {[0, 1, 2].map((i) => t > S(3) ? <Ink key={i} pts={[[700 + i * 60 - 30, 330 - i * 20], [690 + i * 60 - 30, 300 - i * 20]]} seed={`sp${i}`} w={LW * 0.6} step={20} opacity={1 - e01(t, S(3.5), 20)} /> : null)}
    </View>
  );
};
const OpenWithTitle: React.FC<SP> = (p) => (
  <>
    <Open {...p} />
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
      {p.t >= S(2.9) ? <rect x={1080 - 260} y={70} width={520} height={170} rx={24} fill={C.paper} stroke={C.ink} strokeWidth={LW} opacity={Math.min(1, (p.t - S(2.9)) / 6)} /> : null}
      <Punch text="RANGÉE" x={1080} y={190} size={130} t={p.t} at={S(2.9)} color={C.red} line={C.ink} seed="ul.rangee" />
    </svg>
  </>
);

const Dots: React.FC<SP> = ({t}) => (
  <View c={{x: 960, y: 540, k: 1 + 0.06 * e01(t, 0, S(2.2))}}>
    <Actor t={t} pl={{x: 760, g: 760, gest: [[0, 'cross']], face: () => FACE.smug, look: (tt) => mix(0, 0.6, e01(tt, S(0.6), 20)), seed: 2}} />
    {[0, 1, 2].map((i) => {
      const k = EASE.out(clamp01((t - S(0.3 + i * 0.5)) / 7));
      return k > 0 ? <Ink key={i} pts={ellipse(1000 + i * 90, 420, 18 * mix(0.4, 1, k), 18 * mix(0.4, 1, k), 12)} closed smooth seed={`dt${i}`} fill={C.ink} w={LW * 0.6} step={10} opacity={k} /> : null;
    })}
  </View>
);

const Chaos: React.FC<SP> = ({t}) => (
  <View c={{x: 820, y: 640, k: 1.3 * punchK(t, S(0.15))}}>
    <RoomSet t={t} mess={1} />
    <Actor t={t} pl={{x: 820, gest: [[0, 'hips'], [0.5, 'face']], face: (tt) => ({...FACE.shock, sweat: clamp01(tt / 60)}), hop: [[0.2, 10]]}} />
  </View>
);

const Title: React.FC<SP> = ({t}) => {
  const pl: Plan = {x: 1540, g: 940, walk: {from: 2050, at: 0, steps: 6, dur: 15}, gest: [[0, 'rest'], [2.2, 'point']], face: () => FACE.focus, look: (tt) => Math.sin(tt / 14) * 0.5};
  return (
    <View c={{x: 960, y: 540, k: 1.02 + 0.05 * e01(t, 0, S(4.5))}}>
      <Punch text="POURQUOI TA CHAMBRE" x={760} y={380} size={110} t={t} at={S(0.3)} />
      <Punch text="N'EST JAMAIS RANGÉE" x={760} y={540} size={124} t={t} at={S(1.2)} color={C.red} line={C.ink} seed="ul.title" />
      <Caption text="(une enquête de Momo)" x={760} y={650} size={60} t={t} at={S(2.2)} />
      <Actor t={t} pl={pl} />
      {/* la loupe qui suit la main */}
      <At x={actorX(t, pl) + 90} y={560 + Math.sin(t / 10) * 10}>
        <Ink pts={[[-30, 60], [0, 20]]} seed="loupe.m" w={LW * 1.1} step={40} />
        <Ink pts={ellipse(20, -6, 38, 38, 22)} closed smooth seed="loupe" fill="rgba(45,127,249,0.15)" color={C.ink} w={LW} step={18} />
      </At>
    </View>
  );
};

const Num: React.FC<SP & {n: string; what: string; gest: string}> = ({t, n, what, gest}) => (
  <View c={{x: 960, y: 540, k: 1.04 + 0.06 * e01(t, 0, S(3.5))}}>
    <Punch text={`PROBLÈME N°${n}`} x={760} y={430} size={128} t={t} at={S(0.2)} />
    <Punch text={what} x={760} y={630} size={150} t={t} at={S(1.0)} color={C.red} line={C.ink} seed={`ul.n${n}`} />
    <Actor t={t} pl={{x: 1620, g: 930, gest: [[0, 'rest'], [0.9, gest]], face: () => FACE.focus, look: () => -0.5, hop: [[1.0, 8]], seed: 4}} />
  </View>
);

const ChairDiagram: React.FC<SP> = ({t}) => {
  const labels: [string, P, P, number, string][] = [
    ['t-shirt porté une fois', [1290, 240], [1010, 450], 3.9, 'point'],
    ['pull propre ? peut-être', [1340, 560], [1050, 590], 5.2, 'point'],
    ['chaussette seule depuis 2019', [430, 330], [860, 520], 6.4, 'pointL'],
  ];
  const wob = Math.sin(t / 9) * 2;
  return (
    <View c={{x: 940, y: 560, k: 1.05 + 0.05 * e01(t, 0, S(8))}}>
      <Chair x={960} y={990} k={2} pile={0} />
      <At x={955} y={470} k={1.6} r={wob}><Thing it={['t', 0, 0, 4]} i={501} /></At>
      <At x={965} y={600} k={1.6} r={-wob}><Thing it={['p', 0, 0, -6]} i={502} /></At>
      <At x={900} y={560} k={1.6}><Thing it={['S', 0, 0, -30]} i={503} /></At>
      {labels.map(([txt, lp, tip, at], i) => (
        <g key={i}>
          <Label text={txt} x={lp[0]} y={lp[1]} size={58} t={t} at={S(at)} />
          <Arrow a={[lp[0], lp[1] + 24]} b={tip} bend={30} seed={`ar${i}`} p={drawP(t, S(at) + 6, 14)} />
        </g>
      ))}
      <Label text="(jamais utilisée pour s'asseoir)" x={560} y={780} size={48} t={t} at={S(1.2)} color={C.red} />
      <Actor t={t} pl={{x: 1640, g: 990, gest: [[0, 'shrug'], ...labels.map(([, , , a, g]) => [a, g] as [number, string]), [6.9, 'shrug']], face: (tt) => (tt > S(6.8) ? FACE.smug : FACE.neutral), look: () => -0.6, seed: 5}} />
    </View>
  );
};

const Pile: React.FC<SP> = ({t}) => {
  // il arrive avec un t-shirt, le lance sur la chaise ; la pile monte, tangue, et touche le plafond
  const wk: Walk = {t0: S(0.3), steps: 8, dur: 16, x0: 560, x1: 1150, ground: G, s: MS};
  const end = walkEnd(wk);
  const pile = clamp01((t - S(3.6)) / S(3.8));
  const throws = [3.6, 4.6, 5.4, 6.2, 7.0];
  const thr = throws.reduce((a, at) => a + bump(t, S(at) - 10, 18), 0);
  const sway = Math.sin(t / 7) * 3 * pile;
  const c = camLerp({x: 860, y: 640, k: 1.3}, {x: 1200, y: 420, k: 0.98}, e01(t, S(3.4), S(4.4)));
  const mx = t <= end ? walk(t, wk).pose.x : 1150;
  const cam = t < S(3.4) ? {x: mix(860, mx, 0.6), y: 640, k: 1.3} : c;
  return (
    <View c={cam}>
      <RoomSet t={t} noChair />
      <g transform={`rotate(${sway} 1290 ${G})`}><Chair x={1290} pile={pile} /></g>
      {t <= end ? (
        <g>
          <Shadow x={mx} ground={G} s={MS} />
          <Stick pose={walk(t, wk, {aS: 60, aE: 50}).pose} f={1} s={MS} face={FACE.happy} look={0.75} blink={blinkAt(t, 2)} sway={walk(t, wk).sway} seed="momo" hands={['fist', 'none']} />
          <At x={mx + 60} y={620}><Thing it={['t', 0, 0, 10]} i={601} /></At>
        </g>
      ) : (
        <g>
          <Shadow x={1150} ground={G} s={MS} />
          <Stick pose={sideStand(1150, G, MS, {aS: -10 + 110 * thr, aE: 12 + 30 * thr, lean: -4 * thr})} s={MS} face={pile > 0.85 ? FACE.shock : FACE.focus} look={pile > 0.6 ? 0.3 : 0.75} blink={blinkAt(t, 4)} seed="momo" hands={['open', 'none']} />
        </g>
      )}
      {throws.map((at, i) => {
        const u = e01(t, S(at) - 4, 16, EASE.out);
        return u > 0 && u < 1 ? <Thing key={i} it={['t', mix(1190, 1290, u), mix(700, 760 - pile * 500, u) - Math.sin(Math.PI * u) * 120, u * 300]} i={610 + i} /> : null;
      })}
      {pile > 0.95 ? <Label text="plafond !" x={1500} y={130} size={56} t={t} at={S(7.6)} color={C.red} /> : null}
    </View>
  );
};

const Maman: React.FC<SP> = ({t}) => {
  const floor = MESS.slice(3, 16);
  const closed = t > S(7.6);
  const sweep = (i: number, it: Item) => {
    const at = S(4.4) + i * 7, u = e01(t, at, 18);
    const x = mix(it[1], 1130, u), y = mix(it[2], 650, u) - Math.sin(Math.PI * u) * 240;
    return u < 1 ? <Thing key={i} it={[it[0], x, y, it[3] + u * 360]} i={i} /> : null;
  };
  const mom: Plan = {x: 380, walk: {from: -120, at: 0, steps: 5, dur: 15}, gest: [[0, 'rest'], [1.2, 'point'], [4.2, 'hips']], face: () => FACE.focus, hat: true, seed: 3, look: (tt) => (tt > S(4.2) ? 0.5 : 0.3)};
  const momo: Plan = {x: 860, gest: [[0, 'rest'], [1.4, 'shrug'], [4.2, 'present'], [5.2, 'presentL'], [6.0, 'present'], [6.8, 'presentL'], [7.6, 'thumb']], face: (tt) => (tt < S(4) ? FACE.worry : tt < S(7.6) ? FACE.focus : FACE.smug), look: (tt) => (tt < S(4) ? -0.6 : 0.6), hop: [[7.6, 10]], seed: 1};
  const c = camLerp({x: 600, y: 600, k: 1.22}, {x: 940, y: 620, k: 1.2}, e01(t, S(4), S(1.5)));
  return (
    <View c={{...c, k: c.k * (closed ? punchK(t, S(7.6), 0.06) : 1)}}>
      <RoomSet t={t} door={closed ? 0 : 1} bulge={closed ? 0.6 : 0} />
      {floor.map((it, i) => sweep(i, it))}
      <Actor t={t} pl={mom} />
      <Actor t={t} pl={momo} />
      <Bubble x={420} y={250} w={560} h={190} tail={[400, 420]} t={t} at={S(1.0)} out={S(4.4)} seed="bm">
        <text x={420} y={268} textAnchor="middle" fontFamily={HAND} fontSize={66} fill={C.ink}>Range ta chambre !</text>
      </Bubble>
      {closed ? <Puff x={1070} y={G} t={t} at={S(7.6)} /> : null}
    </View>
  );
};

const Placard: React.FC<SP> = ({t}) => {
  const burst = S(6.5), open = t > burst;
  const bulge = open ? 0 : 0.55 + 0.3 * Math.abs(Math.sin(t / 4)) * clamp01((t - S(5)) / 20);
  // appuyé contre la porte (profil), pouce levé, puis il s'en va
  const lean = bump(t, S(0.5), S(3.6)) > 0 ? 1 : 0;
  const wk: Walk = {t0: S(4.6), steps: 6, dur: 16, x0: 880, x1: 360, ground: G, s: MS};
  const mx = t > S(4.6) ? walk(t, wk).pose.x : 880;
  const fall = (i: number, it: Item) => {
    const u = e01(t, burst + i * 2, 24, EASE.out);
    const x = mix(1130, 1190 + ((i * 97) % 560), u), y = mix(600 + (i % 5) * 50, 905 + (i % 3) * 8, u) - Math.sin(Math.PI * u) * 80;
    return <Thing key={i} it={[it[0], x, y, it[3] + u * 240]} i={i} />;
  };
  const c: CamK = t < burst ? {x: mix(980, mx + 200, e01(t, S(4.6), 30)), y: 620, k: 1.3} : {x: 1120, y: 650, k: 1.18 * punchK(t, burst, 0.12)};
  return (
    <View c={c}>
      <RoomSet t={t} door={open ? 1 : 0} bulge={bulge} />
      {open ? MESS.map((it, i) => fall(i, it)) : null}
      {open ? [0, 1, 2].map((i) => <Puff key={i} x={1250 + i * 180} y={G} t={t} at={burst + 12 + i * 4} />) : null}
      {t < S(4.6) ? (
        <g>
          <Shadow x={900} ground={G} s={MS} />
          <Stick pose={sideStand(900, G, MS, {lean: -8 * lean - 2, aS: t > S(2.5) ? 90 : -40, aE: t > S(2.5) ? 80 : -20}, 1)} f={1} s={MS} face={t > S(2.5) ? FACE.smug : FACE.focus} look={t > S(2.5) ? 0 : -0.5} blink={blinkAt(t, 6)} hands={t > S(2.5) ? ['fist', 'none'] : undefined} seed="momo" />
        </g>
      ) : (
        <g transform={`translate(${2 * 620} 0) scale(-1 1)`}>
          <Shadow x={walk(t, {...wk, x0: 360, x1: 880}).pose.x} ground={G} s={MS} />
          <Stick pose={walk(t, {...wk, x0: 2 * 620 - 880, x1: 2 * 620 - 360}).pose} f={1} s={MS} face={FACE.happy} look={0.75} blink={blinkAt(t, 2)} seed="momo" />
        </g>
      )}
      {open ? <Punch text="BADABOUM" x={1450} y={330} size={130} t={t} at={burst + 2} color={C.red} /> : null}
    </View>
  );
};

// ---------------------------------------------------------------- le graphique
const GX = (i: number) => 380 + i * 280;
const GY = [820, 720, 580, 330, 820];
const lineY = (x: number) => {
  for (let i = 0; i < 3; i++) if (x <= GX(i + 1)) return mix(GY[i], GY[i + 1], clamp01((x - GX(i)) / (GX(i + 1) - GX(i))));
  return GY[3];
};
const Graph: React.FC<SP> = ({t}) => {
  const red = clamp01((t - S(4.2)) / S(7.4));
  const mx = mix(GX(0), GX(3), red), my = lineY(mx);
  const s = 0.72, ph = (mx - GX(0)) / 60;
  // il marche sur la ligne (pas répétés), penché vers la pente
  const leg = Math.sin(ph * Math.PI);
  const p = sideStand(mx, my, s, {lean: 8 + 16 * red, aS: 30 * leg, aE: 20, bS: -30 * leg, bE: 20, aH: 18 * leg, bH: -18 * leg, aK: 10, bK: 10});
  const c = camLerp({x: 900, y: 560, k: 1.08}, {x: mix(900, mx, 0.5), y: mix(560, my, 0.4), k: 1.25}, e01(t, S(4), S(6)));
  const jours = ['LUN', 'MAR', 'MER', 'JEU', 'VEN'];
  return (
    <View c={c}>
      <Ink pts={[[300, 150], [300, 860], [1720, 860]]} seed="ax" p={drawP(t, S(0.3), 20)} step={40} />
      <Label text="désordre" x={330} y={130} size={50} t={t} at={S(0.8)} anchor="start" />
      {jours.map((j, i) => <Label key={j} text={j} x={GX(i)} y={920} size={50} t={t} at={S(4.0 + i * 2)} />)}
      <Ink pts={[[GX(0), GY[0]], [GX(1), GY[1]], [GX(2), GY[2]], [GX(3), GY[3]]]} seed="gline" p={red} color={C.red} w={LW * 1.2} step={30} />
      <Shadow x={mx} ground={my} s={s} />
      <Stick pose={p} s={s} face={red > 0.7 ? {...FACE.worry, sweat: red} : FACE.happy} look={0.75} blink={blinkAt(t, 8)} hands={['open', 'open']} seed="momo" />
      {red > 0.98 ? <Label text="on ne voit plus le sol" x={1400} y={280} size={48} t={t} at={S(11.7)} color={C.red} /> : null}
    </View>
  );
};
const Fall: React.FC<SP> = ({t}) => {
  const drop = S(2.4), u = EASE.in(clamp01((t - drop) / 20)), s = 0.72, x = GX(3);
  const y = mix(GY[3], 860, u), falling = t > drop, landed = t > drop + 20;
  const mom: Plan = {x: 1620, g: 860, s: 0.72, walk: {from: 1950, at: 0, steps: 5, dur: 13}, gest: [[0, 'rest'], [1.5, 'point']], face: () => FACE.focus, hat: true, seed: 3, look: () => -0.5};
  const k = landed ? punchK(t, drop + 20, 0.1) : 1;
  return (
    <View c={{x: 1250, y: 600, k: 1.2 * k}}>
      <Ink pts={[[300, 150], [300, 860], [1720, 860]]} seed="ax" step={40} />
      {['LUN', 'MAR', 'MER', 'JEU', 'VEN'].map((j, i) => <Label key={j} text={j} x={GX(i)} y={920} size={50} t={t} at={0} />)}
      <Ink pts={[[GX(0), GY[0]], [GX(1), GY[1]], [GX(2), GY[2]], [GX(3), GY[3]], ...(t > drop - 8 ? ([[GX(3) + 40, GY[3]], [GX(4), GY[4]]] as P[]) : [])]} seed="gline2" color={C.red} w={LW * 1.2} step={30} />
      <Actor t={t} pl={mom} />
      {!landed ? (
        <g transform={falling ? `rotate(${-70 * u} ${x} ${y - 100})` : undefined}>
          <Stick pose={sideStand(x + (falling ? 0 : Math.sin(t / 3) * 3), y, s, falling ? {aS: 150, aE: 20, bS: 160, bE: 30} : {lean: 20, aS: 60, aE: 20, bS: -60, bE: -20})} s={s} face={falling ? FACE.shock : FACE.worry} look={0.5} seed="momo" hands={['open', 'open']} />
        </g>
      ) : (
        <g transform={`rotate(-90 ${x} 840)`}>
          <Stick pose={sideStand(x, 860, s, {aS: 120, aE: 30})} s={s} face={FACE.dizzy} seed="momo" />
        </g>
      )}
      {falling && !landed ? [0, 1, 2].map((i) => <Ink key={i} pts={[[x - 40 + i * 40, y - 380], [x - 40 + i * 40, y - 260]]} seed={`sp${i}`} w={LW * 0.6} step={40} />) : null}
      {landed ? <Puff x={x} y={860} t={t} at={drop + 20} /> : null}
      {landed ? [0, 1, 2].map((i) => {
        const a = t / 8 + (i * Math.PI * 2) / 3;
        return <circle key={i} cx={x + 40 + Math.cos(a) * 50} cy={790 + Math.sin(a) * 14} r={7} fill={C.red} />;
      }) : null}
    </View>
  );
};

const Versus: React.FC<SP> = ({t}) => {
  const split = mix(1920, 960, e01(t, 0, 18, EASE.out));
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <defs>
          <clipPath id="vsL"><rect x={0} y={0} width={split} height={1080} /></clipPath>
          <clipPath id="vsR"><rect x={split} y={0} width={1920} height={1080} /></clipPath>
        </defs>
        <g clipPath="url(#vsL)"><At x={-10} y={190} k={0.5}><RoomSet t={t} /></At>
        <At x={-10} y={190} k={0.5}><Actor t={t} pl={{x: 820, gest: [[0, 'hips'], [3, 'cheer']], face: () => FACE.joy, hop: [[3, 20], [3.6, 20]]}} /></At></g>
        <g clipPath="url(#vsR)">
        <rect x={split} y={0} width={1920} height={1080} fill={NIGHT} />
        <g transform={`translate(${split - 960} 0)`}>
          <At x={950} y={190} k={0.5}><RoomSet t={t} mess={1} night /></At>
          <At x={950} y={190} k={0.5}><Cat x={300 + Math.sin(t / 20) * 200} y={G} k={0.8} t={t} eyes="glow" ink={NIGHT_INK} fill={NIGHT} /></At>
        </g>
        </g>
        <Ink pts={[[split, 40], [split, 1040]]} seed="vs" w={LW * 1.2} step={40} />
        <Punch text="JOUR" x={480} y={170} size={130} t={t} at={S(0.3)} />
        <Punch text="NUIT" x={1440} y={170} size={130} t={t} at={S(0.9)} color={C.red} />
      </svg>
    </AbsoluteFill>
  );
};

const CameraShot: React.FC<SP> = ({t}) => {
  const pl: Plan = {x: 1300, walk: {from: 820, at: 0, steps: 4, dur: 15}, gest: [[0, 'rest'], [1.6, 'present'], [2.4, 'thumb']], face: (tt) => (tt > S(2.3) ? {...FACE.smug, eyes: 'half'} : FACE.focus), look: () => 0.5};
  const put = e01(t, S(1.6), 12, EASE.out);
  return (
    <View c={{x: mix(1100, 1420, e01(t, 0, S(2))), y: 640, k: 1.3 + 0.1 * e01(t, S(2), S(1.5))}}>
      <RoomSet t={t} />
      <Actor t={t} pl={pl} />
      {t > S(1.4) ? <Cam x={mix(1380, 1540, put)} y={mix(620, 700, put)} t={t} /> : null}
    </View>
  );
};

const Dark: React.FC<{t: number; mess?: number; basket?: number; hour?: number; children?: React.ReactNode}> = ({t, mess = 0, basket = 0, hour = 3, children}) => (
  <g>
    <rect x={-400} y={-400} width={2800} height={1900} fill={NIGHT} />
    <RoomSet t={t} night mess={mess} basket={basket} hour={hour} />
    {/* Momo dort (il respire) */}
    <Ink pts={ellipse(215, 690, 34, 34, 20)} closed smooth seed="sleep.h" color={NIGHT_INK} fill={NIGHT} w={LW * 0.9} step={20} />
    <Ink pts={[[250, 730], [300, 690 - Math.sin(t / 25) * 6], [580, 700], [580, 730]]} closed seed="sleep.d" color={NIGHT_INK} fill={NIGHT} w={LW * 0.9} step={30} />
    {['Z', 'z', 'Z'].map((z, i) => {
      const u = (t / 80 + i / 3) % 1;
      return <text key={i} x={260 + u * 80} y={640 - u * 140} fontFamily={HAND} fontSize={50 + i * 10} fill={NIGHT_INK} opacity={1 - u}>{z}</text>;
    })}
    {children}
  </g>
);
const Night: React.FC<SP> = ({t}) => {
  // les aiguilles tournent jusqu'à 3:00, la caméra glisse de l'horloge vers le lit
  const h = mix(0.5, 3, e01(t, 0, S(1.6)));
  return (
    <View c={camLerp({x: 1290, y: 320, k: 2}, {x: 800, y: 600, k: 1.2}, e01(t, S(1.6), S(1.3)))} bg={NIGHT}>
      <Dark t={t} hour={h}>
        <Cam x={1540} y={700} t={t} ink={NIGHT_INK} fill={NIGHT} />
      </Dark>
      <Punch text="3:00" x={1290} y={215} size={90} t={t} at={S(0.3)} color={C.red} />
    </View>
  );
};
const Eyes: React.FC<SP> = ({t}) => {
  const a = e01(t, S(0.9), 14, EASE.out), bl = bump(t, S(2.4), 10), lk = Math.sin(t / 12) * 8;
  return (
    <View c={camLerp({x: 700, y: 700, k: 1.2}, {x: 400, y: 860, k: 2.1}, e01(t, 0, S(3), EASE.soft))} bg={NIGHT}>
      <Dark t={t} />
      <g opacity={a}>
        <ellipse cx={360 + lk} cy={870} rx={12} ry={Math.max(1, 15 * (1 - bl))} fill="#FFF6C8" />
        <ellipse cx={420 + lk} cy={870} rx={12} ry={Math.max(1, 15 * (1 - bl))} fill="#FFF6C8" />
      </g>
    </View>
  );
};

const CatShot: React.FC<SP> = ({t: t0}) => {
  const t = t0 * 1.3; // le chat va plus vite : pas de temps mort
  // sort de sous le lit, marche, pousse une chaussette, saute sur le bureau, fait tomber un livre, redescend, renverse le panier
  const seg = (a: number, b: number) => e01(t, S(a), S(b - a));
  let cx = 380, cy = G, f: 1 | -1 = 1, walking = true, ph = 0;
  if (t < S(2.2)) { cx = mix(360, 980, seg(0.4, 2.2)); ph = (cx - 360) / 90; }
  else if (t < S(2.8)) { cx = 980; walking = false; }
  else if (t < S(3.9)) { cx = mix(980, 1450, seg(2.8, 3.9)); ph = (cx - 980) / 90; }
  else if (t < S(4.3)) { const u = seg(3.9, 4.3); cx = mix(1450, 1560, u); cy = mix(G, 700, u) - Math.sin(Math.PI * u) * 120; walking = false; }
  else if (t < S(5.2)) { cx = 1560; cy = 700; walking = false; }
  else if (t < S(5.7)) { const u = seg(5.2, 5.7); cx = mix(1560, 1380, u); cy = mix(700, G, u) - Math.sin(Math.PI * u) * 80; f = -1; walking = false; }
  else if (t < S(6.7)) { cx = mix(1380, 760, seg(5.7, 6.7)); f = -1; ph = (1380 - cx) / 90; }
  else { cx = 760; f = -1; walking = false; }
  const sock = e01(t, S(2.5), 24, EASE.out);
  const book = EASE.in(clamp01((t - S(4.6)) / 14));
  const tip = e01(t, S(6.8), 14);
  const paw = bump(t, S(2.4), 12) + bump(t, S(4.5), 12) + bump(t, S(6.75), 12);
  const cam: CamK = {x: mix(700, cx, 0.7), y: mix(780, cy, 0.5) - 40, k: 1.45 * punchK(t, S(0.3), 0.08)};
  return (
    <View c={cam} bg={NIGHT}>
      <Dark t={t} basket={tip} />
      {t > S(2.5) ? <Thing it={['S', mix(1040, 1260, sock), mix(900, 912, sock) - Math.sin(Math.PI * sock) * 240, sock * 540]} i={301} ink={NIGHT_INK} /> : null}
      <Thing it={['b', mix(1620, 1700, book), mix(688, 918, book), book * 160]} i={302} ink={NIGHT_INK} fill={NIGHT} />
      {book >= 1 ? <Puff x={1700} y={G} t={t} at={S(4.6) + 14} ink={NIGHT_INK} /> : null}
      {tip > 0.5 ? [['t', 560, 910, 30], ['p', 480, 905, -60], ['s', 420, 915, 10]].map((it, i) => <Thing key={i} it={it as Item} i={310 + i} ink={NIGHT_INK} fill={NIGHT} />) : null}
      {walking ? <CatWalk x={cx} y={cy} k={0.8} f={f} phase={ph} t={t} ink={NIGHT_INK} fill={NIGHT} eyes="glow" /> : <Cat x={cx} y={cy} k={0.8} f={f} t={t} eyes="glow" ink={NIGHT_INK} fill={NIGHT} paw={paw} />}
    </View>
  );
};

const Coupable: React.FC<SP> = ({t}) => (
  <View c={{x: 900, y: 700, k: 1.2 * punchK(t, S(0.5), 0.1)}}>
    <RoomSet t={t} mess={1} />
    <Cat x={760} y={G} k={1.7} t={t} eyes={t > S(3.6) && t < S(5.2) ? 'happy' : 'dot'} blink={bump(t, S(2.6), 10)} />
    <Punch text="COUPABLE" x={760} y={250} size={150} t={t} at={S(0.5)} color={C.red} line={C.ink} seed="ul.coup" />
    <Arrow a={[620, 320]} b={[700, 560]} bend={-30} seed="ar.coup" p={drawP(t, S(1.1), 14)} color={C.red} />
    <Actor t={t} pl={{x: 1420, walk: {from: 1900, at: 0.2, steps: 4, dur: 14}, gest: [[0, 'rest'], [1.6, 'face'], [3.2, 'pointL'], [4.6, 'shrug']], face: (tt) => (tt > S(4.6) ? FACE.tired : {...FACE.shock, sweat: 0.6}), look: () => -0.6, hop: [[1.6, 16]]}} />
  </View>
);

const Lesson: React.FC<SP> = ({t}) => {
  const cx = mix(150, 560, e01(t, S(0.6), S(3.6)));
  const walking = t > S(0.6) && t < S(4.2);
  const drop = EASE.in(clamp01((t - S(4.9)) / 12));
  const thr = [1.0, 2.2, 3.4];
  return (
    <View c={{x: 860, y: 660, k: 1.3}}>
      <RoomSet t={t} />
      <Box x={830} y={G + 10} />
      {thr.map((at, i) => {
        const u = e01(t, S(at), 16, EASE.out);
        return u > 0 && u < 1 ? <Thing key={i} it={[(['t', 'b', 'p'] as const)[i], mix(1020, 830, u), mix(780, G - 60, u) - Math.sin(Math.PI * u) * 160, u * 200]} i={700 + i} /> : null;
      })}
      <Actor t={t} pl={{x: 1060, gest: [[0, 'rest'], [0.8, 'presentL'], [1.3, 'rest'], [2.0, 'presentL'], [2.5, 'rest'], [3.2, 'presentL'], [3.7, 'rest'], [5.0, 'cheer']], face: (tt) => (tt > S(5) ? FACE.joy : FACE.happy), look: () => -0.5, hop: [[5.1, 18]]}} />
      {walking ? <CatWalk x={cx} y={G} k={0.8} phase={(cx - 150) / 90} t={t} sock={t < S(4.9)} /> : <Cat x={cx} y={G} k={0.8} t={t} sock={t < S(4.9)} eyes={t > S(5.2) ? 'happy' : 'dot'} />}
      {t >= S(4.9) && drop < 1 ? <Thing it={['S', mix(cx + 60, 830, drop), mix(G - 80, G - 60, drop) - Math.sin(Math.PI * drop) * 60, 70]} i={400} /> : null}
    </View>
  );
};

const Outro: React.FC<SP> = ({t}) => (
  <View c={{x: 960, y: 560, k: 1.04 + 0.06 * e01(t, 0, S(6))}}>
    <Punch text="RANGÉE" x={430} y={420} size={130} t={t} at={S(1.3)} />
    <Label text="ou" x={960} y={400} size={72} t={t} at={S(1.9)} />
    <Punch text="CHAOS ?" x={1490} y={420} size={140} t={t} at={S(2.3)} color={C.red} line={C.ink} seed="ul.chaos" />
    <Actor t={t} pl={{x: 960, g: 980, gest: [[0, 'rest'], [1.3, 'presentL'], [2.3, 'present'], [3.3, 'wave']], face: (tt) => (tt > S(3.3) ? {...FACE.joy} : FACE.happy), look: (tt) => (tt < S(1.3) ? 0 : tt < S(2.3) ? -0.5 : tt < S(3.3) ? 0.5 : 0)}} />
    <Cat x={1240} y={980} k={0.7} t={t} eyes={t > S(3.4) ? 'happy' : 'dot'} />
  </View>
);

const Loop: React.FC<SP> = ({t}) => <OpenWithTitle t={S(5.5) + t} dur={S(5.5)} />;

const SCENES: Record<string, React.FC<SP>> = {
  open: OpenWithTitle, dots: Dots, chaos: Chaos, title: Title, n1: (p) => <Num {...p} n="1" what="LA CHAISE" gest="point" />, chair: ChairDiagram, pile: Pile,
  n2: (p) => <Num {...p} n="2" what="LE PLACARD" gest="up" />, maman: Maman, placard: Placard, n3: (p) => <Num {...p} n="3" what="LE GRAPHIQUE" gest="scratch" />,
  graph: Graph, fall: Fall, versus: Versus, camera: CameraShot, night: Night, eyes: Eyes, cat: CatShot, coupable: Coupable, lesson: Lesson,
  outro: Outro, loop: Loop,
};

// ---------------------------------------------------------------- transitions (toutes différentes)
type Tr = 'cut' | 'whip' | 'whipL' | 'wipe' | 'iris' | 'zoom' | 'page' | 'fade';
const TR: Record<string, [Tr, number]> = {
  open: ['cut', 0], dots: ['cut', 0], chaos: ['whip', 14], title: ['wipe', 16], n1: ['page', 16], chair: ['whipL', 14], pile: ['wipe', 16],
  n2: ['page', 16], maman: ['zoom', 14], placard: ['whip', 14], n3: ['page', 16], graph: ['cut', 0], fall: ['wipe', 16], versus: ['whipL', 14],
  camera: ['fade', 24], night: ['cut', 0], eyes: ['iris', 18], cat: ['whip', 14], coupable: ['wipe', 16], lesson: ['page', 16], outro: ['iris', 20],
};
const Transition: React.FC<{type: Tr; u: number; a: React.ReactNode; b: React.ReactNode; x?: number; y?: number}> = ({type, u, a, b, x = 960, y = 540}) => {
  const e = EASE.inOut(u);
  const L: React.FC<{st: React.CSSProperties; children: React.ReactNode}> = ({st, children}) => <AbsoluteFill style={{background: C.paper, ...st}}>{children}</AbsoluteFill>;
  if (type === 'whip' || type === 'whipL') {
    const d = type === 'whip' ? -1 : 1;
    return (
      <>
        <L st={{transform: `translateX(${d * 1920 * e}px)`}}>{a}</L>
        <L st={{transform: `translateX(${-d * 1920 * (1 - e)}px)`}}>{b}</L>
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}} opacity={Math.sin(Math.PI * u)}>
          {Array.from({length: 9}, (_, i) => <rect key={i} x={((i * 331) % 1400) + 100 * (1 - e)} y={80 + i * 110} width={300 + ((i * 97) % 400)} height={6} rx={3} fill={C.ink} opacity={0.5} />)}
        </svg>
      </>
    );
  }
  if (type === 'wipe') {
    const bx = -200 + 2320 * e;
    return (
      <>
        <L st={{}}>{a}</L>
        <L st={{clipPath: `inset(0 ${Math.max(0, 1920 - bx)}px 0 0)`}}>{b}</L>
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <Ink pts={[[bx - 40, -40], [bx + 30, 300], [bx - 30, 620], [bx + 40, 1120]]} smooth seed="wipe" w={150} step={60} amp={6} />
        </svg>
      </>
    );
  }
  if (type === 'iris') {
    const r = u < 0.5 ? 1400 * (1 - EASE.in(u * 2)) : 1400 * EASE.out((u - 0.5) * 2);
    return u < 0.5 ? (
      <AbsoluteFill style={{background: C.ink}}><L st={{clipPath: `circle(${r}px at ${x}px ${y}px)`}}>{a}</L></AbsoluteFill>
    ) : (
      <AbsoluteFill style={{background: C.ink}}><L st={{clipPath: `circle(${r}px at 960px 540px)`}}>{b}</L></AbsoluteFill>
    );
  }
  if (type === 'zoom') {
    return u < 0.5 ? (
      <L st={{transform: `scale(${1 + 2.5 * EASE.in(u * 2)})`, transformOrigin: `${x}px ${y}px`, opacity: 1 - EASE.in(u * 2) * 0.9}}>{a}</L>
    ) : (
      <L st={{transform: `scale(${0.7 + 0.3 * EASE.out((u - 0.5) * 2)})`, opacity: EASE.out((u - 0.5) * 2)}}>{b}</L>
    );
  }
  if (type === 'page') {
    // une page qui tourne : la nouvelle page glisse en diagonale avec un bord ombré
    const p = 2600 * (1 - e);
    return (
      <>
        <L st={{}}>{a}</L>
        <L st={{clipPath: `polygon(${p}px 0, 3000px 0, 3000px 1080px, ${p - 500}px 1080px)`}}>{b}</L>
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <Ink pts={[[p, 0], [p - 500, 1080]]} seed="page" w={LW * 1.2} step={60} />
          <path d={`M${p} 0 L${p - 500} 1080 L${p - 540} 1080 L${p - 40} 0 Z`} fill={C.ink} opacity={0.12} />
        </svg>
      </>
    );
  }
  // fade (jour -> nuit)
  return (
    <>
      <L st={{}}>{a}</L>
      <L st={{opacity: e}}>{b}</L>
    </>
  );
};

/** Découpe une phrase en morceaux de 1 à 5 mots, répartis selon la longueur. */
const chunks = (text: string, dur: number) => {
  const words = text.split(' '), out: {s: string; a: number; b: number}[] = [];
  let cur: string[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    if (/[.,:;!?…»]$/.test(w) || cur.length >= 5 || i === words.length - 1) { out.push({s: cur.join(' '), a: 0, b: 0}); cur = []; }
  });
  const tot = out.reduce((n, c) => n + c.s.length, 0);
  let acc = 0;
  out.forEach((c) => { c.a = (acc / tot) * dur; acc += c.s.length; c.b = (acc / tot) * dur; });
  return out;
};

export const BEATS = EP.beats;
export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = useFontsReady();
  const T = useMemo(() => makeTimeline(BEATS, 50), []);
  const sec = frame / 50;
  const i = Math.max(0, BEATS.findIndex((b) => frame >= T.start(b.id) && frame < T.end(b.id)));
  const beat = BEATS[i], next = BEATS[i + 1];
  const t = frame - T.start(beat.id), dur = T.dur(beat.id);
  const Cur = SCENES[beat.id];
  let body: React.ReactNode = <AbsoluteFill style={{background: C.paper}}><Cur t={t} dur={dur} /></AbsoluteFill>;
  if (next) {
    const [type, len] = TR[beat.id] ?? ['cut', 0];
    if (len > 0 && t >= dur - len) {
      const Nx = SCENES[next.id];
      const u = (t - (dur - len)) / len;
      body = <Transition type={type} u={u} a={<Cur t={t} dur={dur} />} b={<Nx t={t - dur} dur={T.dur(next.id)} />} />;
    }
  }
  const night = ['night', 'eyes', 'cat'].includes(beat.id);
  const subs: React.ReactNode[] = [];
  if (ready)
    EP.voices.forEach((v, k) => {
      const at = T.start(v.beat) / 50 + v.at;
      if (sec < at || sec > at + v.dur + 0.3) return;
      const cs = chunks(v.text, v.dur);
      cs.forEach((c, q) => {
        const last = q === cs.length - 1, x = sec - at;
        if (x >= c.a && (x < c.b || (last && x < c.b + 0.3))) {
          const n = c.s.split(' ').length, stag = Math.max(2, Math.min(6, ((c.b - c.a) * 50 * 0.6) / n));
          subs.push(<Caption key={`${k}-${q}`} text={c.s} x={960} y={1050} size={56} t={frame} at={Math.round((at + c.a) * 50)} stagger={stag} />);
        }
      });
    });
  return (
    <BoilCtx.Provider value={boilAt(frame)}>
      <AbsoluteFill style={{backgroundColor: C.paper, overflow: 'hidden'}}>
        {ready ? body : null}
        {ready ? (
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
            {subs.length ? <rect x={0} y={996} width={1920} height={84} fill={C.paper} opacity={night || beat.id === 'versus' ? 0.92 : 0.75} /> : null}
            {subs}
            {EP.abonne.map((a, k) => {
              const x = sec - a;
              if (x < 0 || x > 3) return null;
              return <Punch key={k} text="ABONNE-TOI !" x={1640} y={110} size={64} t={frame} at={Math.round(a * 50)} out={Math.round((a + 2.6) * 50)} color={C.red} />;
            })}
            <text x={1890} y={1062} textAnchor="end" fontFamily={HAND} fontSize={30} fill={C.ink} opacity={0.55}>@abdicity.3d</text>
          </svg>
        ) : null}
        <PaperTooth strength={0.85} />
        <FilmGrain strength={0.42} />
      </AbsoluteFill>
    </BoilCtx.Provider>
  );
};
