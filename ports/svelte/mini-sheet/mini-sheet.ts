export type Sheet = { /** what was typed, by cell name: { A1: "8", B1: "=A1*2" } */ cells: Record<string, string>; bold: string[] };

export type Plain = number | string | boolean;

export type Value = Plain | { error: string };

export const nameOf = (x: number, y: number) => String.fromCharCode(65 + x) + (y + 1);

export const spot = (key: string): [number, number] => [key.charCodeAt(0) - 65, Number(key.slice(1)) - 1];

/** every cell of the box between two corners, row by row */
export function box(a: string, b: string) {
  const [ax, ay] = spot(a),
    [bx, by] = spot(b),
    rows: string[][] = [];
  for (let y = Math.min(ay, by); y <= Math.max(ay, by); y++)
    rows.push(Array.from({ length: Math.abs(ax - bx) + 1 }, (_, i) => nameOf(Math.min(ax, bx) + i, y)));
  return rows;
}

/* ---- formulas ---- */
export class Fault extends Error {}

export const fail = (code: string): never => {
  throw new Fault(code);
};

export type Arg = () => Plain | Plain[];

export const one = (v: Plain | Plain[] | undefined): Plain => (v === undefined ? fail("#ERROR") : Array.isArray(v) ? fail("#VALUE") : v);

export const num = (v: Plain | Plain[] | undefined) => {
  const n = one(v);
  return n === "" ? 0 : typeof n === "string" ? fail("#VALUE") : Number(n);
};

export const nums = (args: Arg[]) => args.flatMap((a) => a()).filter((v): v is number => typeof v === "number");

export const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);

export const mean = (n: number[]) => (n.length ? sum(n) / n.length : fail("#DIV/0"));

/* arguments arrive uncalled, so IF works out only the side it needs */
export const functions: Record<string, (...args: Arg[]) => Plain> = {
  SUM: (...a) => sum(nums(a)),
  AVG: (...a) => mean(nums(a)),
  AVERAGE: (...a) => mean(nums(a)),
  MIN: (...a) => {
    const n = nums(a);
    return n.length ? Math.min(...n) : 0;
  },
  MAX: (...a) => {
    const n = nums(a);
    return n.length ? Math.max(...n) : 0;
  },
  COUNT: (...a) => nums(a).length,
  /* 15 digits first: 1.005 * 100 is 100.49999999999999 */
  ROUND: (n, places) => {
    const v = num(n?.()),
      by = 10 ** (places ? num(places()) : 0);
    return (Math.sign(v) * Math.round(Number((Math.abs(v) * by).toPrecision(15)))) / by;
  },
  IF: (test, yes, no) => one((one(test?.()) ? yes : (no ?? (() => "")))?.()),
};

export function compare(op: string, a: Plain, b: Plain) {
  /* an empty cell counts as 0 next to a number; text ignores case */
  const like = (v: Plain, other: Plain) => (v === "" && typeof other === "number" ? 0 : typeof v === "string" ? v.toLowerCase() : v);
  const x = like(a, b),
    y = like(b, a);
  return op === "=" ? x === y : op === "<>" ? x !== y : op === "<" ? x < y : op === ">" ? x > y : op === "<=" ? x <= y : x >= y;
}

