import type { HTMLAttributes } from "vue";

export type RainWindowProps = HTMLAttributes & {
  src?: string;
  /** How hard it rains, 0 to 100. */
  rain?: number;
  /** Any new value breathes on the glass. */
  breath?: number;
  speed?: number;
};
