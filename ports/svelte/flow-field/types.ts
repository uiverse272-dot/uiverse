import type { HTMLAttributes } from "svelte/elements";

export type FlowFieldProps = HTMLAttributes<HTMLDivElement> & {
  /** Must be solid: it is also the wash that fades the trails. */
  background?: string;
  /** The inks. */
  colors?: string[];
  /** Another number, another current. */
  seed?: number;
  /** 1 is about one particle for every 260 square pixels, 2600 at most. */
  density?: number;
  speed?: number;
};
