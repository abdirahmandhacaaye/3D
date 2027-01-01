// The stick figure: hand-drawn limbs on the rig, a circle head with expressions that blink and look around, a hair
// tuft that follows through, simple ink hands for the big gestures, and a split render for depth (the far arm can go
// behind a desk or a laptop while the rest of him is in front of it).
import React from 'react';
import {add, ellipse, lerpP, type P, rough, useBoil, wob} from './boil';
import {DIM, type Joints, type Pose, solve} from './rig';
import {C, LW} from './theme';

export type Eyes = 'dot' | 'wide' | 'happy' | 'x' | 'half' | 'spiral';
export type Mouth = 'line' | 'smile' | 'grin' | 'o' | 'frown' | 'wavy' | 'open';
export type Face = {eyes: Eyes; mouth: Mouth; brows?: 'worry' | 'angry' | 'up'; look?: number; lookY?: number; sweat?: number};
/** Expressions swap like a new drawing. look: -1..1 (+ = towards the facing side, 0 = camera); lookY + = down. */
export const FACE: Record<'neutral' | 'happy' | 'joy' | 'shock' | 'worry' | 'tired' | 'dizzy' | 'smug' | 'focus', Face> = {
  neutral: {eyes: 'dot', mouth: 'line'},
  happy: {eyes: 'dot', mouth: 'smile'},
  joy: {eyes: 'happy', mouth: 'grin'},
  shock: {eyes: 'wide', mouth: 'o', brows: 'up'},
  worry: {eyes: 'dot', mouth: 'wavy', brows: 'worry'},
  tired: {eyes: 'half', mouth: 'line'},
  dizzy: {eyes: 'spiral', mouth: 'wavy'},
  smug: {eyes: 'half', mouth: 'smile', brows: 'up'},
  focus: {eyes: 'dot', mouth: 'line', brows: 'angry'},
};
/** Hands: none = the line just ends (the default), open = three fingers fanned (a wave, a shrug, jazz hands),
 *  point = one finger, fist = a small ball. Drawn along the forearm, so they turn with it. */
export type Hand = 'none' | 'open' | 'point' | 'fist';

/**
 * A flat contact shadow on the ground under a figure (a plain ellipse a shade darker than the paper, no blur). It shrinks
 * and fades as he leaves the ground, so a jump reads without any effect lines.
 */
export const Shadow: React.FC<{x: number; ground: number; s?: number; w?: number; lift?: number}> = ({x, ground, s = 1, w = 62, lift = 0}) => {
  const k = Math.max(0.4, 1 - lift / (300 * s));
  return <ellipse cx={x} cy={ground + 6 * s} rx={w * s * k} ry={8 * s * k} fill={C.ink} opacity={0.075 * k} />;
};

const f2 = (v: number) => v.toFixed(2);
const pt = (p: P) => `${f2(p[0])},${f2(p[1])}`;

export type StickProps = {
  pose: Pose; f?: 1 | -1; s?: number; face?: Face; look?: number; hair?: boolean; feet?: boolean; seed?: string; lw?: number;
  /** 0 open .. 1 shut (use blinkAt) */
  blink?: number;
  /** the hair tuft's follow-through, degrees (+ = swept back) */
  sway?: number;
  /** [near hand A, far hand B] */
  hands?: [Hand, Hand];
  /** glasses: two round frames; hat: a bowler with a red band (a new look for a second character) */
  glasses?: boolean;
  hat?: boolean;
  /** 'far' = only the far arm (draw it BEFORE a desk), 'body' = everything but the far arm (draw it after) */
  part?: 'all' | 'far' | 'body';
  behind?: (j: Joints) => React.ReactNode; front?: (j: Joints) => React.ReactNode;
};

