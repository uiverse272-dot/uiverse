export const COLORS = ["#2f7f86", "#e09a12", "#8a4fb0", "#4a5a6a", "#2f9a5a", "#2f5fb0"];

export const PACE = [2.6, 1.9, 3.8, 2.3, 2.9, 3.4];

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(Math.max(lo, hi), v));
