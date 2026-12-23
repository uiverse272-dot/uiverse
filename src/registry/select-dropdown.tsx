"use client";

/**
 * Select and menu family. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Select label="Site lead" name="lead" required options={[{ value: "4", label: "Emeka Obi", note: "Foreman" }]} />
 *
 * `Select` holds one value, `MultiSelect` a list; both take `value` + `onChange` or `defaultValue`,
 * and `name` submits them with the form around them. `load` fetches options page by page, `onCreate`
 * offers to add what was typed. `ActionMenu` is a button with nested menus. All of them open in the
 * browser's top layer, so nothing clips them, and flip at the window's edges.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";

const css = `
.uv-sel, .uv-sel * { box-sizing: border-box; }
.uv-sel { --_a: var(--uv-accent, #1f45c4); --_bg: var(--uv-surface, #fff); --_ink: var(--uv-ink, #151514); --_r: var(--uv-radius, 6px); --_soft: color-mix(in srgb, var(--_ink) 70%, var(--_bg)); --_line: color-mix(in srgb, var(--_ink) 24%, var(--_bg)); --_act: color-mix(in srgb, var(--_ink) 8%, var(--_bg)); --_red: #b42318; --_mono: 12px ui-monospace, Menlo, Consolas, monospace; min-width: 0; color: var(--_ink); font-size: 14px; line-height: 1.4; anchor-scope: --uv-sel; }
.uv-sel button { margin: 0; padding: 0; border: 0; border-radius: 4px; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
.uv-sel svg { flex: none; width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
.uv-sel :focus-visible { outline: 2px solid var(--_a); outline-offset: 1px; }
.uv-sel small { color: var(--_soft); font-size: 12px; font-weight: 400; }
.uv-sel b { flex: none; color: var(--_soft); font: var(--_mono); }
.uv-sel-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.uv-sel-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 6px; font-size: 13px; font-weight: 600; }
.uv-sel-top small { font: var(--_mono); font-size: 11px; letter-spacing: .04em; text-transform: uppercase; }
.uv-sel-hint { min-height: 17px; margin: 6px 0 0; color: var(--_soft); font-size: 12px; }
.uv-sel[data-bad] .uv-sel-hint { color: var(--_red); }
.uv-sel-box { position: relative; height: 44px; anchor-name: --uv-sel; }
.uv-sel .uv-sel-open { width: 100%; height: 100%; padding-inline: 12px 36px; overflow: hidden; border: 1px solid var(--_line); border-radius: var(--_r); background: var(--_bg); text-overflow: ellipsis; white-space: nowrap; transition: border-color .15s; }
.uv-sel-open small { margin-inline-start: 3px; font-size: 13px; unicode-bidi: isolate; }
.uv-sel-open i { color: var(--_soft); font-style: normal; }
.uv-sel .uv-sel-open:hover { border-color: var(--_soft); }
.uv-sel[data-bad] .uv-sel-open { border-color: var(--_red); }
.uv-sel .uv-sel-open[aria-expanded="true"] { border-color: var(--_ink); box-shadow: 0 0 0 1px var(--_ink); }
.uv-sel-open:disabled { opacity: .55; pointer-events: none; }
.uv-sel-box > svg { position: absolute; inset-inline-end: 12px; top: 14px; color: var(--_soft); pointer-events: none; transition: transform .15s; }
.uv-sel-open[aria-expanded="true"] ~ svg { transform: rotate(180deg); }
.uv-sel-chips { position: absolute; inset-block: 8px; inset-inline: 7px 36px; display: flex; gap: 4px; align-items: center; pointer-events: none; }
.uv-sel-chips > div { display: flex; flex-wrap: wrap; gap: 8px 4px; min-width: 0; height: 28px; overflow: hidden; }
.uv-sel-chips > b { min-width: 24px; }
.uv-sel-chip { display: flex; align-items: center; max-width: 100%; height: 28px; padding-inline: 8px 2px; border-radius: 4px; background: var(--_act); font-size: 13px; }
.uv-sel-chip span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uv-sel .uv-sel-chip button { display: grid; place-items: center; flex: none; width: 24px; height: 24px; color: var(--_soft); pointer-events: auto; }
.uv-sel .uv-sel-chip button:hover { background: var(--_line); color: var(--_ink); }
.uv-sel-chip svg { width: 12px; }
.uv-sel-pop { position: fixed; inset: auto; width: 280px; width: max(240px, anchor-size(width)); max-width: calc(100vw - 16px); max-height: min(380px, 100dvh / 2 - 40px); margin: 4px 0; padding: 0; overflow: hidden; border: 1px solid var(--_line); border-radius: calc(var(--_r) + 2px); background: var(--_bg); color: inherit; box-shadow: 0 8px 24px #1414121f, 0 1px 2px #1414120f; position-anchor: --uv-sel; position-area: block-end span-inline-end; position-try-fallbacks: flip-inline, flip-block, flip-block flip-inline; animation: uv-sel-in .14s ease-out; }
.uv-sel-pop:popover-open { display: flex; flex-direction: column; }
@keyframes uv-sel-in { from { opacity: 0; } }
.uv-sel-find { flex: none; display: flex; align-items: center; gap: 8px; padding: 0 12px; border-bottom: 1px solid var(--_line); color: var(--_soft); }
.uv-sel-find:focus-within { box-shadow: inset 0 -2px var(--_a); }
.uv-sel-find input { flex: 1; min-width: 0; height: 43px; margin: 0; padding: 0; border: 0; background: none; color: var(--_ink); font: inherit; }
.uv-sel-find input::placeholder { color: var(--_soft); opacity: 1; }
.uv-sel :is(.uv-sel-find input, .uv-sel-list) { outline: 0; }
.uv-sel-list { min-height: 0; padding: 4px; overflow-y: auto; overscroll-behavior: contain; }
.uv-sel-list > [role="group"] > b { display: block; padding: 10px 8px 4px; font-size: 11px; letter-spacing: .05em; text-transform: uppercase; }
.uv-sel-opt { display: flex; align-items: center; gap: 8px; min-height: 40px; padding: 5px 8px; border-radius: 4px; cursor: pointer; user-select: none; scroll-margin: 34px 4px; }
.uv-sel-opt > svg { padding: 1px; color: var(--_a); stroke-width: 3; }
.uv-sel-opt[aria-selected="false"]:not([data-some], [data-make]) > svg { color: transparent; }
.uv-sel-list[aria-multiselectable] .uv-sel-opt:not([data-make]) > svg { border: 1.5px solid var(--_soft); border-radius: 3px; }
.uv-sel-list[aria-multiselectable] .uv-sel-opt:is([aria-selected="true"], [data-some]) > svg { border-color: var(--_a); background: var(--_a); color: var(--uv-on, #fff); }
.uv-sel-opt > span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.uv-sel-opt[aria-selected="true"] > span { font-weight: 600; }
.uv-sel-opt small { display: block; }
.uv-sel mark, .uv-sel-opt[data-make] > span { background: none; color: var(--_a); }
.uv-sel-opt[data-at] { background: var(--_act); }
.uv-sel [aria-disabled="true"] { opacity: .55; cursor: default; }
.uv-sel-note { margin: 0; padding: 16px 12px; color: var(--_soft); font-size: 13px; text-align: center; }
.uv-sel .uv-sel-note button { display: block; margin: 4px auto 0; padding: 5px 10px; color: var(--_a); font-weight: 600; }
.uv-sel-wait { height: 14px; margin: 13px 40px 13px 8px; border-radius: 3px; background: var(--_act); animation: uv-sel-wait .8s infinite alternate; }
@keyframes uv-sel-wait { to { opacity: .4; } }
.uv-sel-foot { flex: none; display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 6px; border-top: 1px solid var(--_line); }
.uv-sel-foot b { flex: 1; padding-inline-start: 6px; }
.uv-sel .uv-sel-foot button { height: 30px; padding: 0 10px; font-size: 13px; font-weight: 500; }
.uv-sel .uv-sel-foot button:hover { background: var(--_act); }
.uv-sel .uv-sel-foot button + button { background: var(--_ink); color: var(--_bg); }
.uv-sel .uv-sel-btn { height: 44px; padding: 0 14px; border: 1px solid var(--_line); border-radius: var(--_r); background: var(--_bg); font-weight: 500; white-space: nowrap; anchor-name: --uv-sel; }
.uv-sel .uv-sel-btn:is(:hover, [aria-expanded="true"]) { border-color: var(--_ink); }
.uv-sel-menu { width: max-content; min-width: 210px; max-height: calc(100dvh - 16px); padding: 4px; overflow-y: auto; }
.uv-sel-menu > div { anchor-scope: --uv-sel; }
.uv-sel-menu .uv-sel-menu { margin: -5px 0; position-area: inline-end span-block-end; position-try-fallbacks: flip-inline, flip-block, flip-inline flip-block, --uv-sel-under; }
@position-try --uv-sel-under { position-area: block-end; margin: 2px 8px; }
.uv-sel-menu hr { flex: none; width: 100%; height: 1px; margin: 4px 0; border: 0; background: var(--_line); }
.uv-sel .uv-sel-menu button { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 36px; padding: 0 8px; anchor-name: --uv-sel; }
.uv-sel-menu i { flex: none; width: 16px; height: 16px; color: var(--_soft); }
.uv-sel-menu [aria-checked="true"] > i { color: var(--_a); }
.uv-sel-menu button > span { flex: 1; }
.uv-sel .uv-sel-menu button:is(:focus, [aria-expanded="true"]) { background: var(--_act); outline-offset: -2px; }
.uv-sel .uv-sel-menu button[data-danger] { color: var(--_red); }
.uv-sel-menu button > svg:last-child:dir(rtl) { transform: scaleX(-1); }
@media (pointer: coarse) { .uv-sel-find input { font-size: 16px; } .uv-sel .uv-sel-menu button { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { .uv-sel * { animation: none !important; transition: none !important; } }
`;

export type SelectOption = { value: string; label: string; /** a second line, also searched */ note?: string; /** short text at the far end */ aside?: string; group?: string; disabled?: boolean };

