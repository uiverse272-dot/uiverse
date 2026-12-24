import type { HTMLAttributes } from "svelte/elements";

export type DotGridProps = HTMLAttributes<HTMLDivElement> & {
  /** A dot at rest. */
  color?: string;
  /** From just touched to right under the pointer. */
  glow?: string[];
  /** Space between dots, in pixels. */
  gap?: number;
  /** Radius of a dot at rest. */
  size?: number;
  /** How far the pull reaches, in pixels. */
  reach?: number;
  /** Set to false for no ripple on a click. */
  ripple?: boolean;
  speed?: number;
};
