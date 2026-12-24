/* how many spans each one is drawn with */
export const parts = {
  arc: 0,
  bars: 5,
  checker: 0,
  orbit: 0,
  bounce: 3,
  fill: 0,
  flip: 0,
  ripple: 2,
  bite: 2,
  barber: 0,
  "pulse-grid": 9,
  clock: 0,
  newton: 5,
  dial: 0,
  eclipse: 0,
  typing: 0,
};

export type LoaderKind = keyof typeof parts;

export const loaderKinds = Object.keys(parts) as LoaderKind[];