/** The words the family shows by itself; translate them with `text`. */
const words = { required: "Required", optional: "Optional", search: "Search", all: "Select all", clear: "Clear", done: "Done", selected: "selected", remove: "Remove", none: "Nothing matches", loading: "Loading", retry: "Try again", create: "Create" };

type Shared = {
  label: string;
  /** with `load`, only needed to name values that are picked before anything is loaded */
  options?: SelectOption[];
  /** fetches one page of matches; a newer search aborts the older one */
  load?: (query: string, page: number, signal: AbortSignal) => Promise<{ items: SelectOption[]; more?: boolean }>;
  /** saves a new option and returns it; a rejection is shown in the list */
  onCreate?: (label: string) => SelectOption | Promise<SelectOption>;
  /** a search field in the list; always there with `load` and `onCreate` */
  search?: boolean;
  /** submits the picked values with the form */
  name?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  hint?: string;
  /** an error of your own, shown in place of the hint */
  error?: string;
  text?: Partial<typeof words>;
};

/* accents and case never stop a match; NFC keeps the letters at the same index as in the label */
const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC").toLowerCase();
const messageOf = (e: unknown) => (e instanceof Error ? e.message : String(e));
const show = (el: HTMLElement | null) => { if (el && !el.matches(":popover-open")) el.showPopover(); };
const isLetter = (e: KeyboardEvent) => e.key.length === 1 && e.key !== " " && !e.metaKey && !e.ctrlKey && !e.altKey;

