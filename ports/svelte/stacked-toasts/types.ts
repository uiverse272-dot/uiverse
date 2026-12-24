import type { Rich } from "./rich";
import type { Kind } from "./stacked-toasts";

export type Options = {
  text?: Rich;
  kind?: Kind;
  /** milliseconds; 0 stays until closed */ ms?: number;
  action?: { label: string; onClick: () => void };
};

export type Toast = Options & { id: number; title: Rich; out?: boolean };