export function calculate(source: string, get: (key: string) => Plain, columns: number, rows: number): Plain {
  const tokens = source.match(/"[^"]*"|\d*\.?\d+|\$?[A-Za-z]+\$?\d+|[A-Za-z]+|<=|>=|<>|\S/g) ?? [];
  let i = 0;
  const is = (...t: string[]) => t.includes(tokens[i]);
  const eat = (t: string) => {
    if (tokens[i++] !== t) fail("#ERROR");
  };
  const cell = (t = "") => {
    const key = t.replace(/\$/g, "").toUpperCase(),
      [x, y] = spot(key);
    return /^[A-Z]\d+$/.test(key) && x < columns && y >= 0 && y < rows ? nameOf(x, y) : fail("#REF");
  };

  function atom(): Arg {
    const t = tokens[i++] ?? fail("#ERROR");
    if (t === "(") {
      const v = comparison();
      eat(")");
      return v;
    }
    if (/^".*"$/.test(t)) return () => t.slice(1, -1);
    if (/^[\d.]+$/.test(t)) return () => Number(t);
    if (is("(")) {
      const f = Object.hasOwn(functions, t.toUpperCase()) ? functions[t.toUpperCase()] : fail("#NAME"),
        args: Arg[] = [];
      do {
        i++;
        if (!is(")")) args.push(comparison());
      } while (is(","));
      eat(")");
      return () => f(...args);
    }
    if (/\d$/.test(t)) {
      const from = cell(t);
      if (!is(":")) return () => get(from);
      i++;
      const all = box(from, cell(tokens[i++])).flat();
      return () => all.map(get);
    }
    return fail(/^[A-Z]+$/i.test(t) ? "#NAME" : "#ERROR");
  }
  function signed(): Arg {
    if (!is("-", "+")) return atom();
    const sign = tokens[i++] === "-" ? -1 : 1,
      v = signed();
    return () => sign * num(v());
  }
  /* one level of precedence: left to right */
  const level = (ops: string[], next: () => Arg, work: (op: string, a: Arg, b: Arg) => Plain) => () => {
    let left = next();
    while (is(...ops)) {
      const op = tokens[i++],
        a = left,
        b = next();
      left = () => work(op, a, b);
    }
    return left;
  };
  const power = level(["^"], signed, (_, a, b) => num(a()) ** num(b()));
  const product = level(["*", "/"], power, (op, a, b) => {
    const x = num(a()),
      y = num(b());
    return op === "*" ? x * y : y ? x / y : fail("#DIV/0");
  });
  const total = level(["+", "-"], product, (op, a, b) => (op === "+" ? num(a()) + num(b()) : num(a()) - num(b())));
  const comparison = level(["=", "<>", "<", ">", "<=", ">="], total, (op, a, b) => compare(op, one(a()), one(b())));

  const result = comparison();
  if (i < tokens.length) fail("#ERROR");
  const v = one(result());
  return typeof v === "number" && !Number.isFinite(v) ? fail("#NUM") : v;
}

/** The value of every filled cell. Each one is worked out once, after the cells it needs. */
export function evaluate(cells: Record<string, string>, columns: number, rows: number): Record<string, Value> {
  const values: Record<string, Value> = {},
    busy = new Set<string>();
  const get = (key: string): Plain => {
    if (!(key in values)) {
      if (busy.has(key)) fail("#LOOP");
      const text = cells[key] ?? "";
      busy.add(key);
      try {
        values[key] = text[0] === "=" ? calculate(text.slice(1), get, columns, rows) : /^[-+]?(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : text;
      } catch (e) {
        values[key] = { error: e instanceof Fault ? e.message : "#ERROR" };
      }
      busy.delete(key);
    }
    const v = values[key];
    return typeof v === "object" ? fail(v.error) : v;
  };
  for (const key of Object.keys(cells))
    try {
      get(key);
    } catch {
      /* kept in values */
    }
  return values;
}

/* filling moves the cell names in a formula along, except the parts fixed with $ and anything in quotes */
export function slide(text: string, by: number, rows: number) {
  if (text[0] !== "=") return text;
  return text.replace(/"[^"]*"|(\$?\b[A-Za-z])(\$?)(\d+)\b/g, (all, col?: string, fixed?: string, row?: string) => {
    const to = Number(row) + by;
    return !col || fixed ? all : to < 1 || to > rows ? "#REF" : col + to;
  });
}

/* ---- the grid ---- */
export const words = { undo: "Undo", bold: "Bold", csv: "CSV", formula: "Formula", sum: "Sum", average: "Average", yes: "yes", no: "no" };