const TICK = "m5 12.5 4.500 4.500L19 7.500";
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

/** Closes when someone presses outside, or when the focus goes elsewhere. */
function useAway(root: RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (!root.current?.contains(e.target as Node)) close(); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("focusin", away); };
  });
}

type Row = { option?: SelectOption; all?: SelectOption[]; make?: string };
type Ask = { query: string; page: number };

function Popup({ id, label, multi, options, load, onCreate, searching, clearable, picked, onPick, onRemember, close, typed, t }: Pick<Shared, "label" | "load" | "onCreate"> & {
  id: string; multi: boolean; options: SelectOption[]; searching: boolean; clearable: boolean; picked: string[]; onPick: (values: string[]) => void;
  onRemember: (option: SelectOption) => void; close: () => void; /** the letter that opened it */ typed: string; t: typeof words;
}) {
  const owner = useRef<HTMLElement>(null); /* has the focus while the list is open */
  const loader = useRef(load);
  const typing = useRef({ text: "", time: 0 });
  const [ask, setAsk] = useState<Ask>({ query: searching ? typed : "", page: 0 });
  const [got, setGot] = useState<{ ask?: Ask; items: SelectOption[]; more?: boolean; error?: string }>({ items: [] });
  const [at, setAt] = useState<number | null>(null);
  const [making, setMaking] = useState<{ busy?: boolean; error?: string }>({});

  const q = ask.query.trim().replace(/\s+/g, " "), busy = Boolean(load) && got.ask !== ask;
  const problem = got.ask === ask ? got.error : undefined;
  const matches = load ? (busy && !ask.page ? [] : got.items) : options.filter((o) => fold(`${o.label}\n${o.note ?? ""}`).includes(fold(q)));
  const groups = [...new Set(matches.map((o) => o.group))].map((name) => ({ name, items: matches.filter((o) => o.group === name) }));
  const free = matches.filter((o) => !o.disabled), on = free.filter((o) => picked.includes(o.value)).length;
  const canMake = onCreate && q && !busy && !options.concat(matches).some((o) => fold(o.label) === fold(q));
  const rows: Row[] = [
    ...(multi && !load && free.length > 1 ? [{ all: free }] : []),
    ...groups.flatMap((g) => g.items.map((option) => ({ option }))),
    ...(canMake ? [{ make: q }] : []),
  ];
  const usable = (r?: Row) => Boolean(r && !r.option?.disabled);
  const starts = (r: Row, letters: string) => Boolean(letters && r.option && usable(r) && fold(r.option.label).startsWith(fold(letters)));
  /* until someone moves: the letter typed on the button, else what is picked, else the first */
  const guesses = [(r: Row) => !searching && starts(r, typed), (r: Row) => !q && r.option && picked.includes(r.option.value), (r: Row) => usable(r) && !r.all];
  const active = at ?? guesses.map((g) => rows.findIndex(g)).find((i) => i >= 0) ?? -1;

  useEffect(() => { loader.current = load; });
  useEffect(() => {
    if (!loader.current) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const { items, more } = await loader.current!(ask.query.trim(), ask.page, stop.signal);
        if (!stop.signal.aborted) setGot((g) => ({ ask, more, items: ask.page ? [...g.items, ...items] : items }));
      } catch (e) {
        if (!stop.signal.aborted) setGot((g) => ({ ask, items: ask.page ? g.items : [], error: messageOf(e) }));
      }
    }, ask.query && !ask.page ? 250 : 0);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [ask]);
  useEffect(() => {
    owner.current?.focus({ preventScroll: true });
    owner.current?.closest(".uv-sel-pop")?.querySelector("[data-at]")?.scrollIntoView({ block: "nearest" });
  }, []);

  const search = (query: string) => { setAsk({ query, page: 0 }); setAt(null); setMaking({}); };
  function move(i: number) {
    setAt(i);
    document.getElementById(`${id}-${i}`)?.scrollIntoView({ block: "nearest" });
  }
  function step(i: number, by: number) {
    do i += by; while (rows[i] && !usable(rows[i]));
    if (rows[i]) move(i);
  }
  async function choose(i: number) {
    const row = rows[i];
    if (!usable(row) || making.busy) return;
    setAt(i);
    if (row.all) {
      const values = row.all.map((o) => o.value), rest = picked.filter((v) => !values.includes(v));
      return onPick(on === values.length ? rest : [...rest, ...values]);
    }
    let option = row.option!;
    if (row.make) {
      setMaking({ busy: true });
      try { option = await onCreate!(row.make); } catch (e) { return setMaking({ error: messageOf(e) }); }
      if (!owner.current) return; /* closed while it was saving */
      search("");
    }
    const { value } = option;
    onRemember(option);
    onPick(!multi ? [value] : picked.includes(value) ? picked.filter((v) => v !== value) : [...picked, value]);
    if (!multi) close();
  }
  function onKeyDown(e: KeyboardEvent) {
    const { key } = e, by = { ArrowDown: 1, ArrowUp: -1 }[key];
    if (key === "Escape") { e.preventDefault(); e.stopPropagation(); return close(); }
    if (e.nativeEvent.isComposing || (e.target as Element).closest("button")) return;
    if (by) { e.preventDefault(); step(active < 0 && by < 0 ? rows.length : active, by); }
    else if (key === "Enter" || (key === " " && !searching)) { e.preventDefault(); choose(active); }
    else if (key === "Backspace" && multi && !ask.query) onPick(picked.slice(0, -1));
    else if (searching) return;
    else if (key === "Home" || key === "End") { e.preventDefault(); if (key === "Home") step(-1, 1); else step(rows.length, -1); }
    else if (isLetter(e)) {
      const old = typing.current, text = (e.timeStamp - old.time < 600 ? old.text : "") + key, same = [...text].every((c) => c === key);
      typing.current = { text, time: e.timeStamp };
      /* the same letter again goes on to the next match */
      const from = same ? active + 1 : active, hit = rows.map((_, i) => (from + i) % rows.length).find((i) => starts(rows[i], same ? key : text));
      if (hit !== undefined) move(hit);
    }
  }

  const line = (i: number, icon: string, body: ReactNode, end: ReactNode, rest: Record<string, unknown>) => (
    <div key={i} id={`${id}-${i}`} className="uv-sel-opt" role="option" aria-selected="false" data-at={i === active || undefined} {...rest} onPointerMove={() => i !== active && usable(rows[i]) && setAt(i)} onClick={() => choose(i)}>
      <Icon d={icon} /><span>{body}</span>{end ? <b>{end}</b> : null}
    </div>
  );
  const option = (o: SelectOption) => {
    const from = q ? fold(o.label).indexOf(fold(q)) : -1, to = from + q.length;
    const name = from < 0 ? o.label : <>{o.label.slice(0, from)}<mark>{o.label.slice(from, to)}</mark>{o.label.slice(to)}</>;
    return line(rows.findIndex((r) => r.option === o), TICK, <>{name}{o.note ? <small>{o.note}</small> : null}</>, o.aside, { "aria-selected": picked.includes(o.value), "aria-disabled": o.disabled });
  };
  const current = active < 0 ? undefined : `${id}-${active}`;
  return (
    <div className="uv-sel-pop" popover="manual" ref={show} onKeyDown={onKeyDown}>
      {searching ? (
        <div className="uv-sel-find">
          <Icon d="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5" />
          <input
            ref={(el) => { owner.current = el; }} role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls={`${id}-list`} aria-activedescendant={current}
            aria-label={`${t.search}: ${label}`} placeholder={t.search} autoComplete="off" spellCheck={false} value={ask.query} onChange={(e) => search(e.target.value)}
          />
        </div>
      ) : null}
      {/* pressing an option must not take the focus from the search field */}
      <div
        ref={(el) => { if (!searching) owner.current = el; }} className="uv-sel-list" id={`${id}-list`} role="listbox" aria-label={label} aria-busy={busy} aria-multiselectable={multi || undefined}
        tabIndex={searching ? -1 : 0} aria-activedescendant={searching ? undefined : current} onMouseDown={(e) => e.preventDefault()}
        onScroll={({ currentTarget: el }) => { if (got.more && !busy && !problem && el.scrollTop + el.clientHeight > el.scrollHeight - 40) setAsk({ ...ask, page: ask.page + 1 }); }}
      >
        {rows[0]?.all ? line(0, on && on < free.length ? "M6 12h12" : TICK, t.all, `${on}/${free.length}`, { "data-some": on || undefined, "aria-selected": on === free.length }) : null}
        {groups.map((g) => (g.name ? <div key={g.name} role="group" aria-label={g.name}><b aria-hidden="true">{g.name}</b>{g.items.map(option)}</div> : g.items.map(option)))}
        {canMake ? line(rows.length - 1, "M12 5v14M5 12h14", <>{t.create} “{q}”{making.error ? <small role="alert">{making.error}</small> : null}</>, making.busy ? "…" : null, { "data-make": "" }) : null}
        {busy ? [0, 1, 2, 3].map((i) => <div key={`wait${i}`} className="uv-sel-wait" />) : null}
      </div>
      {problem ? <p className="uv-sel-note" role="alert">{problem}<button type="button" onClick={() => { setAsk({ ...ask }); owner.current?.focus(); }}>{t.retry}</button></p> : null}
      <span className={busy || rows.length || problem ? "uv-sel-sr" : "uv-sel-note"} role="status">{busy ? t.loading : rows.length || problem ? "" : `${t.none}${q ? ` “${q}”` : ""}`}</span>
      {multi || clearable ? (
        <div className="uv-sel-foot">
          {multi ? <b role="status">{picked.length} {t.selected}</b> : null}
          <button type="button" onClick={() => { onPick([]); if (multi) owner.current?.focus(); else close(); }}>{t.clear}</button>
          {multi ? <button type="button" onClick={close}>{t.done}</button> : null}
        </div>
      ) : null}
    </div>
  );
}

