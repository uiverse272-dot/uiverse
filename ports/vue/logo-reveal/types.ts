import type { HTMLAttributes } from "vue";
import type { LogoShape } from "./logo-reveal";

export type LogoRevealProps = Omit<HTMLAttributes, "children"> & {
  name: string;
  tag?: string;
  /** Drawn in this order. */
  shapes?: LogoShape[];
  viewBox?: string;
  color?: string;
};