export const Stick: React.FC<StickProps> = ({pose, f = 1, s = 1, face = FACE.neutral, look, hair = true, feet = true, seed = 'steve', lw, blink = 0, sway = 0, hands, glasses, hat, part = 'all', behind, front}) => {
  const v = useBoil();
  const j = solve(pose, f, s);
  const w = lw ?? LW * Math.min(2.2, Math.max(0.8, Math.sqrt(s))); // close-ups get a heavier line, never s times heavier
  const R = DIM.head * s;
  const J = (p: P, k: string): P => add(p, wob(`${seed}.${k}`, v));
  const chain = (pts: [P, string][]) => {
    const q = pts.map(([p, k]) => J(p, k));
    let d = `M${pt(q[0])}`;
    for (let i = 1; i < q.length; i++) d += ` Q${pt(add(lerpP(q[i - 1], q[i], 0.5), wob(`${seed}.${pts[i][1]}.m`, v, 2.4)))} ${pt(q[i])}`;
    return d;
  };
  const up: P = [Math.sin((j.ang * Math.PI) / 180), -Math.cos((j.ang * Math.PI) / 180)];
  const chin: P = [j.head[0] - up[0] * R, j.head[1] - up[1] * R];
  const neck = J(j.neck, 'neck');
  const torso = `M${pt(J(j.hip, 'hip'))} Q${pt(add(j.spine, wob(`${seed}.sp`, v, 2.4)))} ${pt(neck)} L${pt(J(chin, 'chin'))}`;
  const leg = (k: 'A' | 'B') => chain([[j.hip, 'hip'], [j[`k${k}`], `k${k}`], [j[`n${k}`], `n${k}`], ...(feet ? [[j[`t${k}`], `t${k}`] as [P, string]] : [])]);
  const arm = (k: 'A' | 'B') => chain([[j.sh, 'sh'], [j[`e${k}`], `e${k}`], [j[`h${k}`], `h${k}`]]);
  const line = {fill: 'none', stroke: C.ink, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

  // ---- hands: short strokes from the wrist along the forearm
  const hs = Math.min(s, 1.5 * Math.sqrt(s)); // hands grow slower than the figure in close-ups
  const hand = (k: 'A' | 'B', kind: Hand) => {
    if (kind === 'none') return null;
    const e = J(j[`e${k}`], `e${k}`), h = J(j[`h${k}`], `h${k}`);
    const L0 = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, dx = (h[0] - e[0]) / L0, dy = (h[1] - e[1]) / L0;
    const ray = (deg: number, len: number) => {
      const a = (deg * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
      return `M${pt(h)} L${pt([h[0] + (dx * c - dy * sn) * len, h[1] + (dx * sn + dy * c) * len])}`;
    };
    if (kind === 'fist') return <circle key={k} cx={h[0] + dx * 3 * hs} cy={h[1] + dy * 3 * hs} r={Math.max(5, 7 * hs)} fill={C.ink} />;
    if (kind === 'point') return <path key={k} d={ray(0, 15 * hs)} {...line} strokeWidth={w * 0.8} />;
    return <path key={k} d={[ray(-40, 11 * hs), ray(0, 13 * hs), ray(40, 11 * hs)].join(' ')} {...line} strokeWidth={w * 0.72} />;
  };
  const [hA, hB] = hands ?? ['none', 'none'];

  if (part === 'far')
    return (
      <g>
        <path d={arm('B')} {...line} />
        {hand('B', hB)}
      </g>
    );
  return (
    <g>
      {behind?.(j)}
      {part === 'all' ? <path d={arm('B')} {...line} /> : null}
      {part === 'all' ? hand('B', hB) : null}
      <path d={leg('B')} {...line} />
      <path d={torso} {...line} />
      <path d={leg('A')} {...line} />
      <path d={rough(ellipse(j.head[0], j.head[1], R, R, 32, -Math.PI / 2), `${seed}.head`, v, {smooth: true, closed: true, step: Math.max(20, R * 0.75)})} fill={C.paper} stroke={C.ink} strokeWidth={w} />
      <g transform={`translate(${f2(j.head[0])} ${f2(j.head[1])}) rotate(${f2(j.ang)}) scale(${f} 1)`}>
        <FaceDraw face={face} look={look ?? face.look ?? 0} R={R} w={w} hair={hair && !hat} seed={seed} v={v} blink={blink} sway={sway} glasses={glasses} hat={hat} />
      </g>
      <path d={arm('A')} {...line} />
      {hand('A', hA)}
      {front?.(j)}
    </g>
  );
};

/** The face in head space (x+ = the side the figure faces, origin = head centre). */
const FaceDraw: React.FC<{face: Face; look: number; R: number; w: number; hair: boolean; seed: string; v: number; blink: number; sway: number; glasses?: boolean; hat?: boolean}> = ({face, look, R, w, hair, seed, v, blink, sway, glasses, hat}) => {
  const fw = Math.max(3.5, w * 0.62);
  const stroke = {fill: 'none', stroke: C.ink, strokeWidth: fw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const fx = look * 0.36 * R, fy = (face.lookY ?? 0) * 0.18 * R, ey = fy - 0.1 * R, mx = fx, my = fy + 0.34 * R;
  const eyes = [fx - 0.2 * R, fx + 0.2 * R];
  const J = (x: number, y: number, k: string): string => pt(add([x, y], wob(`${seed}.f.${k}`, v, 0.5)));
  const shut = blink > 0.62; // a closed eye is a short line
  const eye = (ex: number, i: number) => {
    if (shut && face.eyes !== 'x' && face.eyes !== 'spiral' && face.eyes !== 'happy')
      return <path key={i} d={`M${pt([ex - 0.13 * R, ey + 0.02 * R])} Q${pt([ex, ey + 0.07 * R])} ${pt([ex + 0.13 * R, ey + 0.02 * R])}`} {...stroke} strokeWidth={fw * 0.85} />;
    const sq = 1 - 0.7 * blink;
    switch (face.eyes) {
      case 'wide':
        return <g key={i}><ellipse cx={ex} cy={ey - 0.04 * R} rx={0.25 * R} ry={0.25 * R * sq} fill={C.paper} stroke={C.ink} strokeWidth={fw * 0.8} /><circle cx={ex + 0.07 * R * Math.max(-1, Math.min(1, look * 2))} cy={ey - 0.02 * R} r={0.085 * R * Math.min(1, sq * 1.2)} fill={C.ink} /></g>;
      case 'happy':
        return <path key={i} d={`M${J(ex - 0.12 * R, ey + 0.04 * R, `e${i}a`)} Q${pt([ex, ey - 0.15 * R])} ${J(ex + 0.12 * R, ey + 0.04 * R, `e${i}b`)}`} {...stroke} />;
      case 'x':
        return <path key={i} d={`M${pt([ex - 0.1 * R, ey - 0.1 * R])} L${pt([ex + 0.1 * R, ey + 0.1 * R])} M${pt([ex + 0.1 * R, ey - 0.1 * R])} L${pt([ex - 0.1 * R, ey + 0.1 * R])}`} {...stroke} />;
      case 'half': // a closed lid over the lower half of the pupil
        return <g key={i}><path d={`M${pt([ex - 0.13 * R, ey])} A${f2(0.13 * R)} ${f2(0.13 * R * sq)} 0 0 0 ${pt([ex + 0.13 * R, ey])} Z`} fill={C.ink} /><path d={`M${pt([ex - 0.17 * R, ey])} L${pt([ex + 0.17 * R, ey])}`} {...stroke} strokeWidth={fw * 0.8} /></g>;
      case 'spiral': {
        const pts = Array.from({length: 22}, (_, k) => pt([ex + Math.cos((k / 21) * Math.PI * 3.4) * (0.03 + (k / 21) * 0.13) * R, ey + Math.sin((k / 21) * Math.PI * 3.4) * (0.03 + (k / 21) * 0.13) * R]));
        return <path key={i} d={`M${pts.join(' L')}`} {...stroke} strokeWidth={fw * 0.7} />;
      }
      default: {
        const r = Math.max(3.6, 0.135 * R);
        return <ellipse key={i} cx={ex} cy={ey} rx={r * (1 + 0.15 * blink)} ry={r * sq} fill={C.ink} />;
      }
    }
  };
  const brow = (ex: number, i: number) => {
    const sg = i === 0 ? -1 : 1;
    if (face.brows === 'worry') return <path key={`b${i}`} d={`M${pt([ex + sg * 0.15 * R, ey - 0.2 * R])} L${pt([ex - sg * 0.12 * R, ey - 0.31 * R])}`} {...stroke} strokeWidth={fw * 0.8} />;
    if (face.brows === 'angry') return <path key={`b${i}`} d={`M${pt([ex + sg * 0.15 * R, ey - 0.31 * R])} L${pt([ex - sg * 0.12 * R, ey - 0.19 * R])}`} {...stroke} strokeWidth={fw * 0.8} />;
    if (face.brows === 'up') return <path key={`b${i}`} d={`M${pt([ex - 0.14 * R, ey - 0.36 * R])} Q${pt([ex, ey - 0.46 * R])} ${pt([ex + 0.14 * R, ey - 0.36 * R])}`} {...stroke} strokeWidth={fw * 0.8} />;
    return null;
  };
  let mouth: React.ReactNode = null;
  switch (face.mouth) {
    case 'smile':
      mouth = <path d={`M${J(mx - 0.19 * R, my - 0.04 * R, 'm1')} Q${pt([mx, my + 0.16 * R])} ${J(mx + 0.19 * R, my - 0.04 * R, 'm2')}`} {...stroke} />;
      break;
    case 'grin':
      mouth = <path d={`M${pt([mx - 0.22 * R, my - 0.06 * R])} Q${pt([mx, my + 0.4 * R])} ${pt([mx + 0.22 * R, my - 0.06 * R])} Z`} fill={C.ink} stroke={C.ink} strokeWidth={fw * 0.6} strokeLinejoin="round" />;
      break;
    case 'open':
      mouth = <path d={`M${pt([mx - 0.15 * R, my - 0.04 * R])} Q${pt([mx, my - 0.1 * R])} ${pt([mx + 0.15 * R, my - 0.04 * R])} Q${pt([mx + 0.12 * R, my + 0.22 * R])} ${pt([mx, my + 0.22 * R])} Q${pt([mx - 0.12 * R, my + 0.22 * R])} ${pt([mx - 0.15 * R, my - 0.04 * R])} Z`} fill={C.ink} stroke={C.ink} strokeWidth={fw * 0.5} strokeLinejoin="round" />;
      break;
    case 'o':
      mouth = <ellipse cx={mx} cy={my + 0.02 * R} rx={0.08 * R} ry={0.11 * R} fill={C.ink} />;
      break;
    case 'frown':
      mouth = <path d={`M${J(mx - 0.17 * R, my + 0.07 * R, 'm1')} Q${pt([mx, my - 0.1 * R])} ${J(mx + 0.17 * R, my + 0.07 * R, 'm2')}`} {...stroke} />;
      break;
    case 'wavy': {
      const pts = Array.from({length: 13}, (_, k) => pt([mx - 0.21 * R + (k / 12) * 0.42 * R, my + Math.sin((k / 12) * Math.PI * 4) * 0.045 * R]));
      mouth = <path d={`M${pts.join(' L')}`} {...stroke} strokeWidth={fw * 0.85} />;
      break;
    }
    default:
      mouth = <path d={`M${J(mx - 0.17 * R, my, 'm1')} L${J(mx + 0.17 * R, my, 'm2')}`} {...stroke} />;
  }
  // hair tuft: three strokes from the crown, swept back in profile, fanned out from the front; sway = follow-through
  const tuft = hair
    ? [-0.22, 0, 0.22].map((dx, i) => {
        const bx = dx * R + fx * 0.35, by = -Math.sqrt(Math.max(0, R * R - bx * bx)) + 0.06 * R;
        const fan = (i - 1) * 0.42, sweep = -0.42;
        const lean = fan * (1 - Math.abs(look)) + sweep * Math.abs(look) - (sway * Math.PI) / 180;
        const tip: P = [bx + lean * R * 0.55, by - 0.42 * R + Math.abs(lean) * 0.08 * R];
        const ctl: P = [bx + lean * R * 0.12, by - 0.3 * R];
        return <path key={`h${i}`} d={`M${pt([bx, by])} Q${pt(ctl)} ${J(tip[0], tip[1], `h${i}`)}`} {...stroke} strokeWidth={fw * 0.95} />;
      })
    : null;
  const specs = glasses ? (
    <g>
      {eyes.map((ex, i) => <circle key={i} cx={ex} cy={ey} r={0.19 * R} fill="none" stroke={C.ink} strokeWidth={fw * 0.75} />)}
      <path d={`M${pt([eyes[0] + 0.19 * R, ey])} Q${pt([fx, ey - 0.06 * R])} ${pt([eyes[1] - 0.19 * R, ey])}`} {...stroke} strokeWidth={fw * 0.7} />
    </g>
  ) : null;
  // a bowler hat sitting on the crown: a solid ink dome, a red band, a brim that turns with the head
  const bowler = hat ? (
    <g transform={`translate(${f2(look * 0.1 * R)} 0)`}>
      <path d={`M${pt([-0.74 * R, -0.66 * R])} C${pt([-0.74 * R, -1.62 * R])} ${pt([0.74 * R, -1.62 * R])} ${pt([0.74 * R, -0.66 * R])} Z`} fill={C.ink} stroke={C.ink} strokeWidth={fw * 0.6} strokeLinejoin="round" />
      <path d={`M${pt([-0.73 * R, -0.8 * R])} L${pt([0.73 * R, -0.8 * R])}`} stroke={C.red} strokeWidth={Math.max(4, 0.15 * R)} strokeLinecap="butt" />
      <path d={`M${pt([-1.22 * R, -0.6 * R])} Q${pt([0, -0.74 * R])} ${pt([1.22 * R, -0.6 * R])}`} {...stroke} strokeWidth={fw * 1.15} />
    </g>
  ) : null;
  const sweat = face.sweat !== undefined ? (
    <g transform={`translate(${f2(-0.98 * R)} ${f2(-0.28 * R + face.sweat * 0.62 * R)})`}>
      <path d={`M0,${f2(-0.24 * R)} C${f2(0.15 * R)},${f2(-0.02 * R)} ${f2(0.15 * R)},${f2(0.13 * R)} 0,${f2(0.13 * R)} C${f2(-0.15 * R)},${f2(0.13 * R)} ${f2(-0.15 * R)},${f2(-0.02 * R)} 0,${f2(-0.24 * R)} Z`} fill={C.blue} stroke={C.ink} strokeWidth={fw * 0.55} strokeLinejoin="round" />
    </g>
  ) : null;
  return (
    <>
      {tuft}
      {eyes.map(eye)}
      {specs}
      {eyes.map(brow)}
      {mouth}
      {bowler}
      {sweat}
    </>
  );
};