function Picker({ label, options = [], load, onCreate, search, name, required, disabled, placeholder = "Choose", hint, error, text, multi, value, initial, onChange }: Shared & {
  multi: boolean; value?: string[]; initial: string[]; onChange: (values: string[]) => void;
}) {
  const id = useId();
  const t = { ...words, ...text };
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const chips = useRef<HTMLDivElement>(null);
  const [first] = useState(initial);
  const [own, setOwn] = useState(initial);
  const [open, setOpen] = useState<{ typed: string } | null>(null);
  const [seen, setSeen] = useState<SelectOption[]>([]); /* created or loaded, so their names stay known */
  const [missing, setMissing] = useState("");
  const [fit, setFit] = useState(Infinity);
  const picked = value ?? own;
  const known = [...options, ...seen.filter((s) => !options.some((o) => o.value === s.value))];
  const chosen = picked.map((v) => known.find((o) => o.value === v) ?? { value: v, label: v, note: "" });
  const names = chosen.map((o) => o.label).join(", ");
  const problem = error ?? (picked.length ? "" : missing);

  useAway(root, Boolean(open), () => setOpen(null));
  useEffect(() => {
    const form = button.current?.form;
    const reset = () => { setOwn(first); setMissing(""); };
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [first]);
  /* chips that do not fit wrap out of sight; count them */
  useLayoutEffect(() => {
    if (!chips.current) return;
    const all = [...chips.current.children] as HTMLElement[];
    const watch = new ResizeObserver(() => setFit(all.filter((c) => c.offsetTop === all[0].offsetTop).length));
    watch.observe(chips.current.parentElement!);
    return () => watch.disconnect();
  }, [names]);

  const set = (values: string[]) => { setOwn(values); onChange(values); };
  return (
    <div className="uv-sel" ref={root} data-bad={problem ? "" : undefined}>
      <style href="uv-select-dropdown" precedence="medium">{css}</style>
      <div className="uv-sel-top"><label id={`${id}-label`} htmlFor={id}>{label}</label><small id={`${id}-need`}>{required ? t.required : t.optional}</small></div>
      <div className="uv-sel-box">
        <button
          ref={button} id={id} type="button" className="uv-sel-open" disabled={disabled} aria-haspopup="listbox" aria-expanded={Boolean(open)}
          aria-labelledby={`${id}-label ${id}-value`} aria-describedby={`${id}-need ${id}-hint`} onClick={() => setOpen(open ? null : { typed: "" })}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp" || isLetter(e)) { e.preventDefault(); setOpen({ typed: isLetter(e) ? e.key : "" }); }
            else if (e.key === "Backspace" && multi) set(picked.slice(0, -1));
          }}
        >
          <span id={`${id}-value`} className={multi && names ? "uv-sel-sr" : undefined}>
            {!names ? <i>{placeholder}</i> : multi ? names : <>{names} {chosen[0].note ? <small>{chosen[0].note}</small> : null}</>}
          </span>
        </button>
        {multi && names ? (
          <div className="uv-sel-chips">
            <div ref={chips}>
              {chosen.map((o, i) => (
                <span key={o.value} className="uv-sel-chip" style={i < fit ? undefined : { visibility: "hidden" }}>
                  <span>{o.label}</span>
                  {/* not a Tab stop: Backspace on the field does the same */}
                  <button type="button" tabIndex={-1} disabled={disabled} aria-label={`${t.remove} ${o.label}`} onClick={() => { set(picked.filter((v) => v !== o.value)); button.current?.focus(); }}><Icon d="M6 6l12 12M18 6 6 18" /></button>
                </span>
              ))}
            </div>
            <b aria-hidden="true">{chosen.length > fit ? `+${chosen.length - fit}` : null}</b>
          </div>
        ) : null}
        <Icon d="m6 9 6 6 6-6" />
      </div>
      {open ? (
        <Popup
          id={`${id}-o`} label={label} multi={multi} options={known} load={load} onCreate={onCreate} searching={search || Boolean(load || onCreate)} clearable={!required && picked.length > 0} typed={open.typed} t={t}
          picked={picked} onPick={set} onRemember={(o) => setSeen((s) => [...s.filter((x) => x.value !== o.value), o])} close={() => { setOpen(null); button.current?.focus(); }}
        />
      ) : null}
      <p className="uv-sel-hint" id={`${id}-hint`} aria-live="polite">{problem || hint}</p>
      {name && !disabled ? picked.map((v) => <input key={v} type="hidden" name={name} value={v} />) : null}
      {/* makes the browser hold back a form whose required field is empty */}
      {required && !disabled ? (
        <input
          className="uv-sel-sr" required tabIndex={-1} aria-hidden="true" aria-label={label} value={picked.join()} onChange={() => {}}
          onInvalid={(e) => {
            e.preventDefault();
            setMissing(e.currentTarget.validationMessage);
            if (e.currentTarget.form?.querySelector("input:invalid, select:invalid, textarea:invalid") === e.currentTarget) button.current?.focus();
          }}
        />
      ) : null}
    </div>
  );
}

