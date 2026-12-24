import type { HTMLAttributes } from "svelte/elements";

export type AreaProps = HTMLAttributes<HTMLDivElement> & {
  /** Move by itself while nobody is pointing at it. */
  idle?: boolean;
};
