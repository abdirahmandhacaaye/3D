// « Pourquoi ta chambre n'est jamais rangée » (~2 min 49, 1920x1080, 50 i/s), style Stickman.
import React, {useMemo} from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import EP from './ep.json';
import {ellipse, type P} from '../kit/boil';
import {Camera, Sheet} from '../kit/Camera';
import {Arrow, drawP, Ink} from '../kit/Ink';
import {type Pose, reach, walk, walkEnd, type Walk} from '../kit/rig';
import {FACE, type Face, type Hand, Shadow, Stick} from '../kit/Stick';
import {blinkAt, bump, C, clamp01, EASE, HAND, LW, mix, prog, useFontsReady} from '../kit/theme';
import {Caption, Label, Punch} from '../kit/Type';
import {BoilCtx, boilAt} from '../kit/boil';
import {PaperTooth} from '../kit/Paper';
import {FilmGrain} from '../kit/Grain';
import {makeTimeline} from '../kit/timeline';
import {frontIdle, frontStand, sideStand} from '../scenes/common';
import {At, Box, Cam, Cat, Chair, G, Item, MESS, MS, NIGHT, NIGHT_INK, Room, Thing} from './props';

type SP = {t: number; dur: number};
const S = (s: number) => s * 50; // secondes -> images
const SP_ = 20; // écart des pieds de face

/** Momo de face, vivant (poids qui bouge, clignements). */
const Front: React.FC<{x: number; t: number; face?: Face; extra?: Partial<Pose>; s?: number; g?: number; hands?: [Hand, Hand]; hat?: boolean; seed?: number; ink?: string; look?: number; reachA?: P}> = ({
  x, t, face = FACE.neutral, extra = {}, s = MS, g = G, hands, hat, seed = 1, look = 0, reachA,
}) => {
  let p = frontIdle(frontStand(x, g, s, extra, SP_), t, g, s, SP_, seed);
  if (reachA) p = reach(p, 'a', reachA, 1, s);
  return (
    <g>
      <Shadow x={x} ground={g} s={s} />
      <Stick pose={p} s={s} face={face} look={look} blink={blinkAt(t, seed)} hands={hands} hat={hat} seed={hat ? 'maman' : 'momo'} />
    </g>
  );
};
/** Momo qui marche. */
const Walker: React.FC<{t: number; wk: Walk; face?: Face; upper?: Partial<Pose>}> = ({t, wk, face = FACE.neutral, upper}) => {
  const w = walk(t, wk, upper);
  return (
    <g>
      <Shadow x={w.pose.x} ground={wk.ground} s={wk.s} />
      <Stick pose={w.pose} f={w.f} s={wk.s} face={face} look={0.75} blink={blinkAt(t, 2)} sway={w.sway} seed="momo" />
    </g>
  );
};

// ---------------------------------------------------------------- scènes
const Open: React.FC<SP> = ({t}) => (
  <Camera t={t} x={960} y={600}>
    <Sheet>
      <Room />
      <Front x={800} t={t} face={t > S(2.6) ? FACE.joy : FACE.happy} extra={{aS: 40, aE: 60}} hands={['open', 'none']} />
      <Punch text="RANGÉE" x={960} y={170} size={130} t={t} at={S(2.9)} color={C.red} line={C.ink} seed="ul.rangee" />
    </Sheet>
  </Camera>
);

const Dots: React.FC<SP> = ({t}) => (
  <Sheet>
    {[0, 1, 2].map((i) => {
      const k = EASE.out(clamp01((t - S(0.4 + i * 0.6)) / 7));
      return k > 0 ? <Ink key={i} pts={ellipse(860 + i * 100, 540, 18 * mix(0.4, 1, k), 18 * mix(0.4, 1, k), 12)} closed smooth seed={`dt${i}`} fill={C.ink} w={LW * 0.6} step={10} opacity={k} /> : null;
    })}
  </Sheet>
);

const Chaos: React.FC<SP> = ({t}) => (
  <Camera t={t} x={800} y={600} punches={[{at: S(0.3), to: 1.15}]}>
    <Sheet>
      <Room mess={1} />
      <Front x={800} t={t} face={{...FACE.shock, sweat: clamp01((t - S(1)) / 60)}} extra={{aS: 40, aE: 60}} hands={['open', 'none']} />
    </Sheet>
  </Camera>
);

