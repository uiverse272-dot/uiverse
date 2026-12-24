import type { HTMLAttributes } from "svelte/elements";
import type { VoiceSource } from "./voice-waveform";

export type VoiceWaveformProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "onError"> & {
  source?: VoiceSource;
  onStart?: () => void;
  /** Called with the length in seconds. */
  onStop?: (seconds: number) => void;
  /** What to say when the source can't start, for example when permission is refused. */
  problem?: (error: unknown) => string;
};
