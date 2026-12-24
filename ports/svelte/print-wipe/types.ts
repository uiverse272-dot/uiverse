import type { Rich } from "./rich";
import type { HTMLAttributes } from "svelte/elements";

export type PrintWipeProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "onChange"> & {
  /** Names the slider. */
  label: string;
  /** Underneath, seen past the handle. */
  before: Rich;
  /** On top, seen up to the handle. */
  after: Rich;
  /** How much of `after` shows, 0 to 100. Leave it out and it keeps track itself. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
};
