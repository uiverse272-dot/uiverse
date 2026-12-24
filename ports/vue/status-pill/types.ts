import type { Rich } from "./rich";

export type PillActivity = {
  /** a new id plays the entrance again */
  id: string;
  /** names the pill and is announced, for example "Yara is calling" */
  label: string;
  small: Rich;
  /** without it the pill stays small and cannot be pressed */
  big?: Rich;
};
