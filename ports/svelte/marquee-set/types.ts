import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";

export type MarqueeProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  label: string;
  /** Pixels a second. Below zero it runs to the left, above to the right. */
  speed?: number;
  /** Space between items, in pixels. */
  gap?: number;
  /** Lean into the movement when thrown. */
  lean?: boolean;
  /** Set it to control the movement yourself; the built-in button then goes away. */
  paused?: boolean;
  children?: Snippet;
};