const Title: React.FC<SP> = ({t}) => (
  <Sheet>
    <Punch text="POURQUOI TA CHAMBRE" x={820} y={330} size={104} t={t} at={S(0.2)} />
    <Punch text="N'EST JAMAIS RANGÉE" x={820} y={490} size={118} t={t} at={S(1.2)} color={C.red} line={C.ink} seed="ul.title" />
    <Caption text="(une enquête de Momo)" x={820} y={600} size={58} t={t} at={S(2.4)} />
    <Front x={1600} t={t} face={FACE.focus} extra={{aS: 70, aE: 30}} reachA={[1660, 640]} hands={['fist', 'none']} />
    {/* la loupe */}
    <Ink pts={[[1660, 640], [1700, 590]]} seed="loupe.m" w={LW * 1.2} step={40} />
    <Ink pts={ellipse(1730, 555, 44, 44, 24)} closed smooth seed="loupe" fill="rgba(45,127,249,0.15)" color={C.ink} w={LW} step={20} />
  </Sheet>
);

const Num: React.FC<SP & {n: string; what: string}> = ({t, n, what}) => (
  <Sheet>
    <Punch text={`PROBLÈME N°${n}`} x={960} y={420} size={120} t={t} at={S(0.2)} />
    <Punch text={what} x={960} y={620} size={140} t={t} at={S(1.1)} color={C.red} line={C.ink} seed={`ul.n${n}`} />
  </Sheet>
);

const ChairDiagram: React.FC<SP> = ({t}) => {
  const labels: [string, P, P, number][] = [
    ['t-shirt porté une fois', [1250, 250], [1020, 470], 3.5],
    ['pull propre ? peut-être', [1320, 520], [1040, 600], 5.3],
    ['chaussette seule depuis 2019', [440, 380], [850, 540], 7.1],
  ];
  return (
    <Sheet>
      <Chair x={960} y={960} k={2} pile={0} />
      <At x={955} y={470} k={1.6}><Thing it={['t', 0, 0, 4]} i={501} /></At>
      <At x={965} y={600} k={1.6}><Thing it={['p', 0, 0, -6]} i={502} /></At>
      <At x={900} y={560} k={1.6}><Thing it={['S', 0, 0, -30]} i={503} /></At>
      {labels.map(([txt, lp, tip, at], i) => (
        <g key={i}>
          <Label text={txt} x={lp[0]} y={lp[1]} size={56} t={t} at={S(at)} />
          <Arrow a={[lp[0], lp[1] + 24]} b={tip} bend={30} seed={`ar${i}`} p={drawP(t, S(at) + 6, 14)} />
        </g>
      ))}
      <Label text="(jamais utilisée pour s'asseoir)" x={560} y={760} size={44} t={t} at={S(1.5)} color={C.red} />
    </Sheet>
  );
};

const Pile: React.FC<SP> = ({t}) => {
  const wk: Walk = {t0: S(0.5), steps: 8, dur: 18, x0: 520, x1: 1120, ground: G, s: MS};
  const end = walkEnd(wk);
  const pile = clamp01((t - S(5)) / S(5.2));
  const throwK = bump(t, S(4.6), 16);
  return (
    <Camera t={t} x={1150} y={560} moves={[{at: S(5), len: S(5), to: 0.86, x: 1200, y: 200}]}>
      <Sheet>
        <Room noChair />
        <Chair x={1290} pile={pile} />
        {t <= end ? <Walker t={t} wk={wk} /> : (
          <g>
            <Shadow x={1120} ground={G} s={MS} />
            <Stick pose={sideStand(1120, G, MS, {aS: -4 + 80 * throwK, aE: 12})} s={MS} face={pile > 0.8 ? FACE.shock : FACE.neutral} look={pile > 0.6 ? 0.4 : 0.75} blink={blinkAt(t, 4)} seed="momo" />
          </g>
        )}
        {t > S(10) ? <Label text="plafond" x={1500} y={120} size={44} t={t} at={S(10)} color={C.red} /> : null}
      </Sheet>
    </Camera>
  );
};

