module.exports = (cut) => {
  cut('import { useId, useState, useSyncExternalStore,', 'import { useEffect, useId, useState,');
  cut('export function colour(line: string): ReactNode {\n  const out: ReactNode[] = [];', '/** A line as [kind, text] pairs. The kinds are s, c, k, f and n; plain text has none. */\nexport function colour(line: string) {\n  const out: [kind: string, text: string][] = [];');
  cut('out.push(line.slice(from, m.index), <span key={m.index} className={`uv-code-${kind}`}>{m[0]}</span>);', 'out.push(["", line.slice(from, m.index)], [kind, m[0]]);');
  cut('return [...out, line.slice(from)];', 'return [...out, ["", line.slice(from)]];');
  cut('highlight = colour,', 'highlight,');
  cut('const stored = useSyncExternalStore(follow, saved, () => null);', 'const [stored, setStored] = useState<string | null>(null);\n  useEffect(() => { const read = () => setStored(saved()); read(); return follow(read); }, []);');
  cut('{highlight(line)}', '{highlight ? highlight(line) : colour(line).map(([kind, text], k) => (kind ? <span key={k} className={`uv-code-${kind}`}>{text}</span> : text))}');
};
