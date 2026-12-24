/* the layers of each picture move at their own speed */
export const drift = (px: number) => ({ transform: `translateX(calc(var(--x, 0) * ${px}px))` });
