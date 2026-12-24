export type Point = {
  /** under the chart: "5 Oct" */ label: string;
  /** in the tooltip: "Mon 5 Oct" */ name?: string;
  /** what it is compared with: "Sat 5 Sep" */ before?: string;
};

export type Metric = {
  id: string;
  name: string;
  /** one number for each point */
  values: number[];
  /** the same points in the period before */
  before?: number[];
  /** shown big. Default: the sum, which is wrong for averages and rates, so pass those */
  total?: number;
  totalBefore?: number;
  format?: (value: number) => string;
  /** shorter, for the scale: "$2K" */
  short?: (value: number) => string;
  /** true for refunds, costs and the like */
  lowerIsBetter?: boolean;
};

export const words = {
  metric: "Metric",
  period: "Period",
  compare: "Compare to previous",
  type: "Chart type",
  bars: "Bar chart",
  line: "Line chart",
  empty: "Nothing sold in this period",
  versus: "vs previous",
  change: (percent: string, up: boolean) => `${up ? "up" : "down"} ${percent}`,
  help: "Use the left and right arrow keys to read each point.",
};

export const plain = (v: number) =>
  new Intl.NumberFormat("en", Math.abs(v) < 1 ? { maximumSignificantDigits: 3 } : { maximumFractionDigits: 2 }).format(v);

export const add = (list: number[]) => list.reduce((a, b) => a + b, 0);

/** four or five round steps that hold every value and zero */
export function scaleFor(values: number[]) {
  const low = Math.min(0, ...values),
    high = Math.max(0, ...values);
  if (low === high) return { from: 0, to: 1, ticks: [0] };
  const raw = (high - low) / 4,
    size = 10 ** Math.floor(Math.log10(raw));
  let step = [1, 2, 2.5, 5, 10].find((m) => m * size >= raw * 0.999)! * size;
  if (values.every(Number.isInteger)) step = Math.max(1, Math.ceil(step)); /* no half orders */
  const first = Math.floor((low * 1.04) / step),
    last = Math.ceil((high * 1.04) / step);
  const ticks = Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)));
  return { from: ticks[0], to: ticks[ticks.length - 1], ticks };
}

/* a smooth line that never goes past a value (monotone cubic), in a box of 100 by 100 */
export function curve(p: [number, number][]) {
  const slope = p.slice(1).map((b, i) => (b[1] - p[i][1]) / (b[0] - p[i][0]));
  const lean = p.map((_, i) => {
    const a = slope[i - 1],
      b = slope[i];
    return a === undefined || b === undefined ? (a ?? b ?? 0) : a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return p
    .map(([x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [x0, y0] = p[i - 1],
        h = (x - x0) / 3;
      return `C${[x0 + h, y0 + lean[i - 1] * h, x - h, y - lean[i] * h, x, y].map((n) => n.toFixed(2)).join(" ")}`;
    })
    .join("");
}

/* no percentage exists when the period before was zero */
export const change = (now: number, before?: number) => (before ? ((now - before) / Math.abs(before)) * 100 : null);

export type TabProps = { metric: Metric; id: string; on: boolean; panel: string; say: (value: number | null) => string; pick: () => void };