const Maman: React.FC<SP> = ({t}) => {
  // les objets volent du sol vers le placard ouvert
  const fly = (i: number, it: Item) => {
    const at = S(4.8) + i * 9, u = EASE.inOut(clamp01((t - at) / 20));
    const x = mix(it[1], 1130, u), y = mix(it[2], 650, u) - Math.sin(Math.PI * u) * 240;
    return u < 1 ? <Thing key={i} it={[it[0], x, y, it[3] + u * 360]} i={i} /> : null;
  };
  const floor = MESS.slice(3, 16);
  const closed = t > S(8.2);
  return (
    <Camera t={t} x={960} y={600}>
      <Sheet>
        <Room door={closed ? 0 : 1} bulge={closed ? 0.6 : 0} />
        {floor.map((it, i) => fly(i, it))}
        <Front x={420} t={t} face={FACE.focus} hat extra={{aS: 100, aE: 20}} hands={['point', 'none']} seed={3} />
        <Front x={820} t={t} face={t < S(4.5) ? FACE.worry : FACE.smug} look={t < S(4.5) ? -0.6 : 0.6} extra={t > S(4.5) && !closed ? {aS: 70, aE: 20, bS: -60, bE: -10} : {}} hands={t > S(4.5) ? ['open', 'open'] : undefined} />
        <g>{/* la bulle de Maman */}</g>
      </Sheet>
      <Sheet>
        <Bubble2 t={t} />
      </Sheet>
    </Camera>
  );
};
import {Bubble} from '../kit/Bubble';
const Bubble2: React.FC<{t: number}> = ({t}) => (
  <Bubble x={420} y={250} w={560} h={190} tail={[440, 420]} t={t} at={S(0.5)} out={S(4.6)} seed="bm">
    <text x={420} y={268} textAnchor="middle" fontFamily={HAND} fontSize={66} fill={C.ink}>Range ta chambre !</text>
  </Bubble>
);

const Placard: React.FC<SP> = ({t}) => {
  const burst = S(8);
  const open = t > burst;
  const bulge = open ? 0 : 0.6 + 0.25 * Math.sin(t / 5) * clamp01((t - S(6.5)) / 20);
  const wk: Walk = {t0: S(6), steps: 6, dur: 18, x0: 900, x1: 380, ground: G, s: MS};
  const fall = (i: number, it: Item) => {
    const u = EASE.out(clamp01((t - burst - i * 2) / 24));
    const x = mix(1130, 1190 + ((i * 97) % 600), u), y = mix(600 + (i % 5) * 50, 905 + (i % 3) * 8, u);
    return <Thing key={i} it={[it[0], x, y, it[3] + u * 200]} i={i} />;
  };
  return (
    <Camera t={t} x={1100} y={640} punches={[{at: burst, to: 1.12, x: 1100, y: 640}]}>
      <Sheet>
        <Room door={open ? 1 : 0} bulge={bulge} />
        {open ? MESS.map((it, i) => fall(i, it)) : null}
        {t < S(6) ? (
          <g>
            <Shadow x={900} ground={G} s={MS} />
            <Stick pose={sideStand(900, G, MS, {lean: -10, aS: -30, aE: -10}, 1)} f={1} s={MS} face={t > S(3.5) ? FACE.smug : FACE.focus} look={-0.5} blink={blinkAt(t, 6)} seed="momo" />
          </g>
        ) : <Walker t={t} wk={wk} face={FACE.happy} />}
        {open ? <Punch text="BADABOUM" x={1450} y={330} size={120} t={t} at={burst + 2} color={C.red} /> : null}
      </Sheet>
    </Camera>
  );
};

