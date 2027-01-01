// The paper puppet: an ORIGINAL cut-out kid, ~3.2 heads tall, with ears, a nose, cheeks, separate oval eyes with dot
// pupils, mitten hands with a thumb, patterned clothes and brass split pins at the shoulders and elbows (that is where
// the arms rotate). Origin = between the soles; 1 unit = 1 px at s = 1 (about 560 px tall). holdR / holdL = any
// paper prop drawn upright in that hand, centred on the palm (a phone, a mug, a sign). look.build gives each puppet its
// own body: wider or narrower (w), a bigger or smaller head, longer or shorter legs, so a cast never looks stamped out.
import React from 'react';
import {C, shade} from './theme';
import {blob, box, cut, G, P, Pin, poly} from './paper';

export type Mouth = 'smile' | 'flat' | 'mid' | 'open' | 'o' | 'grin' | 'frown' | 'wavy' | 'smirk' | 'grit';
export type Hair = 'messy' | 'bob' | 'bald' | 'puffs' | 'curly' | 'buzz' | 'ponytail' | 'cap' | 'long';
export type Look = {
  seed: number; skin: string; hair: string; style: Hair; top: string; top2: string;
  pattern: 'hoodie' | 'stripes' | 'dots' | 'collar' | 'plain' | 'tie' | 'overalls'; pants: string; shoes: string;
  hat?: string; glasses?: boolean; mustache?: boolean;
  /** body shape (all 1 = the default kid): w = torso + shoulder width, head = head size, legs = leg length */
  build?: {w?: number; head?: number; legs?: number};
};
/** Arms: [shoulder, elbow] degrees (shoulder + = out/up from the body, elbow + = forearm swings toward the body).
 *  Legs: + = foot to screen-right. dir = facing (0 front, 1 right, -1 left). lift = body offset (px, + = down). */
export type Pose = {aL?: [number, number]; aR?: [number, number]; lL?: number; lR?: number; tilt?: number; lift?: number; lean?: number; turn?: number; dir?: -1 | 0 | 1; sit?: boolean};
/** lids 0 open .. 1 shut, look = pupils (-1..1), eyes = eye size, pupil = pupil size, sweat = 0..1 drop slide. */
export type Face = {mouth?: Mouth; brows?: 'calm' | 'up' | 'mad' | 'sad'; lids?: number; look?: [number, number]; eyes?: number; pupil?: number; sweat?: number};

export const LEG = 150; // hip pivot to sole
const HIP = -150, SX = 74, SY = -328, UA = 86, FA = 70, HY = -458;
const INK = C.ink;

const MOUTH: Record<Mouth, string> = {
  smile: 'M-22 -5Q0 21 22 -5Q0 7 -22 -5Z',
  flat: 'M-16 -3.5L16 -3.5Q18 0 16 3.5L-16 3.5Q-18 0 -16 -3.5Z',
  mid: 'M-13 0Q-13 -9 0 -9Q13 -9 13 0Q13 10 0 10Q-13 10 -13 0Z',
  open: 'M-22 -8L22 -8Q23 22 0 26Q-23 22 -22 -8Z',
  o: 'M-9 0Q-9 -12 0 -12Q9 -12 9 0Q9 12 0 12Q-9 12 -9 0Z',
  grin: 'M-32 -9Q0 32 32 -9Q0 1 -32 -9Z',
  frown: 'M-19 8Q0 -12 19 8Q0 -1 -19 8Z',
  wavy: 'M-24 2Q-18 -5 -12 2T0 2T12 2T24 0L24 6Q18 0 12 7T0 7T-12 7T-24 8Z',
  smirk: 'M-18 3Q6 13 24 -9Q8 5 -18 3Z',
  grit: 'M-26 -13L26 -13Q33 -13 33 -6L33 6Q33 13 26 13L-26 13Q-33 13 -33 6L-33 -6Q-33 -13 -26 -13Z',
};

/** Two-bone reach: [shoulder, elbow] that put the RIGHT-side hand on (hx, hy) in body coords (elbow out and down).
 *  For the left arm call reach(-hx, hy). */