export function Select({ value, defaultValue, onChange, ...rest }: Shared & { value?: string | null; defaultValue?: string; onChange?: (value: string | null) => void }) {
  const list = (v?: string | null) => (v ? [v] : []);
  return <Picker {...rest} multi={false} value={value === undefined ? undefined : list(value)} initial={list(defaultValue)} onChange={(v) => onChange?.(v[0] ?? null)} />;
}

export function MultiSelect({ value, defaultValue = [], onChange, ...rest }: Shared & { value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void }) {
  return <Picker {...rest} multi value={value} initial={defaultValue} onChange={(v) => onChange?.(v)} />;
}

type Entry = { label: string; onSelect?: () => void; icon?: ReactNode; keys?: string; /** a tick; the menu stays open when it changes */ checked?: boolean; /** with `checked`: one of several, and the menu closes */ radio?: boolean; disabled?: boolean; danger?: boolean; items?: MenuItem[] };
export type MenuItem = "-" | Entry;

const buttonsIn = (menu: Element) => [...menu.querySelectorAll<HTMLElement>(":scope > div > button:not([aria-disabled])")];

/** A submenu gets `back` and `keep`; hovering opens it without moving the focus into it. */
function Menu({ label, items, close, focus = true, back, keep }: { label: string; items: MenuItem[]; close: () => void; focus?: boolean; back?: () => void; keep?: () => void }) {
  const pop = useRef<HTMLDivElement>(null);
  const hover = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [sub, setSub] = useState<{ at: number; focus: boolean } | null>(null);
  const slot = items.some((item) => item !== "-" && (item.icon || item.checked !== undefined));
  const hold = () => clearTimeout(hover.current);
  useEffect(() => () => clearTimeout(hover.current), []);
  useLayoutEffect(() => {
    show(pop.current);
    if (focus) buttonsIn(pop.current!)[0]?.focus({ preventScroll: true });
  }, [focus]);

  function onKeyDown(e: KeyboardEvent) {
    const menu = e.currentTarget, all = buttonsIn(menu), i = all.indexOf(document.activeElement as HTMLElement), { key } = e;
    e.stopPropagation();
    if (isLetter(e)) return [...all.slice(i + 1), ...all].find((b) => fold(b.querySelector("span")!.textContent).startsWith(fold(key)))?.focus();
    if (key === "Enter" || key === " ") return;
    e.preventDefault();
    const flip = getComputedStyle(menu).direction === "rtl", into = flip ? "ArrowLeft" : "ArrowRight", out = flip ? "ArrowRight" : "ArrowLeft";
    const to = { ArrowDown: (i + 1) % all.length, ArrowUp: (i - 1 + all.length) % all.length, Home: 0, End: all.length - 1 }[key];
    if (to !== undefined) all[to].focus();
    else if (key === into) { if (all[i]?.ariaExpanded) all[i].click(); }
    else if (back && (key === out || key === "Escape")) { (menu.previousElementSibling as HTMLElement).focus(); back(); }
    else if (key === "Escape" || key === "Tab") close();
  }
  function run(item: Entry, at: number) {
    hold();
    if (item.disabled) return;
    if (item.items) return setSub({ at, focus: true });
    if (item.checked === undefined || item.radio) close();
    item.onSelect?.();
  }
  return (
    <div className="uv-sel-pop uv-sel-menu" popover="manual" role="menu" aria-label={label} ref={pop} onKeyDown={onKeyDown} onPointerEnter={keep}>
      {items.map((item, i) => item === "-" ? <hr key={i} /> : (
        <div key={i} role="none">
          <button
            type="button" tabIndex={-1} role={item.checked === undefined ? "menuitem" : item.radio ? "menuitemradio" : "menuitemcheckbox"} aria-checked={item.checked} aria-disabled={item.disabled || undefined}
            data-danger={item.danger || undefined} aria-haspopup={item.items ? "menu" : undefined} aria-expanded={item.items ? sub?.at === i : undefined} onClick={() => run(item, i)}
            onPointerEnter={(e) => {
              if (e.pointerType !== "mouse") return;
              if (!item.disabled) e.currentTarget.focus({ preventScroll: true });
              hold(); /* the wait leaves time to cut the corner into an open submenu */
              hover.current = setTimeout(() => setSub(item.items ? { at: i, focus: false } : null), item.items ? 90 : 240);
            }}
          >
            {slot ? <i>{item.checked ? <Icon d={TICK} /> : item.icon}</i> : null}<span>{item.label}</span>
            {item.items ? <Icon d="m9 6 6 6-6 6" /> : item.keys ? <b>{item.keys}</b> : null}
          </button>
          {item.items && sub?.at === i ? <Menu label={item.label} items={item.items} focus={sub.focus} close={close} keep={hold} back={() => setSub(null)} /> : null}
        </div>
      ))}
    </div>
  );
}

