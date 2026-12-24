import type { HTMLAttributes } from "svelte/elements";

export type TextScrambleProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  text: string;
  /** Milliseconds to wait before the first run. */
  delay?: number;
  /** Scramble again when the pointer arrives. */
  hover?: boolean;
  glyphs?: string;
};
