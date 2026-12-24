import type { Rich } from "./rich";

export type Column<T> = {
  key: string;
  label: string;
  value: (row: T) => string | number;
  render?: (row: T) => Rich;
  align?: "start" | "end";
};
