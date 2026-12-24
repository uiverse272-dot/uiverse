export type Check = (value: string) => string | Promise<string>;

export function passwordStrength(v: string) {
  if (v.length < 6) return v ? 1 : 0;
  return Math.min(4, 1 + Number(v.length >= 10) + Number(/\d|[^\w\s]/.test(v)) + Number((/[a-z]/.test(v) && /[A-Z]/.test(v)) || v.length >= 16));
}
