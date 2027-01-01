// Every scene gets the same props. t = frames since its beat started, dur = the beat length in frames.
export type SceneProps = {t: number; dur: number; cx: number; webcam: boolean; frame: number; fps: number};
