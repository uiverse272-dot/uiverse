export type Filters = {
  /** what is chosen in each facet, by its key */ picked: Record<string, string[]>;
  /** left out when it covers everything */ price?: [low: number, high: number];
};

export const NO_FILTERS: Filters = { picked: {} };

export type Facet<T> = {
  key: string;
  label: string;
  /** what an item counts as: one value, several, or true and false for a switch */
  of: (item: T) => string | string[] | boolean;
  look?: "list" | "tiles" | "swatches" | "switch";
  /** the choices, in order; otherwise they are read from the items */
  values?: string[];
  /** the CSS colour of a value, for look="swatches" */
  colour?: (value: string) => string;
};

export type Price<T> = { of: (item: T) => number; min: number; max: number; step?: number; /** such as "£" */ unit: string };

export type Sort<T> = { label: string; compare?: (a: T, b: T) => number };

export const TEXT = {
  filters: "Filters",
  price: "Price",
  from: "From",
  to: "To",
  lowest: "Lowest price",
  highest: "Highest price",
  count: "{n} of {all} pieces",
  found: "{n} found",
  chosen: "{n} chosen",
  remove: "Remove {label}",
  clear: "Clear all",
  show: "Show {n} results",
  close: "Close filters",
  sort: "Sort",
  none: "Nothing fits all of that",
  why: "“{label}” rules out the most. Without it you would see {n}.",
};

export type Text = typeof TEXT;

export type Rules<T> = { facets: Facet<T>[]; price?: Price<T> };

export const say = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k]));

export const valuesOf = <T>(facet: Facet<T>, item: T) => [facet.of(item)].flat().map(String);

/** Whether an item passes, leaving out one facet (or "price") if you name it. */
export function passes<T>(item: T, value: Filters, { facets, price }: Rules<T>, except?: string) {
  if (price && value.price && except !== "price" && (price.of(item) < value.price[0] || price.of(item) > value.price[1])) return false;
  return facets.every((f) => {
    const picked = value.picked[f.key];
    return f.key === except || !picked?.length || valuesOf(f, item).some((v) => picked.includes(v));
  });
}

export const pick = (value: Filters, key: string, v: string): Filters => {
  const now = value.picked[key] ?? [];
  return { ...value, picked: { ...value.picked, [key]: now.includes(v) ? now.filter((x) => x !== v) : [...now, v] } };
};

export type RailProps<T> = { items: T[]; rules: Rules<T>; value: Filters; onChange: (value: Filters) => void; text: Text };

/* how many items each value would leave, with this group's own choices set aside */
export function tally<T>(items: T[], value: Filters, rules: Rules<T>, f: Facet<T>) {
  const counts = new Map<string, number>();
  for (const item of items)
    if (passes(item, value, rules, f.key)) for (const v of new Set(valuesOf(f, item))) counts.set(v, (counts.get(v) ?? 0) + 1);
  return counts;
}

export const BARS = 36;

/** How the prices are spread. Each piece leans a little into its neighbours, so a small shop still makes a shape. */
export function spread(prices: number[], min: number, max: number) {
  const bars = new Array<number>(BARS).fill(0);
  for (const p of prices) {
    const at = Math.min(BARS - 1, Math.max(0, Math.floor(((p - min) / (max - min)) * BARS)));
    [0.2, 0.55, 1, 0.55, 0.2].forEach((w, i) => {
      if (bars[at + i - 2] !== undefined) bars[at + i - 2] += w;
    });
  }
  return bars;
}
