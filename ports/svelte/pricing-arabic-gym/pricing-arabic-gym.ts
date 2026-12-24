export type Price = { total: string; note: string };

/* a barbell seen from the front, with one more pair of plates for each step */
export const PLATES = [
  ["#ff5c35", 34],
  ["#f7c23c", 29],
  ["#4f8fe0", 24],
  ["#f6f3ec", 18],
] as const;
