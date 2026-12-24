/** the new text, or `{ say }` to answer above the text without changing it */
export type PrismResult = string | { say: string };

export type PrismCommand = { label: string; run: (text: string, signal: AbortSignal) => PrismResult | Promise<PrismResult> };
