// src/scenes/Title.tsx: the heading inks in, the pen comes in from the hand, writes the subtitle, leaves.
import React from 'react';
import {CAM, park, T, TITLE} from '../config';
import {Sheet} from '../kit/desk';
import {baselineOf, Handwrite, InkIn, nibAt, planWrite, type WritePlan} from '../kit/ink';
import {E, seg} from '../kit/motion';
import {C, css, hand, heading} from '../kit/theme';
import {pose, Tool, type ToolPose} from '../kit/tools';

const HEAD = heading(124, 700);
const SUB = hand(70, 400);
const SY = 70; // the sheet centre sits 70 px below TITLE
const HEAD_Y = -194, SUB_Y = -86; // baselines (sheet space), on dot rows
const W: [number, number] = [1.62, 2.72]; // when the pen writes, on the action clock
const clock = (frame: number) => T.act(frame, 'title', 3.6); // the beat's actions need 3.6 s
let plan: WritePlan | null = null;
const SUBP = () => (plan ??= planWrite("a beginner's guide", SUB)); // measure lazily, after the fonts are in

export const TitlePaper: React.FC<{frame: number}> = ({frame}) => {
  const c = clock(frame), s = SUBP();
  return (
    <Sheet x={TITLE.x} y={TITLE.y + SY} w={1440} h={1140} kind="dots">
      <div style={{position: 'absolute', left: -1000, width: 2000, top: HEAD_Y - baselineOf(HEAD), textAlign: 'center', ...css(HEAD)}}>
        <InkIn text="How Memory Works" font={HEAD} color={C.navy} t={c - 0.3} />
      </div>
      <Handwrite plan={s} x={-s.total / 2} y={SUB_Y} p={seg(c, W[0], W[1])} color={C.pen} />
    </Sheet>
  );
};

export const TitleTools: React.FC<{frame: number}> = ({frame}) => {
  const c = clock(frame), s = SUBP(), away = park(CAM.title);
  if (c < 1.1 || c > 3.6) return null; // off-frame
  const at = (p: number): ToolPose => {
    const n = nibAt(s, p); // the nib rides the ink edge
    return {x: TITLE.x - s.total / 2 + n.x, y: TITLE.y + SY + SUB_Y + n.y, rot: 37, lift: n.lift, tilt: 1};
  };
  let pen: ToolPose;
  if (c < W[0]) pen = pose(c, [{t: 1.1, ...away, rot: 50, lift: 1, tilt: 0.8}, {t: 1.52, ...at(0), lift: 0.4, e: E.out}, {t: W[0], ...at(0)}]);
  else if (c <= W[1]) pen = at(seg(c, W[0], W[1]));
  else pen = pose(c, [{t: W[1], ...at(1)}, {t: 3.1, ...at(1), lift: 1}, {t: 3.6, ...away, rot: 52, lift: 1, tilt: 1, e: E.in}]);
  return <Tool kind="pen" {...pen} />;
};
