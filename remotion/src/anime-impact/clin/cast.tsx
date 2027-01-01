// Personnages et décors inventés pour « Le clin d'œil interdit » (style Anime Impact : silhouettes encre + liseré de lumière).
import React from 'react';
import {C} from '../kit/theme';

type V = [number, number];
const P = (pts: V[]) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z';
const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/** Silhouette avec liseré : les formes sont dessinées une fois en couleur de lumière, décalées, puis à l'encre. */
const Rim: React.FC<{d: string[]; rim?: string; light?: V; w?: number; color?: string}> = ({d, rim, light = [-1, -0.6], w = 6, color = C.ink}) => {
  const L = Math.hypot(light[0], light[1]);
  return (
    <>
      {rim ? <g fill={rim} transform={`translate(${((light[0] / L) * w).toFixed(2)} ${((light[1] / L) * w).toFixed(2)})`}>{d.map((p, i) => <path key={i} d={p} />)}</g> : null}
      <g fill={color}>{d.map((p, i) => <path key={i} d={p} />)}</g>
    </>
  );
};

/** Maître Kôro : vieux maître, crâne rasé avec chignon, longue barbe blanche, large robe, bâton. Pieds en (0,0), ~560 de haut, regarde à droite. */
export const Master: React.FC<{x: number; y: number; s: number; t: number; rim?: string; light?: V; cry?: number; blink?: number; bow?: number}> = ({x, y, s, t, rim, light, cry = 0, blink = 0, bow = 0}) => {
  const br = Math.sin((t * 2 * Math.PI) / 3.6) * 3;
  const sway = Math.sin(t * 3.1) * 6;
  const hx = 10 + bow * 60, hy = -500 + br + bow * 70;
  const robe: V[] = [[-40, -430 + br], [46, -430 + br], [92, -170], [118, 0], [-112, 0], [-84, -170]];
  const sleeve: V[] = [[30, -420 + br], [70, -400 + br], [112, -300], [100, -262], [60, -300], [36, -360]];
  const sleeveB: V[] = [[-36, -420 + br], [-70, -380 + br], [-96, -280], [-78, -250], [-52, -300]];
  const staff: V[] = [[128, -520], [140, -520], [142, 0], [130, 0]];
  const knot = circ(hx - 24 + bow * 10, hy - 60, 20);
  const head = circ(hx, hy, 52);
  const d = [P(robe), P(sleeve), P(sleeveB), P(staff), head, knot];
  // la barbe : longue mèche blanche qui flotte
  const bx = hx + 22, by = hy + 30;
  const beard: V[] = [[bx - 30, by - 10], [bx + 34, by - 6], [bx + 40 + sway * 0.4, by + 120], [bx + 18 + sway, by + 250], [bx + 4 + sway * 1.3, by + 300], [bx - 6 + sway, by + 240], [bx - 28, by + 110]];
  const brow: V[] = [[hx + 6, hy - 22], [hx + 70, hy - 30], [hx + 76 + sway * 0.2, hy - 14], [hx + 20, hy - 10]];
  const eyeOpen = 1 - blink;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(4)})`}>
      <Rim d={d} rim={rim} light={light} />
      <path d={P(beard)} fill={C.paper} />
      <path d={P(brow)} fill={C.paper} />
      {/* l'œil qui ne cligne jamais : une fente blanche */}
      <ellipse cx={hx + 36} cy={hy + 2} rx={13} ry={Math.max(0.6, 5 * eyeOpen)} fill={C.white} />
      {cry > 0 ? (
        <g opacity={Math.min(1, cry)} fill="#7FD3FF">
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const u = (t * 2.2 + i / 6) % 1;
            return <ellipse key={i} cx={hx + 44 + u * 160} cy={hy + 6 - Math.sin(u * Math.PI) * 60 + u * u * 260} rx={10} ry={14} />;
          })}
        </g>
      ) : null}
    </g>
  );
};

/** Un élève en kimono d'entraînement. Pieds en (0,0), ~420 de haut. hair : 0 chignon, 1 piques, 2 bol. */
export const Student: React.FC<{x: number; y: number; s: number; t: number; hair?: number; rim?: string; fall?: number; face?: 1 | -1; seed?: number}> = ({x, y, s, t, hair = 0, rim, fall = 0, face = 1, seed = 0}) => {
  const br = Math.sin((t * 2 * Math.PI) / 2.8 + seed) * 2.5;
  const hy = -360 + br;
  const body: V[] = [[-44, -300 + br], [44, -300 + br], [60, -150], [40, -140], [36, -180], [-36, -180], [-40, -140], [-60, -150]];
  const legs: V[] = [[-40, -160], [40, -160], [46, 0], [10, 0], [0, -110], [-10, 0], [-46, 0]];
  const armA: V[] = [[40, -296 + br], [70, -200], [62, -150], [46, -156], [50, -210], [30, -270]];
  const armB: V[] = [[-40, -296 + br], [-70, -200], [-62, -150], [-46, -156], [-50, -210], [-30, -270]];
  const d = [P(body), P(legs), P(armA), P(armB), circ(0, hy, 44)];
  if (hair === 0) d.push(circ(-4, hy - 50, 18));
  if (hair === 1) d.push(P([[-46, hy - 10], [-60, hy - 60], [-24, hy - 44], [-12, hy - 86], [10, hy - 46], [40, hy - 78], [36, hy - 34], [52, hy - 20]]));
  if (hair === 2) d.push(P([[-50, hy + 4], [-44, hy - 40], [0, hy - 56], [44, hy - 40], [50, hy + 4], [30, hy - 14], [-30, hy - 14]]));
  const rot = fall * -95 * face;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s * face).toFixed(4)} ${s.toFixed(4)}) rotate(${rot.toFixed(2)})`}>
      <Rim d={d} rim={rim} />
      <rect x={-40} y={-190} width={80} height={14} fill={C.paper} />
    </g>
  );
};

