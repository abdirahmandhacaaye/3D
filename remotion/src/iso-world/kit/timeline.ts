// Beats -> frames. Every animation is keyed to a beat start, so changing one beat's length re-times the rest.
export type BeatLike = {id: string; sec: number};
export const makeTimeline = (beats: BeatLike[], fps: number) => {
  const starts: Record<string, number> = {};
  let acc = 0;
  for (const b of beats) {
    starts[b.id] = Math.round(acc * fps);
    acc += b.sec;
  }
  const total = Math.round(acc * fps);
  const index = (id: string) => {
    const i = beats.findIndex((b) => b.id === id);
    if (i < 0) throw new Error(`Unknown beat "${id}"`);
    return i;
  };
  const start = (id: string) => starts[beats[index(id)].id];
  const end = (id: string) => {
    const i = index(id);
    return i + 1 < beats.length ? starts[beats[i + 1].id] : total;
  };
  return {start, end, dur: (id: string) => end(id) - start(id), mid: (id: string) => Math.round((start(id) + end(id)) / 2), total, fps, sec: (s: number) => s * fps};
};
export type Timeline = ReturnType<typeof makeTimeline>;