// le graphique du désordre
const GX = (i: number) => 380 + i * 280;
const GY = [820, 720, 580, 330, 820];
const lineY = (x: number, drop: number) => {
  const xs = [GX(0), GX(1), GX(2), GX(3)];
  if (x <= xs[0]) return GY[0];
  for (let i = 0; i < 3; i++) if (x <= xs[i + 1]) return mix(GY[i], GY[i + 1], (x - xs[i]) / (xs[i + 1] - xs[i]));
  return mix(GY[3], GY[3], 0) + drop * 0;
};
const Axes: React.FC<{t: number; at: number; days: number; red: number}> = ({t, at, days, red}) => {
  const jours = ['LUN', 'MAR', 'MER', 'JEU', 'VEN'];
  const pts: P[] = [[GX(0), GY[0]], [GX(1), GY[1]], [GX(2), GY[2]], [GX(3), GY[3]]];
  return (
    <g>
      <Ink pts={[[300, 150], [300, 860], [1720, 860]]} seed="ax" p={drawP(t, at, 20)} step={40} />
      <Label text="désordre" x={330} y={130} size={50} t={t} at={at + 20} anchor="start" />
      {jours.map((j, i) => <Label key={j} text={j} x={GX(i)} y={920} size={48} t={t} at={S(days + i * 2)} />)}
      <Ink pts={pts} seed="gline" p={red} color={C.red} w={LW * 1.2} step={30} />
    </g>
  );
};
const Graph: React.FC<SP> = ({t}) => {
  // la ligne avance jour par jour (lun 4.6 s, mar 6.6, mer 8.6, jeu 10.6)
  const red = clamp01((t - S(4.8)) / S(6.2));
  const mx = mix(GX(0), GX(3), EASE.inOut(red));
  const my = lineY(mx, 0);
  const s = 0.72;
  const pose = sideStand(mx, my, s, {lean: 6 + 14 * red, aS: 40, aE: 20, bS: -40, bE: -20});
  return (
    <Sheet>
      <Axes t={t} at={S(0.4)} days={4.6} red={red} />
      <Stick pose={pose} s={s} face={red > 0.7 ? FACE.worry : FACE.happy} look={0.75} blink={blinkAt(t, 8)} hands={['open', 'open']} seed="momo" />
      {red > 0.98 ? <Label text="on ne voit plus le sol" x={1400} y={280} size={46} t={t} at={S(11.3)} color={C.red} /> : null}
    </Sheet>
  );
};
const Fall: React.FC<SP> = ({t}) => {
  const drop = S(2.6);
  const u = EASE.in(clamp01((t - drop) / 22));
  const s = 0.72, x = GX(3);
  const y = mix(GY[3], 860, u);
  const falling = t > drop;
  const landed = t > drop + 22;
  return (
    <Sheet>
      <Ink pts={[[300, 150], [300, 860], [1720, 860]]} seed="ax" step={40} />
      {['LUN', 'MAR', 'MER', 'JEU', 'VEN'].map((j, i) => <Label key={j} text={j} x={GX(i)} y={920} size={48} t={t} at={0} />)}
      <Label text="désordre" x={330} y={130} size={50} t={t} at={0} anchor="start" />
      <Ink pts={[[GX(0), GY[0]], [GX(1), GY[1]], [GX(2), GY[2]], [GX(3), GY[3]], ...(t > drop - 6 ? ([[GX(3) + 40, GY[3]], [GX(4), GY[4]]] as P[]) : [])]} seed="gline2" color={C.red} w={LW * 1.2} step={30} />
      {t < drop - 6 ? <Ink pts={[[GX(3), GY[3]], [GX(3) + 40, GY[3]]]} seed="g3" color={C.red} w={LW * 1.2} step={30} /> : null}
      {/* Maman arrive à droite */}
      <Front x={1620} t={t} face={FACE.focus} hat s={0.72} g={860} extra={{aS: 100, aE: 20}} hands={['point', 'none']} seed={3} />
      {!landed ? (
        <g transform={falling ? `rotate(${-70 * u} ${x} ${y - 100})` : undefined}>
          <Stick pose={sideStand(x, y, s, falling ? {aS: 150, aE: 20, bS: 160, bE: 30} : {lean: 20, aS: 40, aE: 20, bS: -40, bE: -20})} s={s} face={falling ? FACE.shock : FACE.worry} look={0.5} seed="momo" hands={['open', 'open']} />
        </g>
      ) : (
        <g transform={`rotate(-90 ${x} 840)`}>
          <Stick pose={sideStand(x, 860, s, {aS: 120, aE: 30})} s={s} face={FACE.dizzy} seed="momo" />
        </g>
      )}
      {falling && !landed ? [0, 1, 2].map((i) => <Ink key={i} pts={[[x - 40 + i * 40, y - 380], [x - 40 + i * 40, y - 260]]} seed={`sp${i}`} w={LW * 0.6} step={40} />) : null}
    </Sheet>
  );
};

