"use client";

/**
 * Prism writing command bar. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <PrismBar text={text} onTextChange={setText} commands={[{ label: "Uppercase", run: (t) => t.toUpperCase() }]} />
 *
 * Type to filter, arrows and Enter to run: the command rewrites the text below it. A command may
 * return a promise, for example from your model; Escape cancels it, and an error is shown with the
 * text left alone. `onAsk` also takes words that match no command.
 */
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

const css = `
.uv-prism, .uv-prism * { box-sizing: border-box; }
.uv-prism { --_a: var(--uv-accent, #e5c3ff); --_ink: var(--uv-ink, #fcf8ff); --_soft: color-mix(in srgb, var(--_ink) 82%, transparent); --_line: color-mix(in srgb, var(--_ink) 16%, transparent); --_mono: ui-monospace, "SF Mono", Menlo, monospace; width: 100%; max-width: 580px; padding: 14px; border: 1px solid color-mix(in srgb, var(--_ink) 21%, transparent); border-radius: var(--uv-radius, 26px); background: linear-gradient(145deg, #ffffff17, #ffffff05), var(--uv-surface, #181228c7); backdrop-filter: blur(28px); -webkit-backdrop-filter: blur(28px); box-shadow: 0 35px 90px #11082580, inset 0 1px #ffffff50; color: var(--_ink); font: 16px/1.45 system-ui, "Segoe UI", Roboto, sans-serif; }
.uv-prism :focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-prism-ask { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; padding: 8px 14px 12px; border-bottom: 1px solid var(--_line); }
.uv-prism-ask svg { flex: none; width: 24px; height: 24px; fill: var(--_a); animation: uv-prism-glow 2s infinite alternate; }
.uv-prism[aria-busy="true"] .uv-prism-ask svg { animation: uv-prism-turn 1s infinite cubic-bezier(.5, 0, .3, 1); }
@keyframes uv-prism-glow { to { filter: drop-shadow(0 0 8px var(--_a)); rotate: 30deg; } }
@keyframes uv-prism-turn { to { filter: drop-shadow(0 0 10px var(--_a)); rotate: 180deg; } }
.uv-prism input, .uv-prism textarea { display: block; width: 100%; min-width: 0; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; }
.uv-prism input { height: 44px; font-size: 20px; }
.uv-prism input:focus-visible { outline: 0; }
.uv-prism-ask:has(input:focus-visible) { border-color: var(--_a); }
.uv-prism input::placeholder, .uv-prism textarea::placeholder { color: var(--_soft); opacity: 1; }
.uv-prism kbd { padding: 4px; border: 1px solid var(--_line); border-radius: 6px; color: var(--_soft); font: 12px var(--_mono); }
.uv-prism-list { max-height: 260px; overflow-y: auto; scrollbar-width: thin; }
.uv-prism-list > div { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 51px; padding: 8px 14px; border-radius: 12px; overflow-wrap: anywhere; cursor: pointer; }
.uv-prism-list > div[aria-selected="true"] { background: color-mix(in srgb, var(--_a) 16%, transparent); }
.uv-prism-list > div:not([aria-selected="true"]) > span { opacity: .6; }
.uv-prism[aria-busy="true"] .uv-prism-list { opacity: .5; pointer-events: none; }
.uv-prism-none { margin: 0; padding: 14px; color: var(--_soft); }
.uv-prism-text { margin-top: 12px; padding: 6px 14px 12px; border-radius: 16px; background: #0003; }
.uv-prism-text > div { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 34px; color: var(--_soft); font: 12px/1.4 var(--_mono); }
.uv-prism-text p { margin: 0; overflow-wrap: anywhere; }
.uv-prism-text [role="alert"] { color: #ffb9c4; }
.uv-prism-text button { flex: none; margin: 0; padding: 5px 10px; border: 1px solid var(--_line); border-radius: 8px; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-prism-text button:hover { background: var(--_line); }
.uv-prism textarea { min-height: 76px; max-height: 320px; padding: 2px; resize: vertical; field-sizing: content; }
@media (prefers-reduced-motion: reduce) { .uv-prism .uv-prism-ask svg { animation: none; } }
`;

/** the new text, or `{ say }` to answer above the text without changing it */
export type PrismResult = string | { say: string };
export type PrismCommand = { label: string; run: (text: string, signal: AbortSignal) => PrismResult | Promise<PrismResult> };

