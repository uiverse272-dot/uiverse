/** A number of pixels, or nothing. */
export const px = (n: number | string | null | undefined) => (typeof n === "number" ? `${n}px` : (n ?? undefined));

/** { color: "red" } as "color: red". */
export const toCss = (style: Record<string, string | number | null | undefined> = {}) =>
  Object.entries(style)
    .filter(([, v]) => v != null)
    .map(([k, v]) => `${k.startsWith("--") ? k : k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}: ${v}`)
    .join("; ");
