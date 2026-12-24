import type { HTMLAttributes } from "vue";

export type StageLightsProps = HTMLAttributes & {
  /** Middle, left and right lamp. */
  colors?: [string, string, string];
  /** How smoky the room is, 0 to 100. */
  haze?: number;
  /** How wide the beams are, 0 to 100. */
  beam?: number;
  speed?: number;
};