export function ActionMenu({ label, items, children = label }: { label: string; items: MenuItem[]; /** what the button shows, when it is not just the label */ children?: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  useAway(root, open, () => setOpen(false));
  return (
    <div className="uv-sel" ref={root}>
      <style href="uv-select-dropdown" precedence="medium">{css}</style>
      <button
        ref={button} type="button" className="uv-sel-btn" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}
        onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); } }}
      >
        {children}
      </button>
      {open ? <Menu label={label} items={items} close={() => { setOpen(false); button.current?.focus(); }} /> : null}
    </div>
  );
}

/* sample data: the people, suppliers and distances are invented */
const options = (rows: [label: string, note?: string, group?: string][]): SelectOption[] => rows.map(([label, note, group]) => ({ value: label, label, note, group, disabled: /leave|stocked/.test(note ?? "") }));
const people = options([["Adaeze Okonkwo", "Site manager"], ["Bram de Vries", "Formwork foreman"], ["Dilnoza Karimova", "Site engineer"], ["Emeka Obi", "Concrete foreman"], ["Farida Haidari", "QA inspector"], ["Joaquín Ruiz", "On leave until 18 Nov"]]);
const mixes = options([["C25/30", "Footings and blinding", "Structural"], ["C32/40", "Slabs and columns", "Structural"], ["Fair-faced C32/40", "Exposed soffits", "Architectural"], ["Pigmented charcoal", "Stair cores", "Architectural"], ["Low-heat C28/35", "Not stocked this week", "Specialty"], ["Self-compacting C35/45", "Congested reinforcement", "Specialty"]]);
const trades = options([["Carpenters, formwork"], ["Steel fixers"], ["Concrete finishers"], ["Pump operator"], ["Crane operator"], ["Scaffolders"], ["Setting-out surveyor"], ["Waterproofers"]]);
const zones = options([["Level 2 slab, grid A–D"], ["Level 3 slab, grid A–D"], ["Core walls, lift 4"], ["Basement ramp"]]);
const suppliers = ["Basalt", "Northbank", "Kilnworth", "Tidewater", "Greystone", "Hallam", "Marlow", "Riverside", "Sunda", "Fennick", "Corrib", "Ashby", "Copperfield", "Ironbridge", "Lakehead", "Yarra"]
  .map((name, i) => ({ value: name, label: `${name} Ready-Mix`, aside: `${(2.1 + i * 0.9).toFixed(1)} km` }));

