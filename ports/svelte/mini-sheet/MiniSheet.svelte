<script lang="ts">
  /**
   * Working spreadsheet. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   let sheet = $state<Sheet>({ cells: { A1: "8", B1: "12.5", C1: "=A1*B1" }, bold: [] });
   *   <MiniSheet title="Budget" value={sheet} onChange={(v) => (sheet = v)} />
   *
   * Formulas are read by a small parser, never run as code: + - * / ^, brackets, comparisons, "text", cells, $fixed cells,
   * ranges, and SUM AVG MIN MAX COUNT ROUND IF. Mistakes show as #LOOP, #DIV/0, #REF, #NAME, #VALUE, #NUM or #ERROR.
   * Arrows move, Shift selects, Enter or F2 edits, Ctrl D fills down. Copy takes results, not formulas.
   */
  import { untrack } from "svelte";
  import { box, evaluate, mean, nameOf, type Sheet, slide, spot, sum, type Value, words } from "./mini-sheet";
  import { left } from "./left";
  import "./mini-sheet.css";

  let {
    value,
    onChange,
    title = "Spreadsheet",
    hint,
    columns = 6,
    rows = 14,
    start = "A1",
    fileName = "sheet.csv",
    locale = "en",
    labels,
  }: {
    value: Sheet;
    onChange: (value: Sheet) => void;
    title?: string;
    hint?: string;
    /** up to 26 */
    columns?: number;
    rows?: number;
    /** the cell that starts selected */
    start?: string;
    fileName?: string;
    locale?: string;
    labels?: Partial<typeof words>;
  } = $props();

  const t = $derived({ ...words, ...labels });
  let sel = $state.raw(untrack(() => ({ at: start, from: start })));
  let edit = $state.raw<{ text: string; bar?: boolean } | null>(null);
  let past = $state.raw<Sheet[]>([]);
  let table = $state<HTMLTableElement>();
  let hold = null as "select" | "fill" | null;
  let touch = false;
  let refocus = false;

  const { cells } = $derived(value);
  const values = $derived(evaluate(cells, columns, rows));
  const area = $derived(box(sel.from, sel.at));
  const chosen = $derived(area.flat());
  const [x, y] = $derived(spot(sel.at));
  const show = (v: Value | undefined) =>
    v === undefined
      ? ""
      : typeof v === "object"
        ? v.error
        : typeof v === "boolean"
          ? v
            ? t.yes
            : t.no
          : typeof v === "string"
            ? v
            : new Intl.NumberFormat(
                locale,
                Number.isInteger(v)
                  ? {}
                  : Math.abs(v) < 0.01
                    ? { maximumSignificantDigits: 2 }
                    : { minimumFractionDigits: 2, maximumFractionDigits: 2 },
              ).format(v);

  const save = (next: Sheet) => {
    past = [...past.slice(-59), value];
    onChange(next);
  };
  const undo = () => {
    if (!past.length) return;
    onChange(past.at(-1)!);
    past = past.slice(0, -1);
  };
  function put(entries: [string, string][]) {
    const next = { ...cells };
    for (const [key, raw] of entries) {
      const text = raw.trim();
      if (text) next[key] = text;
      else delete next[key];
    }
    if (entries.some(([key]) => next[key] !== cells[key])) save({ ...value, cells: next });
  }
  const go = (nx: number, ny: number, stretch = false) => {
    const key = nameOf(Math.max(0, Math.min(columns - 1, nx)), Math.max(0, Math.min(rows - 1, ny)));
    refocus = true;
    sel = { at: key, from: stretch ? sel.from : key };
  };
  const finish = (keep: boolean) => {
    if (edit && keep) put([[sel.at, edit.text]]);
    edit = null;
  };
  const fill = (row: number) =>
    put(
      chosen.map((key) => {
        const [cx, cy] = spot(key);
        return [key, slide(cells[nameOf(cx, row)] ?? "", cy - row, rows)];
      }),
    );
  const embolden = () => {
    const all = chosen.every((k) => value.bold.includes(k));
    save({ ...value, bold: all ? value.bold.filter((k) => !chosen.includes(k)) : [...new Set([...value.bold, ...chosen])] });
  };

  $effect(() => {
    void [value, title, hint, columns, rows, start, fileName, locale, labels, sel, edit, past]; /* after any change */
    if (refocus && !edit) table?.querySelector<HTMLElement>("[data-at]")?.focus();
    refocus = false;
  });

  /* on the document: browsers do not agree on where a copy without selected text is sent */
  $effect(() => {
    void [value, title, hint, columns, rows, start, fileName, locale, labels, sel, edit, past]; /* after any change */
    const mine = () => !edit && document.activeElement?.closest("table") === table;
    const copy = (e: ClipboardEvent) => {
      if (!mine()) return;
      e.preventDefault();
      e.clipboardData?.setData(
        "text/plain",
        area
          .map((r) =>
            r
              .map((k) => {
                const v = values[k];
                return typeof v === "number" ? v : show(v);
              })
              .join("\t"),
          )
          .join("\n"),
      );
      if (e.type === "cut") put(chosen.map((k) => [k, ""]));
    };
    const paste = (e: ClipboardEvent) => {
      if (!mine()) return;
      e.preventDefault();
      const lines = (e.clipboardData?.getData("text") ?? "")
        .replace(/\r?\n$/, "")
        .split(/\r?\n/)
        .map((l) => l.split("\t"));
      const [left, top] = spot(chosen[0]);
      put(
        lines.flatMap((l, dy) =>
          l.flatMap((v, dx): [string, string][] => (left + dx < columns && top + dy < rows ? [[nameOf(left + dx, top + dy), v]] : [])),
        ),
      );
    };
    document.addEventListener("copy", copy);
    document.addEventListener("cut", copy);
    document.addEventListener("paste", paste);
    return () => {
      document.removeEventListener("copy", copy);
      document.removeEventListener("cut", copy);
      document.removeEventListener("paste", paste);
    };
  });

  function onKeyDown(e: KeyboardEvent) {
    const mod = e.metaKey || e.ctrlKey,
      key = e.key.toLowerCase(),
      flip = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl" ? -1 : 1;
    if (edit) {
      if (e.isComposing || !["enter", "tab", "escape"].includes(key)) return;
      e.preventDefault();
      finish(key !== "escape");
      const back = e.shiftKey ? -1 : 1;
      return key === "enter" ? go(x, y + back) : key === "tab" ? go(x + back, y) : go(x, y);
    }
    const step = {
      arrowleft: [-flip, 0],
      arrowright: [flip, 0],
      arrowup: [0, -1],
      arrowdown: [0, 1],
      pageup: [0, -10],
      pagedown: [0, 10],
      home: [-columns, mod ? -rows : 0],
      end: [columns, mod ? rows : 0],
    }[key];
    if (step) go(x + step[0], y + step[1], e.shiftKey);
    else if (key === "enter" || key === "f2") edit = { text: cells[sel.at] ?? "" };
    else if (key === "delete" || key === "backspace") put(chosen.map((k) => [k, ""]));
    else if (mod && key === "z") undo();
    else if (mod && key === "b") embolden();
    else if (mod && key === "d") fill(spot(chosen[0])[1]);
    else if (mod && key === "a") {
      sel = { at: "A1", from: nameOf(columns - 1, rows - 1) };
      refocus = true;
    } else if (e.key.length === 1 && e.key !== " " && !mod && !e.altKey) edit = { text: e.key };
    else return;
    e.preventDefault();
  }

  const under = (e: PointerEvent) => document.elementFromPoint(e.clientX, e.clientY)?.closest("td")?.dataset.k ?? "";
  function onPointerDown(e: PointerEvent) {
    const el = e.target as Element,
      key = el.closest("td")?.dataset.k;
    touch = e.pointerType !== "mouse";
    if (!key || e.button || el.tagName === "INPUT") return;
    const grab = el.tagName === "I";
    if (touch && !grab) return; /* a finger may be scrolling: wait for the tap */
    finish(true);
    if (!grab) go(...spot(key), e.shiftKey);
    else sel = { at: sel.at, from: sel.at };
    hold = grab ? "fill" : "select";
    (e.currentTarget as HTMLTableElement).setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: PointerEvent) {
    const key = hold && under(e);
    if (!key) return;
    const [nx, ny] = spot(key);
    if (hold === "fill" ? ny !== y : key !== sel.at) go(hold === "fill" ? x : nx, ny, true);
  }
  function drop(done: boolean) {
    if (done && hold === "fill" && sel.at !== sel.from) fill(spot(sel.from)[1]);
    hold = null;
  }

  function download() {
    const all = box("A1", nameOf(columns - 1, rows - 1)),
      used = Math.max(0, ...all.map((r, i) => (r.some((k) => cells[k]) ? i + 1 : 0)));
    const quote = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const text = all
      .slice(0, used)
      .map((r) =>
        r
          .map((k) => {
            const v = values[k];
            return quote(typeof v === "number" ? String(v) : show(v));
          })
          .join(","),
      )
      .join("\n");
    const url = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv" })); /* the mark at the front makes Excel read it as UTF-8 */
    Object.assign(document.createElement("a"), { href: url, download: fileName }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* cells named by the formula being typed */
  const inside = (k: string) => {
    const [cx, cy] = spot(k);
    return cx < columns && cy >= 0 && cy < rows;
  };
  const refs = $derived(
    new Set(
      edit?.text[0] === "="
        ? (
            edit.text
              .replace(/"[^"]*"|\$/g, "")
              .toUpperCase()
              .match(/\b[A-Z]\d+(:[A-Z]\d+)?\b/g) ?? []
          )
            .map((r) => r.split(":"))
            .filter((r) => r.every(inside))
            .flatMap(([a, b = a]) => box(a, b).flat())
        : [],
    ),
  );
  const picked = $derived(chosen.map((k) => values[k]).filter((v): v is number => typeof v === "number"));
  const status = $derived(
    picked.length > 1 ? `${t.sum} ${show(sum(picked))}, ${t.average} ${show(mean(picked))}` : cells[sel.at]?.[0] === "=" ? cells[sel.at] : "",
  );
</script>

<div class="uv-msht">
  <div class="uv-msht-top">
    <h2>{title}</h2>
    <div>
      <button type="button" aria-disabled={!past.length} onclick={undo}>{t.undo}</button><button
        type="button"
        aria-label={t.bold}
        aria-pressed={chosen.every((k) => value.bold.includes(k))}
        onclick={embolden}
      >
        <b>B</b>
      </button><button type="button" onclick={download}>{t.csv}</button>
    </div>
  </div>
  <div class="uv-msht-fx">
    <output>{sel.at}</output><input
      aria-label={`${t.formula} ${sel.at}`}
      dir="auto"
      spellcheck={false}
      autocomplete="off"
      autocapitalize="off"
      value={edit?.text ?? cells[sel.at] ?? ""}
      oninput={(e) => (edit = { text: e.currentTarget.value, bar: true })}
      onfocusout={(e) => left(e, () => finish(true))}
      onkeydown={(e) => {
        if (edit) onKeyDown(e);
        else if (e.key === "Enter" || e.key === "Escape") {
          e.preventDefault();
          go(x, y);
        }
      }}
    />
  </div>
  <div class="uv-msht-wrap">
    <table
      bind:this={table}
      role="grid"
      aria-label={title}
      aria-multiselectable="true"
      onkeydown={onKeyDown}
      onpointerdown={onPointerDown}
      onpointermove={onPointerMove}
      onpointerup={() => drop(true)}
      onpointercancel={() => drop(false)}
      ondblclick={(e) => {
        if (!edit && !(e.target as Element).closest("thead, th")) edit = { text: cells[sel.at] ?? "" };
      }}
      onclick={(e) => {
        const key = (e.target as Element).closest("td")?.dataset.k;
        if (!touch || !key || (e.target as Element).tagName === "INPUT") return;
        finish(true);
        if (key === sel.at && !edit) edit = { text: cells[sel.at] ?? "" }; /* a second tap edits */
        else go(...spot(key));
      }}
    >
      <thead>
        <tr>
          <td class="uv-msht-corner" aria-hidden="true"></td>{#each { length: columns } as _, c}<th scope="col" data-on={c === x || undefined}>
              {nameOf(c, 0)[0]}
            </th>{/each}
        </tr>
      </thead><tbody>
        {#each box("A1", nameOf(columns - 1, rows - 1)) as line, r}<tr>
            <th scope="row" data-on={r === y || undefined}>{r + 1}</th>{#each line as k (k)}{const v = $derived(values[k])}{const active = $derived(
                k === sel.at,
              )}{const kind = $derived(
                [typeof v === "number" && "number", cells[k]?.[0] === "=" && "formula", typeof v === "object" && "error"].filter(Boolean).join(" "),
              )}<td
                class="uv-msht-cell"
                data-k={k}
                data-kind={kind || undefined}
                data-bold={value.bold.includes(k) || undefined}
                data-ref={refs.has(k) || undefined}
                data-at={active || undefined}
                tabindex={active ? 0 : -1}
                aria-selected={chosen.includes(k)}
              >
                <bdi>{active && edit?.bar ? edit.text : show(v)}</bdi>{#if active && edit && !edit.bar}<input
                    {@attach (el) => el.focus()}
                    aria-label={k}
                    dir="auto"
                    spellcheck={false}
                    autocomplete="off"
                    autocapitalize="off"
                    value={edit.text}
                    oninput={(e) => (edit = { text: e.currentTarget.value })}
                    onfocusout={(e) => left(e, () => finish(true))}
                    onfocusin={(e) => e.currentTarget.setSelectionRange(e.currentTarget.value.length, e.currentTarget.value.length)}
                  />{/if}{#if active && !edit}<i></i>{/if}
              </td>{/each}
          </tr>{/each}
      </tbody>
    </table>
  </div>
  <div class="uv-msht-foot"><span>{hint}</span><span aria-live="polite">{status}</span></div>
</div>
