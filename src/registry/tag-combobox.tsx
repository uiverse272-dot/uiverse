"use client";

/**
 * Multi-select combobox. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <TagCombobox label="Skills" groups={[{ name: "Design", color: "#ef8f6b", options: ["Type"] }]}
 *     value={skills} onChange={setSkills} max={6} onCreate={(name) => save(name)} />
 *
 * Type to filter, Enter adds or removes, Backspace marks the last tag and then removes it.
 */
import { useEffect, useId, useRef, useState } from "react";

const css = `
.uv-combo { --_a: var(--uv-accent, #f2b33d); --_card: #212329; --_lift: #2c2f37; --_ink: #f1efe9; --_soft: #a3a4ab; --_line: #41444e; color: var(--_ink); font-size: 15px; line-height: 1.4; }
.uv-combo, .uv-combo * { box-sizing: border-box; }
.uv-combo > label { font-weight: 600; font-size: 17px; }
.uv-combo > p { margin: 2px 0 0; color: var(--_soft); font-size: 14px; }
.uv-combo-field { display: flex; flex-wrap: wrap; gap: 6px; min-height: 50px; margin-top: 12px; padding: 7px; border: 1.5px solid var(--_line); border-radius: 12px; background: var(--_card); cursor: text; transition: border-color .15s; }
.uv-combo-field:focus-within { border-color: var(--_a); }
.uv-combo-field input { flex: 1; min-width: 70px; height: 33px; margin: 0; padding: 0 6px; border: 0; outline: 0; background: none; color: inherit; font: inherit; }
.uv-combo-field input::placeholder { color: var(--_soft); opacity: 1; }
.uv-combo-tag { display: inline-flex; align-items: center; gap: 7px; height: 33px; padding-inline: 11px 4px; border-radius: 8px; background: var(--_lift); font-size: 14px; animation: uv-combo-pop .18s ease-out; }
@keyframes uv-combo-pop { from { transform: scale(.8); opacity: 0; } }
.uv-combo-tag[data-armed] { box-shadow: 0 0 0 2px var(--_a); }
.uv-combo-tag button { display: grid; place-items: center; width: 24px; height: 24px; margin: 0; padding: 0; border: 0; border-radius: 6px; background: none; color: var(--_soft); font: inherit; font-size: 18px; line-height: 1; cursor: pointer; }
.uv-combo-tag button:hover { background: #ffffff1c; color: var(--_ink); }
.uv-combo i { flex: none; width: 10px; height: 10px; border-radius: 3px; background: var(--c); }
.uv-combo-list { max-height: 332px; margin-top: 8px; padding: 6px; overflow: auto; border: 1px solid var(--_line); border-radius: 12px; background: var(--_card); scrollbar-color: var(--_line) transparent; }
.uv-combo-list > div > span { display: block; padding: 9px 10px 4px; color: var(--_soft); font-size: 13px; }
.uv-combo-opt { display: flex; align-items: center; gap: 11px; padding: 8px 10px; border-radius: 8px; cursor: pointer; scroll-margin: 34px; }
.uv-combo-opt small { margin-inline-start: auto; color: var(--_soft); font-size: 13px; }
.uv-combo-opt[data-at] { background: var(--_lift); }
.uv-combo-opt mark { background: none; color: var(--_a); font-weight: 600; }
.uv-combo-opt[aria-selected="true"] small { color: var(--_a); }
.uv-combo-opt[aria-disabled="true"] { opacity: .45; cursor: not-allowed; }
.uv-combo-foot { display: flex; justify-content: space-between; margin-top: 10px; color: var(--_soft); font-size: 13px; }
.uv-combo-foot button { margin: 0; padding: 0; border: 0; background: none; color: var(--_ink); font: inherit; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.uv-combo button:focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .uv-combo * { animation: none !important; transition: none !important; } }
`;

export type TagGroup = { name: string; color?: string; options: string[] };

function Lit({ text, find }: { text: string; find: string }) {
  const i = find ? text.toLowerCase().indexOf(find.toLowerCase()) : -1;
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark>{text.slice(i, i + find.length)}</mark>{text.slice(i + find.length)}</>;
}

