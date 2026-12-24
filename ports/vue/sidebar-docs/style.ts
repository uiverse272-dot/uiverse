/** A number of pixels, or nothing. */
export const px = (n: number | string | null | undefined) => (typeof n === "number" ? `${n}px` : (n ?? undefined));
