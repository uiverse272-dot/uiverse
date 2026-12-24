import type { HTMLAttributes } from "svelte/elements";

export type SilkFieldProps = HTMLAttributes<HTMLDivElement> & {
  /** Two or more, spread from left to right. */
  colors?: string[];
  /** How tall the waves are, 0 to 100. */
  height?: number;
  lines?: number;
  speed?: number;
};
