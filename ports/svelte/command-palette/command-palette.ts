/** Every letter of the query, in order. Runs of letters and the starts of words score higher. */
export function fuzzy(text: string, query: string): { score: number; hits: number[] } | null {
  const t = text.toLowerCase(),
    hits: number[] = [];
  let from = 0,
    score = 0;
  for (const c of query.toLowerCase().replace(/\s/g, "")) {
    const i = t.indexOf(c, from);
    if (i < 0) return null;
    score += (i === from && hits.length ? 6 : 1) + (i === 0 || t[i - 1] === " " ? 4 : 0);
    hits.push(i);
    from = i + 1;
  }
  return { score: score - (hits[0] ?? 0) * 0.2, hits };
}
