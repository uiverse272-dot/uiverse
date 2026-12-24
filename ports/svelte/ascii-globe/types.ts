import type { HTMLAttributes } from "svelte/elements";

export type AsciiGlobeProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** What a screen reader hears. */
  label?: string;
  sea?: string;
  land?: string;
  /** Characters across, 24 to 120. More is finer and slower. */
  columns?: number;
  /** Radians per second. 0 stops the drift; dragging still works. */
  speed?: number;
  /** Whether a point is land. Latitude runs -π/2 to π/2, longitude goes round and round. Keep it outside your component. */
  isLand?: (latitude: number, longitude: number) => boolean;
};
