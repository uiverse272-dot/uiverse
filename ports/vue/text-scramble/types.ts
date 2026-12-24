import type { HTMLAttributes } from "vue";

export type TextScrambleProps = Omit<HTMLAttributes, "children"> & {
  text: string;
  /** Milliseconds to wait before the first run. */
  delay?: number;
  /** Scramble again when the pointer arrives. */
  hover?: boolean;
  glyphs?: string;
};
