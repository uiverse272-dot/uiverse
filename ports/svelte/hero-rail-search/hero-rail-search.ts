export type Trip = { from: string; to: string; day: string; people: number };

/* each is one window wide and starts and ends at the same height, so two in a row never show a seam */
export const FAR = "M0 170L120 92l70 44 110-96 120 90 90-50 130 74 100-84 120 70 110-60 120 78 90-46 100 58v90H0z";

export const TREES = [60, 130, 330, 520, 575, 760, 960, 1040, 1190]
  .map((x, i) => `M${x} 214v-14h-22l26-${46 + (i % 3) * 14} 26 ${46 + (i % 3) * 14}h-22v14z`)
  .join("");
