export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

export type Row = { key: string; value: Json; path: string; depth: number; kids: number; open: boolean };

export const isBox = (v: Json): v is Json[] | { [key: string]: Json } => v !== null && typeof v === "object";

export const kindOf = (v: Json) => (v === null ? "null" : Array.isArray(v) ? "list" : typeof v);

export const pathTo = (path: string, key: string, inList: boolean) =>
  inList ? `${path}[${key}]` : /^[A-Za-z_$][\w$]*$/.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`;

export const matches = (q: string, key: string, v: Json) =>
  q !== "" && ((!/^\d+$/.test(key) && key.toLowerCase().includes(q)) || (!isBox(v) && String(v).toLowerCase().includes(q)));

export const holds = (q: string, v: Json): boolean => isBox(v) && Object.entries(v).some(([k, x]) => matches(q, k, x) || holds(q, x));

export function rowsOf(root: Json, folded: Set<string>, q: string): Row[] {
  const rows: Row[] = [];
  const walk = (key: string, value: Json, path: string, depth: number) => {
    const kids = isBox(value) ? Object.entries(value) : [];
    /* a search opens whatever hides a match */
    const open = kids.length > 0 && (!folded.has(path) || (q !== "" && holds(q, value)));
    rows.push({ key, value, path, depth, kids: kids.length, open });
    if (open) for (const [k, v] of kids) walk(k, v, pathTo(path, k, Array.isArray(value)), depth + 1);
  };
  walk("root", root, "$", 0);
  return rows;
}

export function branches(v: Json, path = "$"): string[] {
  if (!isBox(v)) return [];
  return Object.entries(v).flatMap(([k, x]) => {
    const p = pathTo(path, k, Array.isArray(v));
    return isBox(x) ? [p, ...branches(x, p)] : [];
  });
}

/* browsers don't agree on saying where JSON broke, and some don't say: walk it to the first bad character */
export function whereBroken(s: string) {
  let i = 0;
  const token = (re: RegExp) => {
    re.lastIndex = i;
    const m = re.exec(s);
    if (m) i += m[0].length;
    return m !== null;
  };
  const is = (c: string) => {
    token(/\s*/y);
    if (s[i] !== c) return false;
    i++;
    return true;
  };
  const text = () => {
    token(/\s*/y);
    return token(/"(?:[^"\\\n]|\\.)*"/y);
  };
  const value = (): boolean => {
    for (const [open, close] of ["{}", "[]"]) {
      if (!is(open)) continue;
      if (is(close)) return true;
      do if ((open === "{" && !(text() && is(":"))) || !value()) return false;
      while (is(","));
      return is(close);
    }
    return text() || token(/(?:-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)(?!\w)/y);
  };
  value();
  token(/\s*/y);
  const before = s.slice(0, i).split("\n");
  return `line ${before.length}, column ${before[before.length - 1].length + 1}`;
}
