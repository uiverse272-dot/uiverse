import type { HTMLButtonAttributes } from "svelte/elements";

export type ButtonProps = HTMLButtonAttributes & {
  variant?: "solid" | "tint" | "outline" | "ghost" | "link";
  size?: "sm" | "md" | "lg";
  /** a square button that holds only an icon: give it an aria-label */
  icon?: boolean;
};
