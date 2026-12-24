import type { HTMLAttributes } from "svelte/elements";
import type { Painter, DitherMethod } from "./dither-studio";

export type DitherImageProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "onError"> & {
  /** A picture address, a file, or a function that paints one. Keep a function outside your component. */
  src: string | Blob | Painter;
  alt: string;
  method?: DitherMethod;
  /** Size of a dot in pixels, 2 to 14. */
  size?: number;
  /** 100 leaves the picture as it is. */
  contrast?: number;
  /** Paper, then ink. An ink lighter than its paper prints as a negative, so dark themes look right. */
  colors?: [string, string];
  /** The picture could not be read. */
  onError?: () => void;
};

export type DitherStudioProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  src?: DitherImageProps["src"];
  alt?: string;
  title?: string;
  inks?: Record<string, [string, string]>;
};
