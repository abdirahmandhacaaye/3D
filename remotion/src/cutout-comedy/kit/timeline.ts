// Beats -> frames. Every animation is keyed to a beat start or end, so changing one beat's length re-times the rest.
export type BeatLike = {id: string; sec: number};
export const makeTimeline = (beats: BeatLike[], fps: number) => {
  const starts: number[] = [];
  let acc = 0;
  for (const b of beats) {
    starts.push(Math.round(acc * fps));
    acc += b.sec;
  }
  const total = Math.round(acc * fps);
  const index = (id: string) => {
    const i = beats.findIndex((b) => b.id === id);
    if (i < 0) throw new Error(`Unknown beat "${id}"`);
    return i;
  };
  const start = (id: string) => starts[index(id)];
  const end = (id: string) => starts[index(id) + 1] ?? total;
  return {start, end, dur: (id: string) => end(id) - start(id), total, fps, sec: (s: number) => Math.round(s * fps)};
};
export type Timeline = ReturnType<typeof makeTimeline>;
