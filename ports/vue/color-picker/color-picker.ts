export type Hsva = { h: number; s: number; v: number; a: number };

export type Rgb = [number, number, number];

export const clamp = (n: number) => Math.max(0, Math.min(1, n));

export const two = (n: number) => Math.round(n).toString(16).padStart(2, "0");

export function toRgb({ h, s, v }: Hsva): Rgb {
  return [5, 3, 1].map((n) => {
    const k = (n + h / 60) % 6;
    return Math.round(255 * (v - v * s * clamp(Math.min(k, 4 - k))));
  }) as Rgb;
}

export function toHsva([r, g, b]: Rgb, a: number, hue: number): Hsva {
  const max = Math.max(r, g, b),
    d = max - Math.min(r, g, b);
  const h = !d ? hue : (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; /* greys keep the hue you were on */
  return { h, s: max ? d / max : 0, v: max / 255, a };
}

export const toHex = (c: Hsva) => `#${toRgb(c).map(two).join("")}${c.a < 1 ? two(c.a * 255) : ""}`;

export function fromHex(hex: string, hue = 0): Hsva {
  const long = hex.length < 6 ? hex.replace(/[0-9a-f]/gi, "$&$&") : hex;
  const [r = 0, g = 0, b = 0, a = 255] = (long.match(/[0-9a-f]{2}/gi) ?? []).map((x) => parseInt(x, 16));
  return toHsva([r, g, b], a / 255, hue);
}

export const linear = (n: number) => (n / 255 <= 0.04045 ? n / 255 / 12.92 : ((n / 255 + 0.055) / 1.055) ** 2.4);

export const luminance = (c: Rgb) => 0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]);

/** WCAG contrast of two solid hex colours: 4.5 or more is readable as body text. */
export function contrast(a: string, b: string) {
  const [x, y] = [a, b].map((c) => luminance(toRgb(fromHex(c))));
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export function oklch(c: Rgb) {
  const [r, g, b] = c.map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    C = Math.hypot(A, B);
  return `${(0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s).toFixed(3)} ${C.toFixed(3)} ${C < 0.002 ? 0 : (((Math.atan2(B, A) * 180) / Math.PI + 360) % 360).toFixed(1)}`;
}

export const formats = ["HEX", "RGB", "HSL", "OKLCH"] as const;

export type Format = (typeof formats)[number];

/** Writes a colour as hex, rgb(), hsl() or oklch(). */
export function formatColor(c: Hsva, as: Format) {
  const alpha = c.a < 1 ? ` / ${Math.round(c.a * 100)}%` : "";
  if (as === "RGB") return `rgb(${toRgb(c).join(" ")}${alpha})`;
  if (as === "OKLCH") return `oklch(${oklch(toRgb(c))}${alpha})`;
  if (as === "HEX") return toHex(c);
  const l = c.v * (1 - c.s / 2),
    s = l > 0 && l < 1 ? (c.v - l) / Math.min(l, 1 - l) : 0;
  return `hsl(${Math.round(c.h) % 360} ${Math.round(s * 100)}% ${Math.round(l * 100)}%${alpha})`;
}

/* let the browser read whatever was typed: any CSS colour works */
export function parse(text: string, hue: number): Hsva | null {
  const s = /^[0-9a-f]{3,8}$/i.test(text.trim()) ? `#${text.trim()}` : text.trim();
  if (!CSS.supports("color", s) || /^(inherit|initial|unset|revert|currentcolor|var)/i.test(s)) return null;
  const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d")!;
  ctx.fillStyle = s;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  return a ? toHsva([r, g, b], a / 255, hue) : null;
}

export type Dropper = { new (): { open(): Promise<{ sRGBHex: string }> } };

export const dropper = () => (window as unknown as { EyeDropper?: Dropper }).EyeDropper;
