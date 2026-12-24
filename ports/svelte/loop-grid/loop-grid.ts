export type LoopTrack = {
  name: string;
  color: string;
  /** Plays one hit at `when` on the audio clock. */
  hit: (audio: AudioContext, when: number) => void;
};

/** A plain electronic hit. `slide` is where the pitch falls to. */
export const tone =
  (type: OscillatorType, pitch: number, loud: number, seconds: number, slide?: number): LoopTrack["hit"] =>
  (audio, when) => {
    const osc = audio.createOscillator(),
      gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(pitch, when);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, when + 0.13);
    gain.gain.setValueAtTime(loud, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + seconds);
    osc.connect(gain).connect(audio.destination);
    osc.start(when);
    osc.stop(when + seconds + 0.02);
  };

export const KIT: LoopTrack[] = [
  { name: "Kick", color: "#ff643d", hit: tone("sine", 155, 0.2, 0.23, 45) },
  { name: "Rim", color: "#ffe451", hit: tone("triangle", 395, 0.09, 0.1) },
  { name: "Hat", color: "#94c5fc", hit: tone("square", 5900, 0.012, 0.034) },
  { name: "Bell", color: "#93e1a1", hit: tone("sine", 880, 0.06, 0.29) },
];

export const BEAT = ["x..xx...", "..x...x.", "x.x.x.xx", ".x...x.."];
