import type { HTMLAttributes } from "svelte/elements";
import type { CubeRippleMode } from "./cube-ripple";

export type CubeRippleProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** What a screen reader hears. */
  label?: string;
  mode?: CubeRippleMode;
  /** Spelled in `word` mode. Any letter or symbol your fonts have. */
  word?: string;
  /** From the bottom of a wave to its top. Any CSS colour except a `var()`. */
  colors?: [string, string, string];
  speed?: number;
};