/** Tête d'élève en gros plan pour les cartes du classement (yeux blancs, gag au choix). */
export const StudentHead: React.FC<{x: number; y: number; s: number; hair: number; gag: 'sourcils' | 'etoiles' | 'eternue'; t: number}> = ({x, y, s, hair, gag, t}) => {
  const d: string[] = [circ(0, 0, 90)];
  if (hair === 0) d.push(circ(-8, -100, 34));
  if (hair === 1) d.push(P([[-92, -20], [-120, -120], [-48, -88], [-24, -172], [20, -92], [80, -156], [72, -68], [104, -40]]));
  if (hair === 2) d.push(P([[-100, 8], [-88, -80], [0, -112], [88, -80], [100, 8], [60, -28], [-60, -28]]));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g fill={C.ink}>{d.map((p, i) => <path key={i} d={p} />)}</g>
      <ellipse cx={-32} cy={4} rx={16} ry={gag === 'eternue' ? 3 : 20} fill={C.white} />
      <ellipse cx={32} cy={4} rx={16} ry={gag === 'eternue' ? 3 : 20} fill={C.white} />
      {gag !== 'sourcils' ? (
        <g fill={C.white}>
          <rect x={-52} y={-34} width={40} height={9} rx={4} />
          <rect x={12} y={-34} width={40} height={9} rx={4} />
        </g>
      ) : null}
      {gag === 'sourcils' ? (
        // les sourcils s'envolent « en vacances » : deux petits traits qui partent en haut à droite
        <g fill={C.ink}>
          <rect x={60 + (t % 2) * 30} y={-150 - (t % 2) * 40} width={40} height={10} rx={5} transform="rotate(-20)" />
          <rect x={110 + (t % 2) * 30} y={-130 - (t % 2) * 40} width={40} height={10} rx={5} transform="rotate(-20)" />
        </g>
      ) : null}
      {gag === 'etoiles' ? (
        <g fill={C.yellow} stroke={C.ink} strokeWidth={4}>
          {[0, 1, 2, 3].map((i) => {
            const a = t * 3 + (i * Math.PI) / 2, px = Math.cos(a) * 130, py = -110 + Math.sin(a) * 26;
            const st: V[] = Array.from({length: 10}, (_, k) => {
              const r = k % 2 ? 9 : 22, b = (k / 10) * Math.PI * 2 - Math.PI / 2;
              return [px + Math.cos(b) * r, py + Math.sin(b) * r];
            });
            return <path key={i} d={P(st)} />;
          })}
        </g>
      ) : null}
      {gag === 'eternue' ? (
        <g fill={C.white} stroke={C.ink} strokeWidth={4}>
          <ellipse cx={0} cy={50} rx={22} ry={16} />
          {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={30 + i * 26} cy={64 + Math.sin(i) * 14} r={10 - i} />)}
        </g>
      ) : null}
    </g>
  );
};

/** Le corbeau du toit : endormi, les yeux grands ouverts. Pattes en (0,0). */
export const Crow: React.FC<{x: number; y: number; s: number; t: number; rot?: number}> = ({x, y, s, t, rot = 0}) => {
  const br = Math.sin(t * 2.2) * 3;
  const body = `M-70 ${-60 + br}C-70 ${-120 + br} 40 ${-130 + br} 60 ${-80 + br}C70 ${-50 + br} 20 -16 -30 -18C-60 -20 -70 -40 -70 ${-60 + br}Z`;
  const head = circ(52, -112 + br, 34);
  const beak = P([[80, -118 + br], [130, -106 + br], [82, -96 + br]]);
  const tail = P([[-66, -50 + br], [-130, -30], [-120, -10], [-60, -30]]);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
      <g fill={C.ink}>
        <path d={body} /><path d={head} /><path d={beak} /><path d={tail} />
        <rect x={-10} y={-22} width={6} height={22} /><rect x={12} y={-22} width={6} height={22} />
      </g>
      <circle cx={60} cy={-118 + br} r={15} fill={C.white} />
      <circle cx={64} cy={-118 + br} r={5} fill={C.ink} />
    </g>
  );
};

