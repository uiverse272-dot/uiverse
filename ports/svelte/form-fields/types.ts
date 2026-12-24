import type { Snippet } from "svelte";
import type { Rich } from "./rich";
import type { HTMLInputAttributes } from "svelte/elements";
import type { Check } from "./form-fields";

export type FieldProps = Omit<HTMLInputAttributes, "prefix" | "onChange" | "children" | "type"> & {
  type?: string;
  label: string;
  hint?: Rich;
  /** a second word beside the label, such as "Optional" */
  aside?: Rich;
  /** text before the value, such as "@" or "https://" */
  prefix?: Rich;
  check?: Check;
  onChange?: (value: string) => void;
  /** draws a textarea that grows, with a counter when there is a maxLength */
  multiline?: boolean;
  /** drawn between the box and the message */
  children?: Snippet;
};
