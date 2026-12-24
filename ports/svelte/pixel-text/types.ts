import type { HTMLAttributes } from "svelte/elements";

export type PixelTextProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  text: string;
  /** Any CSS colours except a `var()`, dealt out across the pixels. */
  colors?: string[];
  /** Height of the drawing in pixels. The word is scaled to fit inside it. */
  height?: number;
  /** How far the pointer pushes, in pixels. */
  reach?: number;
};
