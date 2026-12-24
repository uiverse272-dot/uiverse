export type FaqItem = { question: string; answer: string; topic: string };

/** the text with every match of `q` wrapped in <mark> */
/** The text in pieces: the ones to mark come with true. */
export function pieces(text: string, q: string): [boolean, string][] {
  if (!q) return [[false, text]];
  const out: [boolean, string][] = [],
    low = text.toLowerCase();
  let from = 0;
  for (let i = low.indexOf(q); i >= 0; i = low.indexOf(q, from)) {
    out.push([false, text.slice(from, i)], [true, text.slice(i, i + q.length)]);
    from = i + q.length;
  }
  return [...out, [false, text.slice(from)]];
}
