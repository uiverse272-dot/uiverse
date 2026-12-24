/* in order: strings, comments, keywords, calls, numbers and flags */
export const pattern =
  /(`[^`]*`?|"[^"]*"|'[^']*')|((?<![:/])\/\/.*|(?<=^|\s)#.*)|\b(const|let|return|await|async|import|from|export|function|def|if|else|for|new|type|func|true|false|null|None)\b|\b([A-Za-z_]\w*(?=\())|(\b\d[\d.]*\b|(?<=\s)-{1,2}[A-Za-z][\w-]*)/g;

/** A line as [kind, text] pairs. The kinds are s, c, k, f and n; plain text has none. */
export function colour(line: string) {
  const out: [kind: string, text: string][] = [];
  let from = 0;
  for (const m of line.matchAll(pattern)) {
    const kind = "sckfn"[m.slice(1).findIndex((group) => group !== undefined)];
    out.push(["", line.slice(from, m.index)], [kind, m[0]]);
    from = m.index + m[0].length;
  }
  return [...out, ["", line.slice(from)]];
}

/* the picked language lives in localStorage; the event tells the other code blocks on this page */
export const KEY = "uv-code-lang";

export function follow(tell: () => void) {
  addEventListener("storage", tell);
  addEventListener(KEY, tell);
  return () => {
    removeEventListener("storage", tell);
    removeEventListener(KEY, tell);
  };
}

export const saved = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export type Sample = { name: string; code: string; lit?: number[] };