export function PrismBar({
  text, onTextChange, commands, onAsk, placeholder = "Ask Prism…", textLabel = "Working text",
}: {
  text: string;
  onTextChange: (text: string) => void;
  commands: PrismCommand[];
  /** offered when the words match no command */
  onAsk?: (question: string, text: string, signal: AbortSignal) => PrismResult | Promise<PrismResult>;
  placeholder?: string;
  textLabel?: string;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [undo, setUndo] = useState<{ from: string; to: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const job = useRef<AbortController>(null);
  useEffect(() => () => job.current?.abort(), []);

  const q = query.trim();
  const rows = commands.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()));
  if (!rows.length && onAsk) rows.push({ label: `Ask “${q}”`, run: (t, signal) => onAsk(q, t, signal) });

  const search = (value: string) => { setQuery(value); setAt(0); };
  async function run(c: PrismCommand) {
    if (busy) return;
    const { signal } = (job.current = new AbortController());
    setError("");
    setSaid(`${c.label}…`);
    setBusy(true);
    try {
      const result = await c.run(text, signal);
      if (signal.aborted) return;
      if (typeof result === "string") { setUndo({ from: text, to: result }); onTextChange(result); }
      setSaid(typeof result === "string" ? c.label : result.say);
      search("");
    } catch (e) {
      if (signal.aborted) return;
      setError(e instanceof Error && e.message ? e.message : "That didn't work. Your text is unchanged.");
    }
    setBusy(false);
  }
  function onKeyDown(e: KeyboardEvent) {
    if (e.nativeEvent.isComposing) return; /* Enter and arrows belong to the input method */
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && rows.length) {
      e.preventDefault();
      const to = (at + step + rows.length) % rows.length;
      setAt(to);
      list.current!.children[to].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && rows[at]) {
      e.preventDefault();
      run(rows[at]);
    } else if (e.key === "Escape" && busy) {
      job.current!.abort();
      setBusy(false);
      setSaid("Stopped");
    } else if (e.key === "Escape") search("");
  }

  return (
    <div className="uv-prism" aria-busy={busy}>
      <style href="uv-command-prism" precedence="medium">{css}</style>
      <div className="uv-prism-ask">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1c1.2 6.6 4.4 9.8 11 11-6.6 1.2-9.8 4.4-11 11-1.2-6.6-4.4-9.8-11-11 6.6-1.2 9.8-4.4 11-11Z" /></svg>
        <input
          ref={input} role="combobox" aria-expanded={rows.length > 0} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={rows.length ? `${id}-${at}` : undefined}
          aria-label={placeholder} placeholder={placeholder} autoComplete="off" spellCheck={false} value={query} onChange={(e) => search(e.target.value)} onKeyDown={onKeyDown}
        />
        <kbd aria-hidden="true">esc</kbd>
      </div>
      <div className="uv-prism-list" id={`${id}-list`} role="listbox" aria-label="Commands" ref={list}>
        {rows.map((c, i) => (
          /* the mouse must not take focus from the field */
          <div key={c.label} id={`${id}-${i}`} role="option" aria-selected={i === at} onPointerMove={() => i !== at && setAt(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => run(c)}>
            {c.label}<span aria-hidden="true">↵</span>
          </div>
        ))}
      </div>
      {rows.length ? null : <p className="uv-prism-none" role="status">No command called “{q}”</p>}
      <div className="uv-prism-text">
        <div>
          {error ? <p role="alert">{error}</p> : <p role="status">{said || textLabel}</p>}
          {undo && undo.to === text && !busy ? <button type="button" onClick={() => { onTextChange(undo.from); setUndo(null); setSaid("Undone"); input.current!.focus(); }}>Undo</button> : null}
        </div>
        <textarea dir="auto" aria-label={textLabel} value={text} readOnly={busy} onChange={(e) => { onTextChange(e.target.value); setSaid(""); setError(""); }} />
      </div>
    </div>
  );
}

const commands: PrismCommand[] = [
  { label: "Turn into checklist", run: (s) => s.split(/[.\n]+/).map((x) => x.replace(/^\s*☐/, "").trim()).filter(Boolean).map((x) => `☐ ${x}`).join("\n") },
  { label: "Count words", run: (s) => ({ say: `${s.split(/[\s☐]+/).filter(Boolean).length} words` }) },
  { label: "Uppercase", run: (s) => s.toUpperCase() },
  /* stands in for a call to your model */
  { label: "Shorten", run: (s) => new Promise((done) => setTimeout(() => done(s.split(/(?<=[.\n])/).slice(0, 1).join("").trim()), 900)) },
];

export default function CommandPrismExample() {
  const [text, setText] = useState("Shape the story. Sketch the opening. Record the first take.");
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: 560, padding: "40px 12px", overflow: "hidden", borderRadius: 24, background: "radial-gradient(ellipse at 25% 80%, #6435b6, transparent 55%), radial-gradient(ellipse at 80% 10%, #196187, transparent 60%), #171129" }}>
      <PrismBar
        text={text} onTextChange={setText} commands={commands}
        onAsk={async () => { throw new Error("No model is connected in this example."); }}
      />
    </div>
  );
}
