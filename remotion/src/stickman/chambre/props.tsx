// Décor et accessoires de « Pourquoi ta chambre n'est jamais rangée » : tout est dessiné à la main avec Ink.
import React from 'react';
import {ellipse, type P, rect} from '../kit/boil';
import {Ink} from '../kit/Ink';
import {C, LW, MARKER} from '../kit/theme';


// ---------------------------------------------------------------- couleurs (palette douce de dessin animé)
export const PAINT = {on: true};
export const PAL: Record<string, string> = {
  mur: '#DCEEF8', sol: '#EDC993', vitre: '#C4E6FF', rg: '#8FD9C0', rd: '#8FD9C0', tete: '#D9A066', cadre: '#D9A066', mat: '#FFFFFF',
  oreiller: '#FFFFFF', drap: '#FF8A7A', plac: '#F6C453', porte: '#F6C453', plateau: '#D9A066', abat: '#FFE07A', p1: '#FFE07A', p2: '#8FD9C0',
  horloge: '#FFFFFF', auto: '#FF8A7A', r1: '#141414', r2: '#141414', ballon: '#6FB7FF', coupe: '#FFD35C', tapis: '#A8E6CF', pot: '#E9896A',
  pa: '#C3B1F2', chat: '#F4A259', tshirt: '#6FB7FF', pants: '#B9A6F0', book: '#FF8A7A', ball: '#FFFFFF', box: '#D9A066', cam: '#FFFFFF', feuille: '#4CAF6A',
};
const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** La couleur d'un élément (la nuit, elle est assombrie vers le bleu nuit). */
export const paint = (key: string, fallback: string, night = false) => {
  if (!PAINT.on || !PAL[key]) return fallback;
  if (!night) return PAL[key];
  const a = hx(PAL[key]), b = hx('#1C2238');
  return '#' + a.map((v, i) => Math.round(v * 0.16 + b[i] * 0.84).toString(16).padStart(2, '0')).join('');
};

export const G = 930; // ligne du sol (chevilles)
export const MS = 1.1; // échelle de Momo dans la chambre
export const NIGHT = '#1C2238';
export const NIGHT_INK = '#C9CDDA';