/** Le dojo au sommet : pic rocheux, temple à deux toits recourbés. Base du pic en (0,0). */
export const Dojo: React.FC<{x: number; y: number; s: number; color?: string; rim?: string; lit?: string}> = ({x, y, s, color = C.ink, rim, lit = C.yellow}) => {
  const peak = P([[-520, 0], [-300, -260], [-200, -300], [-120, -420], [120, -420], [210, -320], [330, -240], [540, 0]]);
  const base = P([[-150, -420], [150, -420], [140, -520], [-140, -520]]);
  const roof1 = P([[-250, -500], [-200, -530], [-120, -590], [120, -590], [200, -530], [250, -500], [170, -520], [-170, -520]]);
  const mid = P([[-90, -590], [90, -590], [84, -650], [-84, -650]]);
  const roof2 = P([[-180, -640], [-140, -664], [-70, -716], [70, -716], [140, -664], [180, -640], [110, -656], [-110, -656]]);
  const spire = P([[-8, -716], [8, -716], [4, -790], [-4, -790]]);
  const d = [peak, base, roof1, mid, roof2, spire];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Rim d={d} rim={rim} color={color} />
      <g fill={lit} opacity={0.85}>
        <rect x={-110} y={-500} width={40} height={50} /><rect x={-20} y={-500} width={40} height={50} /><rect x={70} y={-500} width={40} height={50} />
      </g>
    </g>
  );
};

/** La cascade : bande d'eau avec des traits qui descendent. frozen = 1 : tout s'arrête net en l'air. */
export const Waterfall: React.FC<{x: number; y0: number; y1: number; w: number; t: number; frozenAt: number; unfreezeAt?: number}> = ({x, y0, y1, w, t, frozenAt, unfreezeAt = 1e9}) => {
  // temps de l'eau : avance normalement, s'arrête pendant le gel
  const tw = t < frozenAt ? t : t < unfreezeAt ? frozenAt : frozenAt + (t - unfreezeAt);
  const frozen = t >= frozenAt && t < unfreezeAt;
  const H = y1 - y0;
  const lines = Array.from({length: 26}, (_, i) => {
    const lx = x - w / 2 + ((i * 37) % 100) / 100 * w;
    const len = 60 + ((i * 53) % 90);
    const off = ((tw * 900 + i * 131) % (H + len)) - len;
    return {lx, y: y0 + off, len};
  });
  return (
    <g>
      <rect x={x - w / 2} y={y0} width={w} height={H} fill="#9FD8F5" />
      <rect x={x - w / 2 + w * 0.18} y={y0} width={w * 0.2} height={H} fill="#CDEBFA" />
      <g fill={C.white} opacity={0.9}>
        {lines.map((l, i) => <rect key={i} x={l.lx} y={Math.max(y0, l.y)} width={5} height={Math.max(0, Math.min(l.len, y1 - Math.max(y0, l.y)))} rx={2} />)}
      </g>
      {frozen ? (
        // gouttes figées dans l'air au pied de la cascade
        <g fill={C.white} stroke="#7FC0E6" strokeWidth={3}>
          {Array.from({length: 14}, (_, i) => <circle key={i} cx={x - w + ((i * 61) % 100) / 50 * w} cy={y1 - 20 - ((i * 29) % 80)} r={6 + (i % 3) * 3} />)}
        </g>
      ) : (
        <ellipse cx={x} cy={y1} rx={w * 1.1} ry={26} fill={C.white} opacity={0.85} />
      )}
    </g>
  );
};

/** Une poussière qui brille (petite étoile jaune avec un halo à rayon fixe). */
export const Speck: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => {
  const k = 0.75 + 0.25 * Math.sin(t * 9);
  const st: V[] = Array.from({length: 8}, (_, i) => {
    const rr = i % 2 ? r * 0.35 : r * (i % 4 === 0 ? 1.4 : 0.9), a = (i / 8) * Math.PI * 2 + t;
    return [x + Math.cos(a) * rr, y + Math.sin(a) * rr];
  });
  return (
    <g>
      <circle cx={x} cy={y} r={r * 2.4} fill={C.yellow} opacity={0.22 * k} />
      <path d={P(st)} fill={C.rim} />
      <circle cx={x} cy={y} r={r * 0.4} fill={C.white} />
    </g>
  );
};
