import type { HTMLAttributes } from "svelte/elements";

export type SlatRibbonProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** What a screen reader hears. */
  label?: string;
  /** The metal on one edge and on the other. */
  colors?: [string, string];
  /** Half turns round the loop, 0 to 8. */
  twists?: number;
  /** 24 to 320. */
  slats?: number;
  speed?: number;
};