export const reach = (hx: number, hy: number): [number, number] => {
  const L2 = FA + 16, dx = hx - SX, dy = hy - SY;
  const D = Math.min(UA + L2 - 1, Math.max(Math.abs(UA - L2) + 1, Math.hypot(dx, dy)));
  const a = Math.atan2(dy, dx), k = Math.acos((UA * UA + D * D - L2 * L2) / (2 * UA * D));
  const cand = [a + k, a - k].map((t) => [SX + Math.cos(t) * UA, SY + Math.sin(t) * UA]);
  const [ex, ey] = cand[0][0] > cand[1][0] ? cand[0] : cand[1];
  const tx = SX + (dx / Math.hypot(dx, dy)) * D, ty = SY + (dy / Math.hypot(dx, dy)) * D;
  const p1 = Math.atan2(-(ex - SX), ey - SY), p12 = Math.atan2(-(tx - ex), ty - ey);
  const deg = (r: number) => (r * 180) / Math.PI;
  return [-deg(p1), deg(p12 - p1)];
};

const Hairdo: React.FC<{lk: Look; part: 'back' | 'front'; t: number}> = ({lk, part, t}) => {
  const h = lk.hair, s = lk.seed, dx = t * 8;
  if (part === 'back') {
    if (lk.style === 'bob') return <P d={blob(s + 40, 0, 4, 114, 106, 1.4, 2.4)} fill={h} tex={3} />;
    if (lk.style === 'ponytail') return <P d={blob(s + 41, 96, 26, 30, 62, 1.2)} fill={h} tex={3} sh={1} />;
    if (lk.style === 'puffs') return <G sh={1}><P d={blob(s + 42, -72, -84, 48, 46, 1.6)} fill={h} /><P d={blob(s + 43, 72, -84, 48, 46, 1.6)} fill={h} /></G>;
    if (lk.style === 'long') return <P d={cut(s + 63, [[-108, -30], [108, -30], [124, 168], [64, 182], [0, 172], [-64, 182], [-124, 168]], 40)} fill={h} tex={3} sh={1} />;
    return null;
  }
  switch (lk.style) {
    case 'messy': {
      const spikes = Array.from({length: 17}, (_, i): [number, number] => [Math.cos(Math.PI * (1 + i / 16)) * 104 * (i % 2 ? 1.17 : 1) + dx, Math.sin(Math.PI * (1 + i / 16)) * 98 * (i % 2 ? 1.17 : 1) - 16]);
      const fringe: [number, number][] = [[92, -30], [70, -48], [54, -30], [30, -52], [10, -32], [-14, -54], [-36, -32], [-60, -50], [-84, -30]].map(([x, y]) => [x + dx, y]);
      return <P d={poly(s + 44, [...spikes, ...fringe], 0.8, 14)} fill={h} tex={3} sh={1} />;
    }
    case 'bob':
      return <G sh={1}><P d={blob(s + 45, -86 + dx, 18, 26, 72, 1.1)} fill={h} tex={3} /><P d={blob(s + 46, 86 + dx, 18, 26, 72, 1.1)} fill={h} tex={2} /></G>;
    case 'bald':
      return <G sh={1}><P d={blob(s + 47, -90, -20, 20, 30, 1.2)} fill={h} /><P d={blob(s + 48, 90, -20, 20, 30, 1.2)} fill={h} /></G>;
    case 'curly': {
      const curls = Array.from({length: 9}, (_, i) => Math.PI * (1.08 + (0.84 * i) / 8)).map((a, i) => <P key={i} d={blob(s + 50 + i, Math.cos(a) * 92 + dx, Math.sin(a) * 84 - 22, 30, 28, 1.4)} fill={h} tex={i} />);
      return <G sh={1}><P d={blob(s + 49, dx, -40, 96, 58, 1.2)} fill={h} />{curls}</G>;
    }
    case 'puffs':
    case 'buzz':
    case 'ponytail':
    case 'long':
      return <P d={cut(s + 60, [[-102 + dx, -12], [-80 + dx, -70], [-30 + dx, -98], [30 + dx, -98], [80 + dx, -70], [102 + dx, -12], [70 + dx, -44], [0 + dx, -56], [-70 + dx, -44]], 26, 0.8)} fill={h} tex={3} sh={1} />;
    case 'cap': {
      const c = lk.hat ?? C.blue;
      return <G sh={1}><P d={blob(s + 61, dx, -46, 104, 64, 1, 2.4)} fill={c} /><P d={blob(s + 62, dx * 2.5 + 24, -24, 96, 17, 0.8, 3)} fill={shade(c, -0.2)} tex={2} /><circle cx={dx} cy={-108} r={7} fill={shade(c, -0.25)} /></G>;
    }
    default:
      return null;
  }
};

