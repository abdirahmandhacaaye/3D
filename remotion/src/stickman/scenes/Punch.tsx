// punch: a still close-up of Steve. An ominous "..." appears dot by dot and his eyes slide over to it; he looks back at
// us, his shoulders drop (anticipation), and on the zoom punch his arms fly up (the forearms whip up a moment later),
// his hair flicks, shock lines burst out and DEADLINE: TODAY is written on in red. He gulps before the cut.
import React from 'react';
import {Easing} from 'remotion';
import {ellipse, type P} from '../kit/boil';
import {Camera, Sheet} from '../kit/Camera';
import {drawP, Ink} from '../kit/Ink';
import {pose, type Pose, track} from '../kit/rig';
import {FACE, type Face, Stick} from '../kit/Stick';
import {blinkAt, bump, C, clamp01, EASE, LW, mix, prog} from '../kit/theme';
import {Punch as Slam} from '../kit/Type';
import type {SceneProps} from './common';

const TAKE = Easing.bezier(0.45, 0, 0.25, 1); // the arms fly up: a quick, smooth raise (fastest in the middle, soft landing)

export const Punch: React.FC<SceneProps> = ({t, dur, cx}) => {
  const s = 4.2, hit = Math.round(dur * 0.373); // the zoom punch (56 at 3 s)
  const fx = cx - 300, fy = 540; // face centre
  const R = 34 * s;
  const hipY = fy + R + 8 * s + 118 * s;
  // ---- the arms: hanging -> shoulders drop (anticipation) -> arms fly up beside his head, hands open
  const REST: Pose = pose({x: fx, y: hipY, tilt: 3, aS: 17, aE: -6, bS: -17, bE: 6});
  const TUCK: Pose = {...REST, y: hipY + 10, tilt: 5, aS: 10, aE: -12, bS: -10, bE: 12};
  const UP: Pose = {...REST, y: hipY - 14, tilt: -2, aS: 150, aE: 20, bS: -150, bE: -20};
  const SET: Pose = {...UP, y: hipY - 8, tilt: 0, aS: 146, aE: 18, bS: -146, bE: -18};
  const keys = [
    {t: 0, p: REST},
    {t: hit - 9, p: REST},
    {t: hit - 1, p: TUCK},
    {t: hit + 9, p: UP, e: TAKE},
    {t: hit + 28, p: SET},
  ];
  const p0 = track(t, keys), lag = track(t - 2.5, keys); // the forearms trail the upper arms
  const breath = clamp01((t - hit - 30) / 20) * Math.sin(((t - hit - 30) / 64) * Math.PI * 2);
  const gulp = bump(t, dur - 28, 16);
  const p: Pose = {...p0, aE: lag.aE, bE: lag.bE, aS: p0.aS - 1.5 * breath, bS: p0.bS + 1.5 * breath, tilt: p0.tilt + 4 * gulp, y: p0.y + 3 * gulp};
  const shocked = t >= hit;
  // ---- the face: worried and still, eyes slide to the dots, back to us, a blink, then the shock
  const side = prog(t, 14, 9) * (1 - prog(t, 38, 9));
  const face: Face = shocked
    ? {...FACE.shock, mouth: t >= dur - 30 ? 'wavy' : 'o', sweat: clamp01((t - hit - 10) / 70)}
    : {eyes: 'dot', mouth: 'line', brows: 'worry', lookY: mix(0.1, 0.05, side)};
  const look = shocked ? 0 : mix(0.1, 0.62, side);
  const blink = shocked ? blinkAt(t, 5, 120) * (t > hit + 30 ? 1 : 0) : Math.max(bump(t, hit - 12, 8) ** 1.5, 0);
  const sway = 16 * bump(t, hit, 18);
  // ---- shock lines burst out from the head on the punch
  const lines = shocked
    ? [-160, -128, -98, -70, -40, -14, 194].map((a, i) => {
        const r0 = R * 1.3, r1 = R * (1.6 + 0.07 * (i % 2)), ang = (a * Math.PI) / 180;
        const k = EASE.out(clamp01((t - hit - (i % 3)) / 6));
        const pts: P[] = [[fx + Math.cos(ang) * r0, fy + Math.sin(ang) * r0], [fx + Math.cos(ang) * mix(r0, r1, k), fy + Math.sin(ang) * mix(r0, r1, k)]];
        return k > 0 ? <Ink key={i} pts={pts} seed={`pu.l${i}`} w={LW * 1.3} step={60} /> : null;
      })
    : null;
  const dots = !shocked
    ? [0, 1, 2].map((i) => {
        const at = Math.round(hit * (0.16 + i * 0.2));
        const k = EASE.out(clamp01((t - at) / 7));
        return k > 0 ? <Ink key={i} pts={ellipse(fx + R + 76 + i * 56, fy - 30, 12 * mix(0.4, 1, k), 12 * mix(0.4, 1, k), 12)} smooth closed seed={`pu.d${i}`} fill={C.ink} w={LW * 0.6} step={10} opacity={k} /> : null;
      })
    : null;
  const tx = cx + 330; // clear of his raised hand even after the punch (x1.15 about his face)
  return (
    <>
      <Camera t={t} dur={dur} x={fx} y={fy} punches={[{at: hit, to: 1.15, len: 10, x: fx, y: fy}]}>
        <Sheet>
          <Stick pose={p} s={s} face={face} look={look} blink={blink} sway={sway} lw={LW * 2} hands={t >= hit + 2 ? ['open', 'open'] : undefined} />
          {lines}
          {dots}
        </Sheet>
      </Camera>
      {/* the words sit outside the camera: they are written on crisply while the face punches in behind them */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0}}>
        <Slam text="DEADLINE:" x={tx} y={448} size={96} t={t} at={hit + 1} len={9} />
        <Slam text="TODAY" x={tx} y={652} size={200} t={t} at={hit + 7} len={11} color={C.red} line={C.ink} seed="pu.ul" />
      </svg>
    </>
  );
};
