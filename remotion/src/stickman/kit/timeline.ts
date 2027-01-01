// Beats -> frames. Every animation is keyed to a beat start, so changing one beat's `sec` re-times everything after it.
export type BeatLike = {id: string; sec: number};
export const makeTimeline = (beats: BeatLike[], fps: number) => {
  const starts: Record<string, number> = {};
  let acc = 0;
  for (const b of beats) [starts[b.id], acc] = [Math.round(acc * fps), acc + b.sec];
  const total = Math.round(acc * fps);
  const index = (id: string) => {
    const i = beats.findIndex((b) => b.id === id);
    if (i < 0) throw new Error(`Unknown beat "${id}"`);
    return i;
  };
  const start = (id: string) => starts[beats[index(id)].id];
  const end = (id: string) => (index(id) + 1 < beats.length ? starts[beats[index(id) + 1].id] : total);
  return {start, end, dur: (id: string) => end(id) - start(id), total, fps, sec: (s: number) => Math.round(s * fps)};
};
export type Timeline = ReturnType<typeof makeTimeline>;
