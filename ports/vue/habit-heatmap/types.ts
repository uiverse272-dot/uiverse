import type { Rich } from "./rich";
import type { Entry } from "./habit-heatmap";

export type Habit = {
  id: string;
  name: string;
  /** "km", "pages" */
  unit: string;
  /** for exactly one: "page" */
  unitOne?: string;
  /** by day, "YYYY-MM-DD" */
  log: Record<string, Entry>;
  /** where the 2nd, 3rd and 4th shade begin. Default: a quarter of the logged days in each */
  cuts?: [number, number, number];
  /** dark to light; the last one also colours the button */
  colors?: [string, string, string, string];
  icon?: Rich;
  /** what the − and + buttons add */
  step?: number;
  /** the most one day can hold */
  max?: number;
  /** days off, hatched in the grid. They still end a streak */
  away?: { from: string; to: string; note: string }[];
};
