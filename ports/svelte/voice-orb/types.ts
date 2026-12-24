import type { HTMLAttributes } from "svelte/elements";
import type { VoiceOrbState } from "./voice-orb";

export type VoiceOrbProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  state?: VoiceOrbState;
  level?: { readonly current: number };
  /** Largest width in pixels. It shrinks with its container. */
  size?: number;
  /** Dark, middle and light while idle or listening, then the same while speaking. Any CSS colour except a `var()`. */
  cool?: [string, string, string];
  warm?: [string, string, string];
};