export function TagCombobox({
  label, hint, groups, value, onChange, max = Infinity, onCreate, placeholder = "Add one",
}: {
  label: string;
  hint?: string;
  groups: TagGroup[];
  value: string[];
  onChange: (value: string[]) => void;
  max?: number;
  /** offers "Create …" when nothing matches exactly; add the new name to your groups here */
  onCreate?: (name: string) => void;
  placeholder?: string;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const [armed, setArmed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  const q = query.trim();
  const full = value.length >= max;
  const found = groups
    .map((g) => ({ ...g, options: g.options.filter((o) => o.toLowerCase().includes(q.toLowerCase())) }))
    .filter((g) => g.options.length);
  const known = groups.some((g) => g.options.some((o) => o.toLowerCase() === q.toLowerCase()));
  const canCreate = Boolean(onCreate && q && !known);
  const rows = [...found.flatMap((g) => g.options), ...(canCreate ? [q] : [])];
  const active = Math.min(at, rows.length - 1);
  const color = (name: string) => groups.find((g) => g.options.includes(name))?.color ?? "var(--_a)";

  /* keep the active row in view; only a keyboard move can take it out */
  useEffect(() => { list.current?.querySelector("[data-at]")?.scrollIntoView({ block: "nearest" }); }, [active, q]);

  function toggle(name: string) {
    const on = value.includes(name);
    if (!on && full) return;
    if (canCreate && name === q) onCreate?.(name);
    onChange(on ? value.filter((v) => v !== name) : [...value, name]);
    setArmed(false);
    if (query) { setQuery(""); setAt(0); }
  }
  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (rows.length) setAt((active + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (rows[active]) toggle(rows[active]);
    } else if (e.key === "Escape") setQuery("");
    else if (e.key === "Backspace" && !query && value.length) {
      if (armed) toggle(value[value.length - 1]);
      else setArmed(true);
    }
  }
  const option = (name: string, i: number, create = false) => {
    const on = value.includes(name);
    return (
      <div
        key={create ? "create" : name} id={`${id}-${i}`} className="uv-combo-opt" role="option"
        aria-selected={on} aria-disabled={full && !on} data-at={i === active || undefined}
        style={{ "--c": color(name) } as React.CSSProperties}
        onPointerMove={() => i !== active && setAt(i)} onClick={() => toggle(name)}
      >
        <i />
        <span>{create ? `Create “${name}”` : <Lit text={name} find={q} />}</span>
        <small>{create ? "New" : on ? "Added" : null}</small>
      </div>
    );
  };

  return (
    <div className="uv-combo">
      <style href="uv-tag-combobox" precedence="medium">{css}</style>
      <label htmlFor={id}>{label}</label>
      {hint ? <p>{hint}</p> : null}
      <div className="uv-combo-field" onClick={() => input.current?.focus()}>
        {value.map((v, i) => (
          <span key={v} className="uv-combo-tag" data-armed={(armed && i === value.length - 1) || undefined} style={{ "--c": color(v) } as React.CSSProperties}>
            <i />{v}<button type="button" aria-label={`Remove ${v}`} onClick={() => toggle(v)}>×</button>
          </span>
        ))}
        <input
          ref={input} id={id} role="combobox" aria-expanded="true" aria-controls={`${id}-list`} aria-autocomplete="list"
          aria-activedescendant={rows.length ? `${id}-${active}` : undefined} autoComplete="off" spellCheck={false}
          placeholder={value.length ? "" : placeholder} value={query} onKeyDown={onKeyDown}
          onChange={(e) => { setQuery(e.target.value); setAt(0); setArmed(false); }}
        />
      </div>
      {/* pressing an option must not take the focus from the input */}
      <div className="uv-combo-list" id={`${id}-list`} role="listbox" aria-label={label} aria-multiselectable="true" ref={list} onMouseDown={(e) => e.preventDefault()}>
        {found.map((g) => (
          <div key={g.name} role="group" aria-label={g.name}>
            <span aria-hidden="true">{g.name}</span>
            {g.options.map((o) => option(o, rows.indexOf(o)))}
          </div>
        ))}
        {canCreate ? option(q, rows.length - 1, true) : null}
      </div>
      <div className="uv-combo-foot">
        <span role="status">{value.length}{max < Infinity ? ` of ${max}` : ""} added</span>
        <button type="button" onClick={() => { onChange([]); input.current?.focus(); }}>Clear</button>
      </div>
    </div>
  );
}

export default function TagComboboxExample() {
  const [value, setValue] = useState(["Prototyping", "TypeScript", "Accessibility"]);
  const [mine, setMine] = useState<string[]>([]);
  const groups: TagGroup[] = [
    { name: "Design", color: "#ef8f6b", options: ["Interaction design", "Illustration", "Prototyping", "Type design", "User research"] },
    { name: "Engineering", color: "#7fb4f0", options: ["Accessibility", "Animation", "API design", "Databases", "React", "TypeScript"] },
    { name: "Content", color: "#93c98b", options: ["Copywriting", "Localization", "Technical writing"] },
    ...(mine.length ? [{ name: "Yours", color: "#f2b33d", options: mine }] : []),
  ];
  return (
    <div style={{ maxWidth: 568, padding: 24, borderRadius: 16, background: "#17181c", font: '15px/1.4 "Helvetica Neue", system-ui, sans-serif' }}>
      <TagCombobox label="Skills needed" hint="Pick up to six. We match people on these first." placeholder="Add a skill" groups={groups} value={value} onChange={setValue} max={6} onCreate={(name) => setMine([...mine, name])} />
    </div>
  );
}
