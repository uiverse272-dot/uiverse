import type { HTMLAttributes } from "vue";

export type AsciiFieldProps = HTMLAttributes & {
  /** From the faintest character to the brightest. */
  colors?: string[];
  /** The colour near the pointer. */
  wake?: string;
  /** Characters from empty to full. The first is never drawn. */
  characters?: string;
  /** Line height of one character, in pixels. */
  cell?: number;
  /** How far the wake reaches, in pixels. */
  reach?: number;
  speed?: number;
};
