import type { HTMLAttributes } from "vue";
import type { LoopTrack } from "./loop-grid";

export type LoopGridProps = Omit<HTMLAttributes, "children" | "onChange" | "title"> & {
  title?: string;
  tracks?: LoopTrack[];
  /** One text per track, `x` for a hit. Its length is the number of steps. */
  defaultPattern?: string[];
  defaultTempo?: number;
  onChange?: (pattern: string[]) => void;
};
