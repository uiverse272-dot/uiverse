import type { HTMLAttributes } from "vue";

export type GrainGradientProps = HTMLAttributes & {
  /** Up to four blobs. Any CSS colour, `var()` included. */
  colors?: string[];
  background?: string;
  /** Strength of the grain, 0 to 1. */
  grain?: number;
  /** `multiply` for light backgrounds, `screen` for dark ones. */
  blend?: "multiply" | "screen" | "normal";
  speed?: number;
};