export const Toon: React.FC<{id: string; look: Look; x: number; y: number; s?: number; pose?: Pose; face?: Face; holdR?: React.ReactNode; holdL?: React.ReactNode; front?: React.ReactNode}> = ({id, look: lk, x, y, s = 1, pose = {}, face = {}, holdR, holdL, front}) => {
  const {aL = [8, 6], aR = [8, 6], tilt = 0, lift = 0, lean = 0, turn = 0, dir = 0, sit = false} = pose;
  const {mouth = 'smile', brows = 'calm', lids = 0, look = [0, 0], eyes = 1, pupil = 1, sweat} = face;
  const sd = lk.seed, top = lk.top, skinD = shade(lk.skin, -0.12), cheek = lk.skin === C.skin3 ? '#B9605A' : shade('#F0857F', 0.18);
  const W = lk.build?.w ?? 1, HS = lk.build?.head ?? 1, LG = lk.build?.legs ?? 1;
  const lL = pose.lL ?? (dir ? 0 : -4), lR = pose.lR ?? (dir ? 0 : 4), hipX = (dir ? 14 : 30) * W, legLen = (sit ? 74 : 118) * LG;
  const up = (LG - 1) * 118; // longer legs lift everything above the hips (the soles stay on the ground)
  const tx = turn * 14;
  const torso: [number, number][] = [[-78 * W, -352], [78 * W, -352], [92 * W, -150], [-92 * W, -150]];

  const leg = (side: -1 | 1, ang: number) => (
    <g transform={`translate(${side * hipX} ${HIP - up}) rotate(${-ang})`}>
      <P d={box(sd + (side > 0 ? 3 : 1), -22, -16, 44, legLen + 12, 16)} fill={dir && side === dir ? shade(lk.pants, -0.1) : lk.pants} tex={side > 0 ? 1 : 0} sh={1} />
      <P d={blob(sd + (side > 0 ? 4 : 2), (dir || side) * 11, legLen + 6, 34, 16, 0.8, 2.2)} fill={lk.shoes} tex={2} sh={1} />
    </g>
  );
  const arm = (side: -1 | 1, a: [number, number], held: React.ReactNode) => (
    <g transform={`translate(${side * SX * W} ${SY}) scale(${side} 1)`}>
      <G sh={1} tf={`rotate(${-a[0]})`}>
        <P d={box(sd + 10 + side, -20, -20, 40, UA + 28, 18)} fill={top} tex={side > 0 ? 1 : 3} />
        {lk.pattern === 'stripes' ? [26, 60].map((yy, i) => <P key={i} d={box(sd + 90 + i + side, -20, yy, 40, 14, 1)} fill={lk.top2} tex={i} />) : null}
        {lk.pattern === 'dots' ? [[-6, 22], [8, 52], [-5, 80]].map(([dx, yy], i) => <circle key={i} cx={dx} cy={yy} r={7} fill={lk.top2} />) : null}
        <Pin x={0} y={0} r={6} />
        <g transform={`translate(0 ${UA}) rotate(${a[1]})`}>
          <P d={box(sd + 12 + side, -18, -14, 36, FA + 6, 16)} fill={top} tex={side > 0 ? 2 : 0} />
          {lk.pattern === 'stripes' ? <P d={box(sd + 94 + side, -18, 22, 36, 13, 1)} fill={lk.top2} tex={2} /> : null}
          {lk.pattern === 'dots' ? <circle cx={4} cy={28} r={7} fill={lk.top2} /> : null}
          <P d={box(sd + 14 + side, -19, FA - 16, 38, 15, 6)} fill={shade(top, -0.16)} tex={1} />
          {held ? <g transform={`translate(0 ${FA + 14}) rotate(${a[0] - a[1]}) scale(${side} 1)`}>{held}</g> : null}
          <P d={blob(sd + 18 + side, 0, FA + 16, 22, 25, 0.9)} fill={lk.skin} tex={2} />
          <P d={blob(sd + 20 + side, -16, FA + 6, 9, 13, 0.6)} fill={lk.skin} tex={3} />
          <Pin x={0} y={0} r={5} />
        </g>
      </G>
    </g>
  );
  const eye = (side: -1 | 1) => {
    const ex = side * 31 + tx, ey = -6, rx = 18 * eyes, ry = 24 * eyes, cid = `${id}-e${side}`;
    return (
      <g key={side}>
        <clipPath id={cid}><ellipse cx={ex} cy={ey} rx={rx} ry={ry} /></clipPath>
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="#FFFDF7" />
        <circle cx={ex + look[0] * 7 * eyes} cy={ey + look[1] * 9 * eyes} r={7.5 * pupil} fill={INK} />
        <circle cx={ex + look[0] * 7 * eyes - 2.4 * pupil} cy={ey + look[1] * 9 * eyes - 2.6 * pupil} r={2.1 * pupil} fill="#FFFFFF" />
        {lids > 0.02 ? (
          <g clipPath={`url(#${cid})`}>
            <rect x={ex - rx - 2} y={ey - ry - 2} width={rx * 2 + 4} height={(ry * 2 + 4) * lids} fill={lk.skin} />
            <rect x={ex - rx - 2} y={ey - ry - 2 + (ry * 2 + 4) * lids - 3} width={rx * 2 + 4} height={3.5} fill={INK} />
          </g>
        ) : null}
      </g>
    );
  };
  const browY = brows === 'up' ? -54 : brows === 'mad' ? -40 : brows === 'sad' ? -47 : -45;
  const browR = brows === 'mad' ? 15 : brows === 'sad' ? -13 : brows === 'up' ? -6 : 0;
  const hasHood = lk.pattern === 'hoodie';

  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <G sh={2}>
        <g transform={`translate(0 ${lift})`}>
          {leg(-1, lL)}
          {leg(1, lR)}
          <g transform={`translate(0 ${-up}) rotate(${lean} 0 ${HIP})`}>
            <clipPath id={`${id}-torso`}><path d={cut(sd + 30, torso, 26)} /></clipPath>
            <P d={cut(sd + 30, torso, 26)} fill={top} tex={0} />
            <g clipPath={`url(#${id}-torso)`}>
              {lk.pattern === 'stripes' ? [0, 1, 2, 3, 4, 5].map((i) => <P key={i} d={box(sd + 70 + i, -100 * W, -340 + i * 34, 200 * W, 15, 1)} fill={lk.top2} tex={i} />) : null}
              {lk.pattern === 'dots' ? [0, 1, 2, 3, 4].flatMap((r) => [0, 1, 2, 3, 4].map((c) => <circle key={`${r}${c}`} cx={(-80 + c * 40 + (r % 2) * 20) * W} cy={-330 + r * 40} r={8} fill={lk.top2} />)) : null}
              {hasHood ? <P d={box(sd + 31, -62 * W, -238, 124 * W, 58, 18)} fill={shade(top, -0.13)} tex={2} sh={1} /> : null}
              {lk.pattern === 'overalls' ? (
                <G sh={1}>
                  <P d={cut(sd + 37, [[-60 * W, -292], [60 * W, -292], [66 * W, -140], [-66 * W, -140]], 10)} fill={lk.top2} tex={1} />
                  <P d={box(sd + 38, -26 * W, -270, 52 * W, 36, 6)} fill={shade(lk.top2, -0.14)} tex={2} />
                  {[-1, 1].map((sd2) => <P key={sd2} d={box(sd + 39 + sd2, sd2 * 46 * W - 9, -356, 18, 70, 4)} fill={lk.top2} tex={3} />)}
                </G>
              ) : null}
            </g>
            {lk.pattern === 'overalls' ? [-1, 1].map((sd2) => <Pin key={sd2} x={sd2 * 46 * W} y={-292} r={6} />) : null}
            {hasHood ? <g><P d={blob(sd + 32, 0, -354, 86 * W, 30, 1)} fill={shade(top, -0.24)} tex={3} />{[-24, 18].map((x, i) => <P key={i} d={box(sd + 33 + i, x * W, -346, 6, 60, 3)} fill={C.cream} sh={1} />)}</g> : null}
            {lk.pattern === 'collar' || lk.pattern === 'tie' ? <G sh={1}><P d={poly(sd + 35, [[-46 * W, -350], [0, -350], [-6, -312]])} fill={lk.pattern === 'tie' ? C.paper : lk.top2} /><P d={poly(sd + 36, [[0, -350], [46 * W, -350], [6, -312]])} fill={lk.pattern === 'tie' ? C.paper : lk.top2} /></G> : null}
            {lk.pattern === 'tie' ? (
              <G sh={1}>
                <P d={cut(sd + 47, [[-13, -344], [13, -344], [9, -322], [-9, -322]], 4)} fill={shade(lk.top2, -0.15)} tex={2} />
                <P d={poly(sd + 48, [[-9, -324], [9, -324], [20, -206], [0, -182], [-20, -206]], 0.5)} fill={lk.top2} tex={1} />
                <P d={box(sd + 49, -16, -270, 32, 9, 2)} fill={shade(lk.top2, 0.25)} tex={3} />
              </G>
            ) : null}
            {arm(-1, aL, holdL)}
            {arm(1, aR, holdR)}
            {front}
            <g transform={`translate(0 ${HY}) rotate(${tilt} 0 90) translate(0 90) scale(${HS}) translate(0 -90)`}>
              {!(turn > 0.45) ? <P d={blob(sd + 36, -97 + tx * 0.5, 4, 18, 22, 0.8)} fill={lk.skin} tex={1} sh={1} /> : null}
              {!(turn < -0.45) ? <P d={blob(sd + 37, 97 + tx * 0.5, 4, 18, 22, 0.8)} fill={lk.skin} tex={2} sh={1} /> : null}
              <Hairdo lk={lk} part="back" t={turn} />
              <P d={blob(sd + 38, 0, 0, 98, 90, 1.2, 2.5)} fill={lk.skin} tex={0} sh={1} />
              <P d={blob(sd + 39, -60 + tx * 0.7, 34, 13, 11, 0.6)} fill={cheek} tex={1} />
              <P d={blob(sd + 40, 60 + tx * 0.7, 34, 13, 11, 0.6)} fill={cheek} tex={2} />
              {eye(-1)}
              {eye(1)}
              <P d={box(sd + 41, -47 + tx, browY - 4, 32, 9, 4)} fill={shade(lk.hair, -0.1)} tf={`rotate(${browR} ${-31 + tx} ${browY})`} />
              <P d={box(sd + 42, 15 + tx, browY - 4, 32, 9, 4)} fill={shade(lk.hair, -0.1)} tf={`rotate(${-browR} ${31 + tx} ${browY})`} />
              <P d={blob(sd + 43, tx * 1.2, 21, 12, 9, 0.5)} fill={skinD} tex={3} sh={1} />
              {lk.mustache ? <P d={cut(sd + 44, [[-34 + tx, 38], [-4 + tx, 30], [4 + tx, 30], [34 + tx, 38], [20 + tx, 46], [0 + tx, 40], [-20 + tx, 46]], 6)} fill={shade(lk.hair, -0.05)} sh={1} /> : null}
              <g transform={`translate(${tx} ${lk.mustache ? 58 : 50})`}>
                <P d={MOUTH[mouth]} fill={INK} tex={1} />
                {mouth === 'open' ? <path d="M-12 18Q0 10 12 18Q8 24 0 24Q-8 24 -12 18Z" fill="#E86A6A" /> : null}
                {mouth === 'open' || mouth === 'grin' ? <path d={mouth === 'grin' ? 'M-24 -5Q0 2 24 -5L22 0Q0 7 -22 0Z' : 'M-18 -6L18 -6L17 -1L-17 -1Z'} fill="#FFFDF7" /> : null}
                {mouth === 'grit' ? <path d="M-23 -8.5H23Q28 -8.5 28 -3.5V3.5Q28 8.5 23 8.5H-23Q-28 8.5 -28 3.5V-3.5Q-28 -8.5 -23 -8.5ZM-15.5 -8.5V8.5H-12.5V-8.5ZM-1.5 -8.5V8.5H1.5V-8.5ZM12.5 -8.5V8.5H15.5V-8.5ZM-28 -1.5H-15.5V1.5H-28ZM-12.5 -1.5H-1.5V1.5H-12.5ZM1.5 -1.5H12.5V1.5H1.5ZM15.5 -1.5H28V1.5H15.5Z" fill="#FFFDF7" fillRule="evenodd" /> : null}
              </g>
              <Hairdo lk={lk} part="front" t={turn} />
              {lk.hat && lk.style !== 'cap' ? (
                <G sh={1}>
                  <P d={cut(sd + 45, Array.from({length: 15}, (_, i) => [Math.cos(Math.PI + (Math.PI * i) / 14) * 106 + tx * 0.4, Math.sin(Math.PI + (Math.PI * i) / 14) * 84 - 74] as [number, number]), 10, 1)} fill={lk.hat} tex={0} />
                  <P d={box(sd + 46, -112 + tx * 0.4, -98, 224, 40, 14)} fill={shade(lk.hat, -0.16)} tex={2} />
                  {Array.from({length: 13}, (_, i) => <rect key={i} x={-101 + i * 16 + tx * 0.4} y={-94} width={5} height={32} rx={2.5} fill={shade(lk.hat ?? C.red, -0.26)} opacity={0.55} />)}
                </G>
              ) : null}
              {lk.glasses ? (
                <G sh={1}>
                  {[-31, 31].map((ex) => <path key={ex} fillRule="evenodd" d={`M${ex + tx - 27} -6a27 27 0 1 0 54 0a27 27 0 1 0 -54 0ZM${ex + tx - 21} -6a21 21 0 1 1 42 0a21 21 0 1 1 -42 0Z`} fill="#2A2A30" />)}
                  <rect x={-6 + tx} y={-12} width={12} height={5} rx={2} fill="#2A2A30" />
                </G>
              ) : null}
              {sweat !== undefined && sweat > 0 ? (
                <G sh={1} tf={`translate(${84 + tx * 0.5} ${-46 + sweat * 64})`}><path d="M0 -20Q13 -2 11 8Q8 19 0 19Q-8 19 -11 8Q-13 -2 0 -20Z" fill="#9FD8F6" /><path d="M-5 4Q-6 10 -2 13" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" /></G>
              ) : null}
            </g>
          </g>
        </g>
      </G>
    </g>
  );
};

