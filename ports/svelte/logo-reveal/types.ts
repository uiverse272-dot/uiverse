import type { HTMLAttributes } from "svelte/elements";
import type { LogoShape } from "./logo-reveal";

export type LogoRevealProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  name: string;
  tag?: string;
  /** Drawn in this order. */
  shapes?: LogoShape[];
  viewBox?: string;
  color?: string;
};
