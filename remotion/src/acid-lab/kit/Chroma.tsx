import React from 'react';

/**
 * Motion blur for this style: never a soft blur. A fast move gets a chromatic split in the palette:
 * an acid-green ghost on one side and a white ghost on the other, `d` px apart (proportional to speed).
 */
export const Chroma: React.FC<{id: string; d: number; children: React.ReactNode}> = ({id, d, children}) => {
  const on = Math.abs(d) > 0.4;
  return (
    <>
      {on ? (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <defs>
            <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
              <feOffset in="SourceGraphic" dx={-d} dy={0} result="a" />
              <feColorMatrix in="a" type="matrix" values="0 0 0 0 0.76  0 0 0 0 1  0 0 0 0 0.24  0 0 0 0.62 0" result="ag" />
              <feOffset in="SourceGraphic" dx={d} dy={0} result="b" />
              <feColorMatrix in="b" type="matrix" values="0 0 0 0 0.95  0 0 0 0 0.96  0 0 0 0 0.93  0 0 0 0.5 0" result="bw" />
              <feMerge>
                <feMergeNode in="ag" />
                <feMergeNode in="bw" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
        </svg>
      ) : null}
      <div style={{position: 'absolute', inset: 0, filter: on ? `url(#${id})` : undefined}}>{children}</div>
    </>
  );
};
