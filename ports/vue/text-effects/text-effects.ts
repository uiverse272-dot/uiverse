export const effects = ["rise", "focus", "bounce", "marker", "slice", "flip", "stretch", "neon", "wash", "swing"] as const;

export type TextEffectName = (typeof effects)[number];

/** Scripts whose letters join or stack must stay whole. */
export const JOINED = /[\u0590-\u109f\u1780-\u17ff]/,
  RTL = /[\u0590-\u08ff]/;
