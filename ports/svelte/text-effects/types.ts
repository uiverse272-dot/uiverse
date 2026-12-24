import type { HTMLAttributes } from "svelte/elements";
import type { TextEffectName } from "./text-effects";

export type TextEffectProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  text: string;
  effect?: TextEffectName;
  as?: keyof HTMLElementTagNameMap;
};
