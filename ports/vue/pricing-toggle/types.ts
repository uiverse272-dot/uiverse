import type { Rich } from "./rich";

export type Plan = {
  name: string;
  monthly: number;
  /** per month, paid by the year */ yearly: number;
  features: string[];
  badge?: string;
  action?: Rich;
};