// ---------- acting helpers (all fed with the stepped frame) ----------
const FLAP: Mouth[] = ['mid', 'open', 'open', 'mid', 'flat', 'mid', 'open', 'mid', 'o', 'flat', 'open', 'mid'];
/** Mouth flaps through 3 shapes while talking (a new shape every step), rest shape otherwise. */
export const talk = (ts: number, from: number, to: number, seed = 0, rest: Mouth = 'smile'): Mouth =>
  ts >= from && ts < to ? FLAP[(Math.floor((ts - from) / 4) + seed) % FLAP.length] : rest;
/** Blink every ~3 s (seeded): shut for one step, half for the next. Returns the lid value to use. */
export const blink = (ts: number, seed: number, base = 0) => {
  const period = 140 + (seed % 5) * 12, ph = (ts + seed * 37) % period;
  return ph < 4 ? 1 : ph < 8 ? Math.max(base, 0.5) : base;
};
/** Planted-foot walk: legs, bounce and arm swing for a body that has travelled `dist` px (stepped). Feet never slide. */
export const walk = (dist: number, dir: 1 | -1) => {
  const max = (18 * Math.PI) / 180, S = 2 * LEG * Math.sin(max);
  const k = Math.floor(Math.abs(dist) / S), u = (Math.abs(dist) % S) / S;
  const th = Math.asin((S / 2 - u * S) / LEG) * (180 / Math.PI);
  const planted = k % 2 === 0 ? 'L' : 'R';
  const lift = LEG * (1 - Math.cos((th * Math.PI) / 180)) - 7 * Math.sin(Math.PI * u);
  const lL = (planted === 'L' ? th : -th) * dir, lR = (planted === 'L' ? -th : th) * dir;
  return {lL, lR, lift, swing: planted === 'L' ? th : -th};
};
