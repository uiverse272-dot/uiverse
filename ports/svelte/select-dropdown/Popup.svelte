<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { type Ask, fold, isLetter, messageOf, type Row, type SelectOption, type Shared, show, TICK, words } from "./select-dropdown";
  import RichText from "./RichText.svelte";
  import { bind, type Rich } from "./rich";
  import Icon from "./Icon.svelte";
  import "./select-dropdown.css";

  let {
    id,
    label,
    multi,
    options,
    load,
    onCreate,
    searching,
    clearable,
    picked,
    onPick,
    onRemember,
    close,
    typed,
    t,
  }: Pick<Shared, "label" | "load" | "onCreate"> & {
    id: string;
    multi: boolean;
    options: SelectOption[];
    searching: boolean;
    clearable: boolean;
    picked: string[];
    onPick: (values: string[]) => void;
    onRemember: (option: SelectOption) => void;
    close: () => void;
    /** the letter that opened it */ typed: string;
    t: typeof words;
  } = $props();

  let owner = null as HTMLElement | null;
  let typing = { text: "", time: 0 };
  let ask = $state.raw<Ask>(untrack(() => ({ query: searching ? typed : "", page: 0 })));
  let got = $state.raw<{ ask?: Ask; items: SelectOption[]; more?: boolean; error?: string }>({ items: [] });
  let at = $state<number | null>(null);
  let making = $state.raw<{ busy?: boolean; error?: string }>({});

  const q = $derived(ask.query.trim().replace(/\s+/g, " "));
  const busy = $derived(Boolean(load) && got.ask !== ask);
  const problem = $derived(got.ask === ask ? got.error : undefined);
  const matches = $derived(
    load ? (busy && !ask.page ? [] : got.items) : options.filter((o) => fold(`${o.label}\n${o.note ?? ""}`).includes(fold(q))),
  );
  const groups = $derived([...new Set(matches.map((o) => o.group))].map((name) => ({ name, items: matches.filter((o) => o.group === name) })));
  const free = $derived(matches.filter((o) => !o.disabled));
  const on = $derived(free.filter((o) => picked.includes(o.value)).length);
  const canMake = $derived(onCreate && q && !busy && !options.concat(matches).some((o) => fold(o.label) === fold(q)));
  const rows: Row[] = $derived([
    ...(multi && !load && free.length > 1 ? [{ all: free }] : []),
    ...groups.flatMap((g) => g.items.map((option) => ({ option }))),
    ...(canMake ? [{ make: q }] : []),
  ]);
  const usable = (r?: Row) => Boolean(r && !r.option?.disabled);
  const starts = (r: Row, letters: string) => Boolean(letters && r.option && usable(r) && fold(r.option.label).startsWith(fold(letters)));
  /* until someone moves: the letter typed on the button, else what is picked, else the first */
  const guesses = $derived([
    (r: Row) => !searching && starts(r, typed),
    (r: Row) => !q && r.option && picked.includes(r.option.value),
    (r: Row) => usable(r) && !r.all,
  ]);
  const active = $derived(at ?? guesses.map((g) => rows.findIndex(g)).find((i) => i >= 0) ?? -1);
  $effect(() => {
    void ask;
    return untrack(() => {
      if (!load) return;
      const stop = new AbortController();
      const timer = setTimeout(
        async () => {
          try {
            const { items, more } = await load(ask.query.trim(), ask.page, stop.signal);
            if (!stop.signal.aborted) got = { ask, more, items: ask.page ? [...got.items, ...items] : items };
          } catch (e) {
            if (!stop.signal.aborted) got = { ask, items: ask.page ? got.items : [], error: messageOf(e) };
          }
        },
        ask.query && !ask.page ? 250 : 0,
      );
      return () => {
        clearTimeout(timer);
        stop.abort();
      };
    });
  });
  onMount(() => {
    owner?.focus({ preventScroll: true });
    owner?.closest(".uv-sel-pop")?.querySelector("[data-at]")?.scrollIntoView({ block: "nearest" });
  });

  const search = (query: string) => {
    ask = { query, page: 0 };
    at = null;
    making = {};
  };
  function move(i: number) {
    at = i;
    document.getElementById(`${id}-${i}`)?.scrollIntoView({ block: "nearest" });
  }
  function step(i: number, by: number) {
    do i += by;
    while (rows[i] && !usable(rows[i]));
    if (rows[i]) move(i);
  }
  async function choose(i: number) {
    const row = rows[i];
    if (!usable(row) || making.busy) return;
    at = i;
    if (row.all) {
      const values = row.all.map((o) => o.value),
        rest = picked.filter((v) => !values.includes(v));
      return onPick(on === values.length ? rest : [...rest, ...values]);
    }
    let option = row.option!;
    if (row.make) {
      making = { busy: true };
      try {
        option = await onCreate!(row.make);
      } catch (e) {
        making = { error: messageOf(e) };
        return;
      }
      if (!owner) return; /* closed while it was saving */
      search("");
    }
    const { value } = option;
    onRemember(option);
    onPick(!multi ? [value] : picked.includes(value) ? picked.filter((v) => v !== value) : [...picked, value]);
    if (!multi) close();
  }
  function onKeyDown(e: KeyboardEvent) {
    const { key } = e,
      by = { ArrowDown: 1, ArrowUp: -1 }[key];
    if (key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      return close();
    }
    if (e.isComposing || (e.target as Element).closest("button")) return;
    if (by) {
      e.preventDefault();
      step(active < 0 && by < 0 ? rows.length : active, by);
    } else if (key === "Enter" || (key === " " && !searching)) {
      e.preventDefault();
      choose(active);
    } else if (key === "Backspace" && multi && !ask.query) onPick(picked.slice(0, -1));
    else if (searching) return;
    else if (key === "Home" || key === "End") {
      e.preventDefault();
      if (key === "Home") step(-1, 1);
      else step(rows.length, -1);
    } else if (isLetter(e)) {
      const old = typing,
        text = (e.timeStamp - old.time < 600 ? old.text : "") + key,
        same = [...text].every((c) => c === key);
      typing = { text, time: e.timeStamp };
      /* the same letter again goes on to the next match */
      const from = same ? active + 1 : active,
        hit = rows.map((_, i) => (from + i) % rows.length).find((i) => starts(rows[i], same ? key : text));
      if (hit !== undefined) move(hit);
    }
  }
  const current = $derived(active < 0 ? undefined : `${id}-${active}`);
