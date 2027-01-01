// src/scenes/List.tsx: three sticky notes slap down one after another.
import React from 'react';
import {LIST, T} from '../config';
import {slap, StickyNote} from '../kit/stationery';
import {C, css, hand} from '../kit/theme';

const NOTES = [
  {x: -390, y: 0, rot: -3, color: C.noteYellow, n: '1', word: 'Review'},
  {x: 0, y: -20, rot: 2.2, color: C.notePink, n: '2', word: 'Space'},
  {x: 390, y: 10, rot: -2.4, color: C.noteBlue, n: '3', word: 'Teach'},
];
const clock = (frame: number) => T.act(frame, 'list', 2.9);

export const ListPaper: React.FC<{frame: number}> = ({frame}) => {
  const c = clock(frame);
  return (
    <>
      {NOTES.map((it, i) => {
        const {on, ...s} = slap(c - 0.55 - 0.55 * i, {dx: 160 + 70 * i, dy: 1050, rot: it.rot - 12}, it.rot);
        if (!on) return null;
        return (
          <StickyNote key={i} x={LIST.x + it.x} y={LIST.y + it.y} color={it.color} {...s}>
            <div style={{position: 'absolute', left: 34, top: 26, color: C.pen, ...css(hand(92, 700))}}>{it.n}</div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', color: C.navy, ...css(hand(60, 700))}}>{it.word}</div>
          </StickyNote>
        );
      })}
    </>
  );
};