type Pr = {seed: string; ink?: string; fill?: string};
/** Un groupe tourné et déplacé : les points des enfants sont en coordonnées locales. */
export const At: React.FC<{x: number; y: number; r?: number; k?: number; o?: number; children: React.ReactNode}> = ({x, y, r = 0, k = 1, o, children}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${k})`} opacity={o}>{children}</g>
);

export const Tshirt: React.FC<Pr> = ({seed, ink = C.ink, fill = C.paper}) => (
  <Ink pts={[[-22, -30], [-48, -14], [-38, 2], [-26, -4], [-26, 34], [26, 34], [26, -4], [38, 2], [48, -14], [22, -30], [10, -24], [-10, -24]]} closed seed={seed} color={ink} fill={paint('tshirt', fill, ink !== C.ink)} w={LW * 0.7} step={22} />
);
export const Sock: React.FC<Pr & {red?: boolean}> = ({seed, ink = C.ink, red}) => (
  <Ink pts={[[-8, -34], [8, -34], [8, 6], [28, 8], [30, 20], [-6, 20], [-10, 10]]} closed seed={seed} color={ink} fill={red ? C.red : undefined} w={LW * 0.7} step={16} />
);
export const Book: React.FC<Pr> = ({seed, ink = C.ink, fill = C.paper}) => (
  <g>
    <Ink pts={rect(-34, -12, 68, 24)} closed seed={seed} color={ink} fill={paint('book', fill, ink !== C.ink)} w={LW * 0.7} step={24} />
    <Ink pts={[[-22, -12], [-22, 12]]} seed={`${seed}.d`} color={ink} w={LW * 0.5} step={30} />
  </g>
);
export const Ball: React.FC<Pr> = ({seed, ink = C.ink, fill = C.paper}) => (
  <g>
    <Ink pts={ellipse(0, 0, 14, 12, 14)} closed smooth seed={seed} color={ink} fill={fill} w={LW * 0.6} step={10} amp={3} />
    <Ink pts={[[-6, -4], [3, 2], [-2, 6]]} seed={`${seed}.c`} color={ink} w={LW * 0.35} step={8} />
  </g>
);
export const Pants: React.FC<Pr> = ({seed, ink = C.ink, fill = C.paper}) => (
  <Ink pts={[[-24, -30], [24, -30], [28, 34], [8, 34], [0, -6], [-8, 34], [-28, 34]]} closed seed={seed} color={ink} fill={paint('pants', fill, ink !== C.ink)} w={LW * 0.7} step={20} />
);

/** Ce qui traîne : [type, x, y, rotation]. */
export type Item = ['t' | 's' | 'S' | 'b' | 'o' | 'p', number, number, number];
export const Thing: React.FC<{it: Item; i: number; ink?: string; fill?: string; k?: number}> = ({it, i, ink, fill, k = 1}) => {
  const [kind, x, y, r] = it, seed = `it${i}`;
  return (
    <At x={x} y={y} r={r} k={k}>
      {kind === 't' ? <Tshirt seed={seed} ink={ink} fill={fill} /> : kind === 's' ? <Sock seed={seed} ink={ink} /> : kind === 'S' ? <Sock seed={seed} ink={ink} red /> : kind === 'b' ? <Book seed={seed} ink={ink} fill={fill} /> : kind === 'p' ? <Pants seed={seed} ink={ink} fill={fill} /> : <Ball seed={seed} ink={ink} fill={fill} />}
    </At>
  );
};
export const MESS: Item[] = [
  ['t', 190, 700, -12], ['s', 330, 706, 30], ['p', 470, 700, 14], ['b', 250, 915, 8], ['o', 340, 918, 0], ['S', 600, 912, -70],
  ['t', 680, 905, 80], ['b', 830, 918, -4], ['o', 900, 920, 0], ['s', 1010, 912, 60], ['t', 1090, 902, -20], ['o', 1215, 920, 0],
  ['b', 1320, 918, 12], ['s', 1460, 910, -40], ['p', 1600, 905, 70], ['o', 1700, 920, 0], ['b', 1560, 690, -8], ['o', 1500, 694, 0],
  ['t', 1050, 470, 0], ['s', 520, 910, 20],
];

/** La chambre. mess 0 = rangée, 1 = chaos. door = ouverture du placard (0 fermé .. 1 grand ouvert), bulge = porte qui bombe. */
export const Room: React.FC<{mess?: number; ink?: string; fill?: string; door?: number; bulge?: number; lamp?: boolean; noChair?: boolean; chairPile?: number; basket?: number}> = ({
  mess = 0, ink = C.ink, fill = C.paper, door = 0, bulge = 0, lamp = true, noChair, chairPile = 0, basket = 0,
}) => {
  const w = LW * 0.9;
  const L = (pts: P[], seed: string, o: {closed?: boolean; f?: string; ww?: number; smooth?: boolean} = {}) => (
    <Ink pts={pts} seed={`rm.${seed}`} closed={o.closed} smooth={o.smooth} color={ink} fill={o.f === fill ? paint(seed, fill, ink !== C.ink) : o.f} w={o.ww ?? w} step={40} />
  );
  const chaos = mess > 0.5;
  return (
    <g>
      {L([[40, G + 12], [1880, G + 12]], 'sol')}
      {/* fenêtre et rideaux */}
      {L(rect(640, 250, 250, 220), 'win', {closed: true})}
      {L([[765, 250], [765, 470]], 'wv', {ww: w * 0.7})}
      {L([[640, 360], [890, 360]], 'wh', {ww: w * 0.7})}
      {L([[612, 236], [918, 236]], 'tr', {ww: w * 0.8})}
      {L([[624, 236], [600, 480], [660, 480]], 'rg', {closed: true, f: fill})}
      {L([[906, 236], [930, 480], [870, 480]], 'rd', {closed: true, f: fill})}
      {/* lit */}
      {L([[100, G], [100, 560], [130, 560], [130, G]], 'tete', {closed: true, f: fill})}
      {L(rect(130, 730, 450, 60), 'mat', {closed: true, f: fill})}
      {L(rect(130, 790, 450, 40), 'cadre', {closed: true, f: fill})}
      {L([[560, 830], [560, G]], 'pied', {})}
      {L(ellipse(205, 712, 62, 24, 20), 'oreiller', {closed: true, smooth: true, f: fill})}
      {L([[270, 730], [290, 700], [580, 700], [580, 730]], 'drap', {f: fill, closed: true})}
      {/* placard */}
      {L(rect(950, 400, 240, 530), 'plac', {closed: true, f: fill})}
      {L([[1070, 400], [1070 + bulge * 18, 665], [1070, 930]], 'milieu', {smooth: true})}
      {L(ellipse(1052, 670, 6, 6, 8), 'poigA', {closed: true, f: ink, ww: w * 0.5})}
      {L(ellipse(1088, 670, 6, 6, 8), 'poigB', {closed: true, f: ink, ww: w * 0.5})}
      {bulge > 0 ? L([[1190, 400], [1190 + bulge * 40, 665], [1190, 930]], 'bombe', {smooth: true}) : null}
      {door > 0 ? (
        <g>
          {L(rect(1070, 400, 120, 530), 'noir', {closed: true, f: ink})}
          {L([[1190, 400], [1190 + 150 * door, 380], [1190 + 150 * door, 950], [1190, 930]], 'porte', {closed: true, f: fill})}
        </g>
      ) : null}
      {chaos && door === 0 ? L([[1072, 560], [1102, 600], [1090, 640], [1074, 630]], 'manche', {closed: true, f: fill}) : null}
      {/* bureau, lampe */}
      {L(rect(1380, 700, 400, 22), 'plateau', {closed: true, f: fill})}
      {L([[1400, 722], [1400, G]], 'bp1')}
      {L([[1760, 722], [1760, G]], 'bp2')}
      {lamp ? (
        <g>
          {L([[1700, 700], [1700, 600], [1650, 560]], 'lampe')}
          {L([[1620, 540], [1680, 540], [1665, 585], [1610, 575]], 'abat', {closed: true, f: fill})}
        </g>
      ) : null}
      {/* chaise */}
      {!noChair ? <Chair x={1290} ink={ink} fill={fill} pile={Math.max(chairPile, chaos ? 0.35 : 0)} /> : null}
      {/* panier à linge */}
      <Basket x={660} tip={basket} ink={ink} fill={fill} />
      {chaos ? MESS.map((it, i) => <Thing key={i} it={it} i={i} ink={ink} fill={fill} />) : null}
    </g>
  );
};

/** La chaise. pile 0..1 = hauteur de la pile de vêtements (1 = jusqu'au plafond). */
export const Chair: React.FC<{x: number; k?: number; y?: number; ink?: string; fill?: string; pile?: number}> = ({x, k = 1, y = G, ink = C.ink, fill = C.paper, pile = 0}) => {
  const w = LW * 0.9;
  const n = Math.round(pile * 16);
  const kinds: Item[0][] = ['t', 'p', 't', 's', 't', 'p', 'S', 't', 'p', 't', 's', 't', 'p', 't', 'S', 't'];
  return (
    <At x={x} y={y} k={k}>
      <Ink pts={[[-50, -140], [50, -140]]} seed="ch.seat" color={ink} w={w * 1.2} step={40} />
      <Ink pts={[[-44, -140], [-44, 0]]} seed="ch.l1" color={ink} w={w} step={40} />
      <Ink pts={[[44, -140], [44, 0]]} seed="ch.l2" color={ink} w={w} step={40} />
      <Ink pts={[[44, -140], [50, -320]]} seed="ch.back" color={ink} w={w} step={40} />
      <Ink pts={[[50, -250], [30, -250]]} seed="ch.b2" color={ink} w={w * 0.8} step={40} />
      {Array.from({length: n}, (_, i) => (
        <Thing key={i} it={[kinds[i], (i % 2 ? 8 : -8) + Math.sin(i * 1.7) * 10, -168 - i * 42, (i % 3 - 1) * 8]} i={100 + i} ink={ink} fill={fill} k={1.2} />
      ))}
    </At>
  );
};

/** Le panier à linge ; tip 0..1 = renversé. */
export const Basket: React.FC<{x: number; tip?: number; ink?: string; fill?: string}> = ({x, tip = 0, ink = C.ink, fill = C.paper}) => (
  <At x={x} y={G + 10} r={-80 * tip}>
    <Ink pts={[[-50, -110], [50, -110], [40, 0], [-40, 0]]} closed seed="pa" color={ink} fill={paint('pa', fill, ink !== C.ink)} w={LW * 0.8} step={30} />
    {[-24, 0, 24].map((d, i) => <Ink key={i} pts={[[d * 1.15, -100], [d, -10]]} seed={`pa.${i}`} color={ink} w={LW * 0.5} step={40} />)}
    {tip < 0.5 ? <At x={0} y={-112}><Tshirt seed="pa.t" ink={ink} fill={fill} /></At> : null}
  </At>
);

/** Pixel le chat. Assis, pattes en (0,0), regarde à droite. eyes : 'dot' | 'glow' | 'happy'. mouth = une chaussette dans la gueule. */
export const Cat: React.FC<{x: number; y: number; k?: number; f?: 1 | -1; t: number; eyes?: 'dot' | 'glow' | 'happy'; ink?: string; fill?: string; sock?: boolean; paw?: number; blink?: number}> = ({
  x, y, k = 1, f = 1, t, eyes = 'dot', ink = C.ink, fill = C.paper, sock, paw = 0, blink = 0,
}) => {
  const w = LW * 0.9;
  const tail = Math.sin(t / 12) * 14;
  const E = (ex: number) =>
    eyes === 'glow' ? <ellipse cx={ex} cy={-132} rx={9} ry={Math.max(1, 11 * (1 - blink))} fill="#FFF6C8" />
    : eyes === 'happy' ? <Ink pts={[[ex - 8, -130], [ex, -138], [ex + 8, -130]]} seed={`cat.e${ex}`} color={ink} w={w * 0.7} step={8} />
    : <ellipse cx={ex} cy={-132} rx={5} ry={Math.max(0.8, 6 * (1 - blink))} fill={ink} />;
  return (
    <At x={x} y={y} k={k}>
      <g transform={`scale(${f} 1)`}>
        <Ink pts={[[-50, -4], [-96, -10], [-110 + tail * 0.3, -60], [-96 + tail, -100]]} smooth seed="cat.tail" color={ink} w={w} step={20} />
        <Ink pts={ellipse(-6, -52, 52, 50, 28)} closed smooth seed="cat.body" color={ink} fill={paint('chat', fill, ink !== C.ink)} w={w} step={24} />
        <Ink pts={[[10, -4], [14 + paw * 30, -40 * paw - 4]]} seed="cat.paw" color={ink} w={w} step={20} />
        <Ink pts={[[-20, -4], [-18, -10]]} seed="cat.paw2" color={ink} w={w} step={20} />
        <Ink pts={ellipse(22, -130, 44, 38, 26)} closed smooth seed="cat.head" color={ink} fill={paint('chat', fill, ink !== C.ink)} w={w} step={20} />
        <Ink pts={[[-10, -152], [-6, -196], [16, -166]]} closed seed="cat.earA" color={ink} fill={paint('chat', fill, ink !== C.ink)} w={w} step={20} />
        <Ink pts={[[32, -166], [54, -194], [60, -148]]} closed seed="cat.earB" color={ink} fill={paint('chat', fill, ink !== C.ink)} w={w} step={20} />
        {E(12)}
        {E(42)}
        <Ink pts={[[24, -118], [28, -114], [32, -118]]} seed="cat.nose" color={ink} w={w * 0.6} step={6} />
        {[[-1, -118], [-1, -108]].map(([, yy], i) => (
          <g key={i}>
            <Ink pts={[[0, yy], [-34, yy - 4 + i * 8]]} seed={`cat.wl${i}`} color={ink} w={w * 0.4} step={20} />
            <Ink pts={[[56, yy], [90, yy - 4 + i * 8]]} seed={`cat.wr${i}`} color={ink} w={w * 0.4} step={20} />
          </g>
        ))}
        {sock ? <At x={40} y={-96} r={70} k={0.8}><Sock seed="cat.sock" ink={ink} red /></At> : null}
      </g>
    </At>
  );
};

/** Petite caméra posée (un point rouge qui clignote). */
export const Cam: React.FC<{x: number; y: number; t: number; ink?: string; fill?: string}> = ({x, y, t, ink = C.ink, fill = C.paper}) => (
  <At x={x} y={y}>
    <Ink pts={rect(-40, -54, 80, 54)} closed seed="cam.b" color={ink} fill={fill} w={LW * 0.8} step={30} />
    <Ink pts={[[40, -40], [66, -54], [66, 0], [40, -14]]} closed seed="cam.l" color={ink} fill={fill} w={LW * 0.8} step={30} />
    <Ink pts={ellipse(-6, -27, 14, 14, 12)} closed smooth seed="cam.o" color={ink} w={LW * 0.6} step={10} />
    {Math.floor(t / 25) % 2 === 0 ? <circle cx={-26} cy={-44} r={6} fill={C.red} /> : null}
  </At>
);

/** La boîte de rangement. */
export const Box: React.FC<{x: number; y: number; ink?: string; fill?: string}> = ({x, y, ink = C.ink, fill = C.paper}) => (
  <At x={x} y={y}>
    <Ink pts={rect(-90, -110, 180, 110)} closed seed="box" color={ink} fill={paint('box', fill, ink !== C.ink)} w={LW * 0.9} step={30} />
    <Ink pts={[[-90, -110], [-120, -150], [-60, -150], [-40, -110]]} seed="box.f1" color={ink} w={LW * 0.8} step={30} />
    <Ink pts={[[90, -110], [120, -150], [60, -150], [40, -110]]} seed="box.f2" color={ink} w={LW * 0.8} step={30} />
  </At>
);

// ---------------------------------------------------------------- décor en plus (v2)
/** Posters, étagère avec jouets, tapis, plante, horloge (aiguilles réelles), nuages derrière la fenêtre. */
export const Decor: React.FC<{t: number; ink?: string; fill?: string; night?: boolean; hour?: number}> = ({t, ink = C.ink, fill = C.paper, night, hour}) => {
  const w = LW * 0.8;
  const L = (pts: P[], seed: string, o: {closed?: boolean; f?: string; ww?: number; smooth?: boolean} = {}) => (
    <Ink pts={pts} seed={`dc.${seed}`} closed={o.closed} smooth={o.smooth} color={ink} fill={o.f === fill ? paint(seed, fill, night) : o.f} w={o.ww ?? w} step={36} />
  );
  // heure affichée : par défaut l'horloge avance doucement
  const h = hour ?? 4 + t / 3000;
  const ang = (v: number) => (v * Math.PI * 2) - Math.PI / 2;
  const hand = (len: number, a: number): P[] => [[1290, 300], [1290 + Math.cos(a) * len, 300 + Math.sin(a) * len]];
  const drift = (t * 0.35) % 340;
  return (
    <g>
      {PAINT.on ? (
        <g>
          <rect x={-600} y={-600} width={3200} height={G + 612} fill={paint('mur', fill, night)} />
          <rect x={-600} y={G + 12} width={3200} height={900} fill={paint('sol', fill, night)} />
          <rect x={640} y={250} width={250} height={220} fill={paint('vitre', fill, night)} />
        </g>
      ) : null}
      {/* nuages qui passent derrière la fenêtre (ou la lune et les étoiles la nuit) */}
      <defs><clipPath id="winclip"><rect x={644} y={254} width={242} height={212} /></clipPath></defs>
      <g clipPath="url(#winclip)">
        {night ? (
          <g>
            <Ink pts={ellipse(820, 310, 30, 30, 20)} closed smooth seed="dc.lune" color={ink} fill={ink} w={w * 0.6} step={20} />
            {[[680, 290], [720, 420], [860, 420], [700, 350], [840, 380]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={3 + 2 * Math.sin(t / 9 + i * 2)} fill={ink} />
            ))}
          </g>
        ) : (
          [0, 1].map((i) => {
            const x = 600 + ((drift + i * 170) % 340);
            return <Ink key={i} pts={ellipse(x, 300 + i * 90, 40, 18, 20)} closed smooth seed={`dc.n${i}`} color={ink} w={w * 0.6} step={16} />;
          })
        )}
      </g>
      {/* posters */}
      {L([[190, 300], [340, 292], [346, 470], [196, 478]], 'p1', {closed: true, f: fill})}
      {L([[268, 330], [282, 372], [326, 374], [290, 398], [304, 440], [268, 414], [232, 440], [246, 398], [210, 374], [254, 372]], 'etoile', {closed: true, f: C.red, ww: w * 0.6})}
      {L([[390, 340], [500, 346], [494, 440], [386, 434]], 'p2', {closed: true, f: fill})}
      <text x={442} y={404} textAnchor="middle" fontFamily={MARKER} fontSize={38} fill={ink} transform="rotate(3 442 404)">GO!</text>
      {/* horloge */}
      {L(ellipse(1290, 300, 50, 50, 28), 'horloge', {closed: true, smooth: true, f: fill})}
      {L(hand(26, ang((h % 12) / 12)), 'hh', {ww: w * 0.9})}
      {L(hand(40, ang(h % 1)), 'mm', {ww: w * 0.6})}
      {/* étagère et jouets */}
      {L([[1420, 480], [1720, 480]], 'etag', {ww: w * 1.1})}
      {L([[1440, 480], [1440, 500]], 'eq1')}
      {L([[1700, 480], [1700, 500]], 'eq2')}
      {L([[1460, 476], [1460, 440], [1530, 440], [1550, 456], [1550, 476]], 'auto', {closed: true, f: fill})}
      {L(ellipse(1478, 478, 10, 10, 10), 'r1', {closed: true, f: fill, ww: w * 0.6})}
      {L(ellipse(1534, 478, 10, 10, 10), 'r2', {closed: true, f: fill, ww: w * 0.6})}
      {L(ellipse(1600, 452, 24, 24, 18), 'ballon', {closed: true, smooth: true, f: fill})}
      {L([[1650, 476], [1660, 430], [1690, 430], [1700, 476]], 'coupe', {closed: true, f: fill})}
      {/* tapis */}
      {L(ellipse(820, G + 14, 240, 18, 36), 'tapis', {closed: true, smooth: true, ww: w * 0.6, f: fill})}
      {/* plante */}
      {L([[1810, G + 10], [1800, 840], [1870, 840], [1860, G + 10]], 'pot', {closed: true, f: fill})}
      {[[-30, -110], [0, -150], [30, -105], [-50, -70], [50, -70]].map(([dx, dy], i) => (
        <Ink key={i} pts={[[1835, 840], [1835 + dx * 0.5 + Math.sin(t / 40 + i) * 3, 840 + dy * 0.6], [1835 + dx, 840 + dy]]} smooth seed={`dc.f${i}`} color={PAINT.on && !night ? PAL.feuille : ink} w={w * 0.8} step={20} />
      ))}
    </g>
  );
};

/** Pixel qui marche à quatre pattes (profil vers la droite), pattes en (0,0). phase = avancement des pas. */
export const CatWalk: React.FC<{x: number; y: number; k?: number; f?: 1 | -1; phase: number; t: number; ink?: string; fill?: string; eyes?: 'dot' | 'glow'; sock?: boolean}> = ({
  x, y, k = 1, f = 1, phase, t, ink = C.ink, fill = C.paper, eyes = 'dot', sock,
}) => {
  const w = LW * 0.9, bob = Math.abs(Math.sin(phase * Math.PI)) * 4;
  const leg = (bx: number, ph: number, seed: string) => {
    const a = Math.sin((phase + ph) * Math.PI * 2) * 22, lift = Math.max(0, Math.cos((phase + ph) * Math.PI * 2)) * 8;
    return <Ink pts={[[bx, -40 - bob], [bx + a * 0.6, -18 - lift], [bx + a, -lift]]} smooth seed={seed} color={ink} w={w} step={14} />;
  };
  return (
    <At x={x} y={y} k={k}>
      <g transform={`scale(${f} 1)`}>
        {leg(-38, 0.5, 'cw.l1')}
        {leg(34, 0, 'cw.l2')}
        <Ink pts={[[-58, -60 - bob], [-96, -90], [-92 + Math.sin(t / 8) * 10, -140]]} smooth seed="cw.tail" color={ink} w={w} step={16} />
        <Ink pts={ellipse(0, -62 - bob, 64, 30, 28)} closed smooth seed="cw.body" color={ink} fill={paint('chat', fill, ink !== C.ink)} w={w} step={24} />
        {leg(-26, 0, 'cw.l3')}
        {leg(44, 0.5, 'cw.l4')}
        <Ink pts={ellipse(70, -98 - bob, 34, 30, 22)} closed smooth seed="cw.head" color={ink} fill={paint('chat', fill, ink !== C.ink)} w={w} step={18} />
        <Ink pts={[[50, -118 - bob], [54, -150 - bob], [72, -126 - bob]]} closed seed="cw.e1" color={ink} fill={paint('chat', fill, ink !== C.ink)} w={w} step={16} />
        <Ink pts={[[80, -126 - bob], [98, -148 - bob], [100, -114 - bob]]} closed seed="cw.e2" color={ink} fill={paint('chat', fill, ink !== C.ink)} w={w} step={16} />
        {eyes === 'glow' ? <ellipse cx={86} cy={-100 - bob} rx={8} ry={10} fill="#FFF6C8" /> : <ellipse cx={88} cy={-100 - bob} rx={5} ry={6} fill={ink} />}
        {sock ? <At x={104} y={-82 - bob} r={80} k={0.7}><Sock seed="cw.sock" ink={ink} red /></At> : null}
      </g>
    </At>
  );
};

/** Un petit nuage de poussière qui s'ouvre puis disparaît (quand un objet tombe). */
export const Puff: React.FC<{x: number; y: number; t: number; at: number; ink?: string}> = ({x, y, t, at, ink = C.ink}) => {
  const u = (t - at) / 22;
  if (u < 0 || u > 1) return null;
  return (
    <g opacity={1 - u}>
      {[-1, 1].map((d) => (
        <Ink key={d} pts={ellipse(x + d * (20 + 50 * u), y - 10 - 10 * u, 14 + 10 * u, 10 + 6 * u, 14)} closed smooth seed={`pf${d}`} color={ink} w={LW * 0.5} step={12} />
      ))}
    </g>
  );
};
