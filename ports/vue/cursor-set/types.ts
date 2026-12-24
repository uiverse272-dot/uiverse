import type { HTMLAttributes } from "vue";

export type AreaProps = HTMLAttributes & {
  /** Move by itself while nobody is pointing at it. */
  idle?: boolean;
};