const Versus: React.FC<SP> = ({t}) => (
  <Sheet>
    <At x={0} y={150} k={0.5}><Room /></At>
    <rect x={960} y={0} width={960} height={1080} fill={NIGHT} />
    <At x={960} y={150} k={0.5}><Room mess={1} ink={NIGHT_INK} fill={NIGHT} /></At>
    <Ink pts={[[960, 40], [960, 1040]]} seed="vs" w={LW * 1.2} step={40} />
    <Punch text="JOUR" x={480} y={170} size={120} t={t} at={S(0.3)} />
    <Punch text="NUIT" x={1440} y={170} size={120} t={t} at={S(0.9)} color={C.red} />
    <Label text="rangée" x={480} y={720} size={56} t={t} at={S(1.5)} />
    <Label text="??!" x={1440} y={720} size={56} t={t} at={S(3.5)} color={NIGHT_INK} />
  </Sheet>
);

const CameraShot: React.FC<SP> = ({t}) => {
  const put = EASE.out(clamp01((t - S(1)) / 12));
  return (
    <Camera t={t} x={1560} y={640} moves={[{at: 0, len: S(5), to: 1.08}]}>
      <Sheet>
        <Room />
        <Front x={1240} t={t} face={t > S(2.5) ? {...FACE.smug, eyes: 'half'} : FACE.focus} extra={{aS: 60, aE: 40}} reachA={[mix(1300, 1500, put), mix(640, 680, put)]} hands={['fist', 'none']} />
        <Cam x={mix(1320, 1540, put)} y={mix(650, 700, put)} t={t} />
      </Sheet>
    </Camera>
  );
};

const Dark: React.FC<{children?: React.ReactNode; mess?: number; basket?: number; cat?: React.ReactNode}> = ({children, mess = 0, basket = 0}) => (
  <g>
    <rect x={-200} y={-200} width={2400} height={1500} fill={NIGHT} />
    <Room ink={NIGHT_INK} fill={NIGHT} mess={mess} basket={basket} />
    {/* Momo dort dans son lit */}
    <Ink pts={ellipse(215, 690, 34, 34, 20)} closed smooth seed="sleep.h" color={NIGHT_INK} fill={NIGHT} w={LW * 0.9} step={20} />
    <Ink pts={[[250, 730], [300, 690], [580, 700], [580, 730]]} closed seed="sleep.d" color={NIGHT_INK} fill={NIGHT} w={LW * 0.9} step={30} />
    {children}
  </g>
);
const Night: React.FC<SP> = ({t}) => (
  <Sheet>
    <Dark>
      {['Z', 'z', 'Z'].map((z, i) => {
        const u = (t / 80 + i / 3) % 1;
        return <text key={i} x={260 + u * 80} y={640 - u * 140} fontFamily={HAND} fontSize={50 + i * 10} fill={NIGHT_INK} opacity={1 - u}>{z}</text>;
      })}
      <Cam x={1540} y={700} t={t} ink={NIGHT_INK} fill={NIGHT} />
      <Punch text="3:00" x={1500} y={230} size={150} t={t} at={S(0.2)} color={C.red} />
    </Dark>
  </Sheet>
);
const Eyes: React.FC<SP> = ({t}) => {
  const a = EASE.out(clamp01((t - S(1)) / 14));
  const bl = bump(t, S(3.2), 10);
  return (
    <Camera t={t} x={400} y={870} moves={[{at: 0, len: S(4), to: 1.5}]}>
      <Sheet>
        <Dark />
        <g opacity={a}>
          <ellipse cx={360} cy={870} rx={12} ry={Math.max(1, 15 * (1 - bl))} fill="#FFF6C8" />
          <ellipse cx={420} cy={870} rx={12} ry={Math.max(1, 15 * (1 - bl))} fill="#FFF6C8" />
        </g>
      </Sheet>
    </Camera>
  );
};

