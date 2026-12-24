import type { HTMLAttributes } from "vue";
import type { TextEffectName } from "./text-effects";

export type TextEffectProps = /* @vue-ignore */ Omit<HTMLAttributes, "children"> & {
  text: string;
  effect?: TextEffectName;
  as?: keyof HTMLElementTagNameMap;
};
