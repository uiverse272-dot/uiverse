export type LogoShape = string | { d: string; transform?: string; opacity?: number };

/* one petal, a lens from the centre outward, turned six times */
export const PETALS: LogoShape[] = Array.from({ length: 6 }, (_, i) => ({
  d: "M60 60C48 44 50 18 60 6C70 18 72 44 60 60Z",
  transform: `rotate(${i * 60} 60 60)`,
  opacity: i % 2 ? 1 : 0.55,
}));

/** Scripts whose letters join or stack must stay whole. */
export const JOINED = /[\u0590-\u109f\u1780-\u17ff]/;