const CatShot: React.FC<SP> = ({t}) => {
  // Pixel sort de sous le lit, fait voler une chaussette, pousse un livre du bureau, renverse le panier.
  const out = EASE.out(clamp01((t - S(0.4)) / 20));
  const cx = t < S(4) ? mix(380, 900, EASE.inOut(clamp01((t - S(1.5)) / S(2)))) : t < S(6.5) ? mix(900, 1560, EASE.inOut(clamp01((t - S(4)) / S(1.2)))) : mix(1560, 760, EASE.inOut(clamp01((t - S(6.5)) / S(1.4))));
  const cy = t > S(4.2) && t < S(6.5) ? 700 : G;
  const paw = bump(t, S(3), 12) + bump(t, S(5.2), 12) + bump(t, S(8), 12);
  const sock = EASE.out(clamp01((t - S(3)) / 24));
  const book = EASE.in(clamp01((t - S(5.3)) / 14));
  const tip = EASE.inOut(clamp01((t - S(8)) / 14));
  const f = t > S(6.5) && t < S(8.8) ? -1 : 1;
  return (
    <Camera t={t} x={900} y={760} punches={[{at: S(0.4), to: 1.15, x: 400, y: 860}]}>
      <Sheet>
        <Dark mess={0} basket={tip} />
        {t > S(3) ? <Thing it={['S', mix(960, 1200, sock), mix(900, 910, sock) - Math.sin(Math.PI * sock) * 260, sock * 540]} i={301} ink={NIGHT_INK} /> : null}
        <Thing it={['b', mix(1620, 1700, book), mix(688, 918, book), book * 160]} i={302} ink={NIGHT_INK} fill={NIGHT} />
        {tip > 0.5 ? [['t', 560, 910, 30], ['p', 480, 905, -60], ['s', 420, 915, 10]].map((it, i) => <Thing key={i} it={it as Item} i={310 + i} ink={NIGHT_INK} fill={NIGHT} />) : null}
        <g opacity={out}>
          <Cat x={cx} y={cy} k={0.8} f={f} t={t} eyes="glow" ink={NIGHT_INK} fill={NIGHT} paw={paw} />
        </g>
      </Sheet>
    </Camera>
  );
};

const Coupable: React.FC<SP> = ({t}) => (
  <Camera t={t} x={760} y={700} punches={[{at: S(0.8), to: 1.12}]}>
    <Sheet>
      <Room mess={1} />
      <Cat x={760} y={G} k={1.7} t={t} eyes={t > S(4.2) && t < S(6) ? 'happy' : 'dot'} blink={bump(t, S(3), 10)} />
      <Punch text="COUPABLE" x={760} y={250} size={140} t={t} at={S(0.8)} color={C.red} line={C.ink} seed="ul.coup" />
      <Arrow a={[620, 320]} b={[700, 560]} bend={-30} seed="ar.coup" p={drawP(t, S(1.4), 14)} color={C.red} />
      <Front x={1500} t={t} face={{...FACE.shock, sweat: 0.6}} look={-0.6} extra={{aS: -60, aE: 20}} />
    </Sheet>
  </Camera>
);

const Lesson: React.FC<SP> = ({t}) => {
  const cx = mix(200, 560, EASE.inOut(clamp01((t - S(1)) / S(3.5))));
  const drop = EASE.in(clamp01((t - S(5.6)) / 12));
  return (
    <Sheet>
      <Room />
      <Box x={830} y={G + 10} />
      <Front x={1060} t={t} face={FACE.happy} look={-0.5} extra={{aS: -50, aE: -30}} />
      <Cat x={cx} y={G} k={0.8} t={t} sock={t < S(5.6)} paw={0} eyes={t > S(6) ? 'happy' : 'dot'} />
      {t >= S(5.6) && drop < 1 ? <Thing it={['S', mix(cx + 40, 830, drop), mix(G - 80, G - 60, drop), 70]} i={400} /> : null}
    </Sheet>
  );
};