</script>

{#snippet line(i: number, icon: string, body: Rich, end: Rich, rest: Record<string, unknown>)}<div
    id={`${id}-${i}`}
    class="uv-sel-opt"
    role="option"
    aria-selected="false"
    data-at={i === active || undefined}
    {...rest}
    onpointermove={() => i !== active && usable(rows[i]) && (at = i)}
    onclick={() => choose(i)}
  >
    <Icon d={icon} /><span><RichText of={body} /></span>{#if end}<b><RichText of={end} /></b>{/if}
  </div>{/snippet}

{#snippet name2({ o, from, to }: { o: SelectOption; from: number; to: number })}{o.label.slice(0, from)}<mark>
    {o.label.slice(from, to)}
  </mark>{o.label.slice(to)}{/snippet}

{#snippet option(o: SelectOption)}{const from = $derived(q ? fold(o.label).indexOf(fold(q)) : -1)}{const to = $derived(from + q.length)}{const name =
    $derived(from < 0 ? o.label : bind(name2, { o, from, to }))}{#snippet body2()}<RichText of={name} />{#if o.note}<small>
        {o.note}
      </small>{/if}{/snippet}{@render line(
    rows.findIndex((r) => r.option === o),
    TICK,
    body2,
    o.aside,
    { "aria-selected": picked.includes(o.value), "aria-disabled": o.disabled },
  )}{/snippet}

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="uv-sel-pop" popover="manual" {@attach show} onkeydown={onKeyDown}>
  {#if searching}<div class="uv-sel-find">
      <Icon d="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5" /><input
        {@attach (el) => {
          owner = el;
        }}
        role="combobox"
        aria-expanded="true"
        aria-autocomplete="list"
        aria-controls={`${id}-list`}
        aria-activedescendant={current}
        aria-label={`${t.search}: ${label}`}
        placeholder={t.search}
        autocomplete="off"
        spellcheck={false}
        value={ask.query}
        oninput={(e) => search(e.currentTarget.value)}
      />
    </div>{/if}
  <div
    {@attach (el) => {
      if (!searching) owner = el;
    }}
    class="uv-sel-list"
    id={`${id}-list`}
    role="listbox"
    aria-label={label}
    aria-busy={busy}
    aria-multiselectable={multi || undefined}
    tabindex={searching ? -1 : 0}
    aria-activedescendant={searching ? undefined : current}
    onmousedown={(e) => e.preventDefault()}
    onscroll={({ currentTarget: el }) => {
      if (got.more && !busy && !problem && el.scrollTop + el.clientHeight > el.scrollHeight - 40) ask = { ...ask, page: ask.page + 1 };
    }}
  >
    {#if rows[0]?.all}{@render line(0, on && on < free.length ? "M6 12h12" : TICK, t.all, `${on}/${free.length}`, {
        "data-some": on || undefined,
        "aria-selected": on === free.length,
      })}{/if}{#each groups as g (g.name)}{#if g.name}<div role="group" aria-label={g.name}>
          <b aria-hidden="true">{g.name}</b>{#each g.items as o}{@render option(o)}{/each}
        </div>{:else}{#each g.items as o}{@render option(o)}{/each}{/if}{/each}{#if canMake}{#snippet body3()}{t.create} “{q}”{#if making.error}<small
            role="alert"
          >
            {making.error}
          </small>{/if}{/snippet}{@render line(rows.length - 1, "M12 5v14M5 12h14", body3, making.busy ? "…" : null, {
        "data-make": "",
      })}{/if}{#if busy}{#each [0, 1, 2, 3] as i (`wait${i}`)}<div class="uv-sel-wait"></div>{/each}{/if}
  </div>
  {#if problem}<p class="uv-sel-note" role="alert">
      {problem}<button
        type="button"
        onclick={() => {
          ask = { ...ask };
          owner?.focus();
        }}
      >
        {t.retry}
      </button>
    </p>{/if}<span class={busy || rows.length || problem ? "uv-sel-sr" : "uv-sel-note"} role="status">
    {busy ? t.loading : rows.length || problem ? "" : `${t.none}${q ? ` “${q}”` : ""}`}
  </span>{#if multi || clearable}<div class="uv-sel-foot">
      {#if multi}<b role="status">{picked.length} {t.selected}</b>{/if}<button
        type="button"
        onclick={() => {
          onPick([]);
          if (multi) owner?.focus();
          else close();
        }}
      >
        {t.clear}
      </button>{#if multi}<button type="button" onclick={close}>{t.done}</button>{/if}
    </div>{/if}
</div>
