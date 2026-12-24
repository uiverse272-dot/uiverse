export type Series = { name: string; color: string; values: number[]; hidden?: boolean };

export const sum = (a: number[]) => a.reduce((s, n) => s + n, 0);

/** the next round number at or above `v`: 96 → 100, 720 → 800 */
export function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 4, 5, 6, 8, 10].find((m) => m * p >= v)! * p;
}

export const W = 430,
  H = 176,
  L = 34,
  R = 426,
  T = 12,
  B = 150;
