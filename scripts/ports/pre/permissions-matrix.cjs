module.exports = (cut, VUE, edit) => {
  edit((t) => t.replace(/  \/\* one checkbox: a single cell[\s\S]*?\n  \};\n/, ''));
  edit((t) => t.replace(/\bbox\(((?:[^(){}]|\([^()]*\)|\{[^{}]*\})*)\)/g, (m, a) => {
    const parts = []; let d = 0, q = '', s = ''; for (const c of a) { if (q) { s += c; if (c === q) q = ''; continue; } if ('`"'.includes(c)) { q = c; s += c; continue; } if ('([{'.includes(c)) d++; if (')]}'.includes(c)) d--; if (c === ',' && !d) { parts.push(s.trim()); s = ''; } else s += c; } parts.push(s.trim());
    if (parts.length !== 4) return m; const [k, label, keys, cause] = parts;
    return `<Box k={${k}} label={${label}} keys={${keys}} on={on} locked={role.locked} first={entry === ${k}} onReach={setAt} onFlip={(el) => change(${keys}, ${cause}, el)} />`;
  }));
  edit((t) => t.replace(/\n(\/\*\*[^/]*\*\/\n)?export function PermissionsMatrix/, (m) => `
/* one checkbox: a single cell, or the summary of many */
function Box({ k, label, keys, on, locked, first, onReach, onFlip }: { k: string; label: string; keys: string[]; on: Set<string>; locked?: boolean; first: boolean; onReach: (k: string) => void; onFlip: (el: HTMLElement) => void }) {
  const n = keys.filter((c) => on.has(c)).length;
  return <input type="checkbox" className="uv-pmat-box" data-hold data-k={k} aria-label={label} aria-disabled={locked || undefined} tabIndex={first ? 0 : -1} checked={n === keys.length} ref={(el) => { if (el) el.indeterminate = n > 0 && n < keys.length; }} onFocus={() => onReach(k)} onChange={(e) => onFlip(e.currentTarget)} />;
}
${m}`));
};