const Outro: React.FC<SP> = ({t}) => (
  <Sheet>
    <Punch text="RANGÉE" x={430} y={420} size={120} t={t} at={S(1.6)} />
    <Label text="ou" x={960} y={400} size={70} t={t} at={S(2.2)} />
    <Punch text="CHAOS ?" x={1490} y={420} size={130} t={t} at={S(2.6)} color={C.red} line={C.ink} seed="ul.chaos" />
    <Front x={960} t={t} face={FACE.happy} extra={{aS: 120 + 14 * Math.sin(t / 5) * clamp01((t - S(0.5)) / 20), aE: 30}} hands={['open', 'none']} />
  </Sheet>
);

const Loop: React.FC<SP> = ({t}) => <Open t={t + S(7)} dur={S(7)} />;

const SCENES: Record<string, React.FC<SP>> = {
  open: Open, dots: Dots, chaos: Chaos, title: Title, n1: (p) => <Num {...p} n="1" what="LA CHAISE" />, chair: ChairDiagram, pile: Pile,
  n2: (p) => <Num {...p} n="2" what="LE PLACARD MAGIQUE" />, maman: Maman, placard: Placard, n3: (p) => <Num {...p} n="3" what="LE GRAPHIQUE" />,
  graph: Graph, fall: Fall, versus: Versus, camera: CameraShot, night: Night, eyes: Eyes, cat: CatShot, coupable: Coupable, lesson: Lesson,
  outro: Outro, loop: Loop,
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
  const subs: React.ReactNode[] = [];
  if (ready)
    EP.voices.forEach((v, k) => {
      const at = T.start(v.beat) / 50 + v.at;
      if (sec < at || sec > at + v.dur + 0.3) return;
      const cs = chunks(v.text, v.dur);
      cs.forEach((c, q) => {
        const last = q === cs.length - 1;
        const x = sec - at;
        if (x >= c.a && (x < c.b || (last && x < c.b + 0.3))) {
          const n = c.s.split(' ').length, stag = Math.max(2, Math.min(6, ((c.b - c.a) * 50 * 0.6) / n));
          subs.push(
            <g key={`${k}-${q}`}>
              <Caption text={c.s} x={960} y={1048} size={54} t={frame} at={Math.round((at + c.a) * 50)} stagger={stag} color={v.beat === 'versus' || v.beat === 'night' || v.beat === 'eyes' ? C.ink : C.ink} />
            </g>,
          );
        }
      });
    });
  const night = ['versus', 'night', 'eyes', 'cat'].some((b) => frame >= T.start(b) && frame < T.end(b));
  return (
    <BoilCtx.Provider value={boilAt(frame)}>
      <AbsoluteFill style={{backgroundColor: C.paper, overflow: 'hidden'}}>
        {ready
          ? BEATS.map((b) => {
              const Sc = SCENES[b.id];
              return (
                <Sequence key={b.id} from={T.start(b.id)} durationInFrames={T.dur(b.id)} layout="none">
                  <Sc t={frame - T.start(b.id)} dur={T.dur(b.id)} />
                </Sequence>
              );
            })
          : null}
        {ready ? (
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
            {/* bande blanche sous les sous-titres (la nuit aussi) */}
            {subs.length ? <rect x={0} y={990} width={1920} height={90} fill={C.paper} opacity={night ? 0.92 : 0} /> : null}
            {subs}
            {EP.abonne.map((a, k) => {
              const x = sec - a;
              if (x < 0 || x > 3) return null;
              return <Punch key={k} text="ABONNE-TOI !" x={1640} y={110} size={64} t={frame} at={Math.round(a * 50)} out={Math.round((a + 2.6) * 50)} color={C.red} />;
            })}
            <text x={1890} y={1062} textAnchor="end" fontFamily={HAND} fontSize={30} fill={night ? NIGHT_INK : C.ink} opacity={0.55}>@abdicity.3d</text>
          </svg>
        ) : null}
        <PaperTooth strength={0.85} />
        <FilmGrain strength={0.42} />
      </AbsoluteFill>
    </BoilCtx.Provider>
  );
};
