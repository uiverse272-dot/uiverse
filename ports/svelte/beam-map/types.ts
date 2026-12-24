import type { Rich } from "./rich";
import type { HTMLAttributes } from "svelte/elements";

export type BeamNode = {
  id: string;
  name: string;
  icon: Rich;
  /** `in` feeds the middle, `out` is fed by it. */
  side: "in" | "out";
  color?: string;
  /** Place on the board, 0 to 1 from the start edge and from the top. Left out, a side is spread evenly. */
  x?: number;
  y?: number;
};

export type BeamMapProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "onToggle"> & {
  label?: string;
  hub: Pick<BeamNode, "id" | "name" | "icon">;
  nodes: BeamNode[];
  /** Ids that are switched off. Leave it out and the map keeps track itself. */
  off?: string[];
  onToggle?: (id: string, on: boolean) => void;
};