/* stands in for your API. Search for "offline" to see it fail */
async function loadSuppliers(query: string, page: number) {
  await new Promise((r) => setTimeout(r, 500));
  if (query === "offline") throw new Error("Couldn't reach the supplier list.");
  const all = suppliers.filter((s) => s.label.toLowerCase().includes(query.toLowerCase()));
  return { items: all.slice(page * 8, page * 8 + 8), more: all.length > page * 8 + 8 };
}

export default function SelectDropdownExample() {
  const [crew, setCrew] = useState(trades.slice(0, 4).map((o) => o.value));
  const [phase, setPhase] = useState("Frame");
  const [notify, setNotify] = useState(true);
  const [said, setSaid] = useState("Draft");
  const button = { height: 44, padding: "0 16px", border: 0, borderRadius: 6, background: "#151514", color: "#fff", font: "inherit", fontWeight: 500, cursor: "pointer" };
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); setSaid(`Sent to ${f.get("supplier")}, ${f.get("zone")}, ${f.getAll("crew").length} trades${notify ? ", crew notified" : ""}`); }}
      style={{ maxWidth: 836, padding: 24, borderRadius: 12, background: "#f6f6f3", color: "#151514", font: '14px/1.4 "Helvetica Neue", Arial, system-ui, sans-serif' }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 20, paddingBottom: 16, borderBottom: "1px solid #e2e2dc" }}>
        <b style={{ fontSize: 18, fontWeight: 600 }}>New pour request</b>
        <ActionMenu
          label="Actions"
          items={[
            { label: "Duplicate request", keys: "⌘D", onSelect: () => setSaid("Duplicated") },
            { label: "Move to phase", items: ["Substructure", "Frame", "Envelope", "Fit-out"].map((p) => ({ label: p, radio: true, checked: p === phase, onSelect: () => { setPhase(p); setSaid(`Moved to ${p}`); } })) },
            { label: "Export", items: [{ label: "Pour sheet, PDF", onSelect: () => setSaid("Pour sheet exported") }, "-", { label: "Send to", items: [{ label: "Site office printer", onSelect: () => setSaid("Sent to the printer") }, { label: "Supplier by email", onSelect: () => setSaid("Emailed to the supplier") }] }] },
            "-",
            { label: "Notify crew on submit", checked: notify, onSelect: () => setNotify(!notify) },
            { label: "Lock mix design", keys: "QA only", disabled: true },
            "-",
            { label: "Delete draft", danger: true, onSelect: () => setSaid("Draft deleted") },
          ]}
        />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "20px 32px" }}>
        <Select label="Site lead" name="lead" required options={people} defaultValue="Emeka Obi" placeholder="Choose a person" hint="Signs the pour card on the day." />
        <Select label="Concrete mix" name="mix" options={mixes} defaultValue="C32/40" hint="Grouped by use. Mixes out of stock are greyed." />
        <MultiSelect label="Crew trades" name="crew" options={trades} search value={crew} onChange={setCrew} placeholder="Add trades" hint="Booked for the whole pour window." />
        <Select label="Supplier" name="supplier" required load={loadSuppliers} placeholder="Find a supplier" hint="Nearest first." />
        <Select label="Pour zone" name="zone" required options={zones} onCreate={(label) => ({ value: label, label })} placeholder="Choose or add a zone" hint="Not listed? Type it and choose Create." />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 20, paddingTop: 16, borderTop: "1px solid #e2e2dc" }}>
        <span role="status">{said}</span>
        <button type="submit" style={button}>Submit request</button>
      </div>
    </form>
  );
}
