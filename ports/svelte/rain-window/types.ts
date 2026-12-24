import type { HTMLAttributes } from "svelte/elements";

export type RainWindowProps = HTMLAttributes<HTMLDivElement> & {
  src?: string;
  /** How hard it rains, 0 to 100. */
  rain?: number;
  /** Any new value breathes on the glass. */
  breath?: number;
  speed?: number;
};
