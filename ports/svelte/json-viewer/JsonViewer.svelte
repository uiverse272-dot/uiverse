<script lang="ts">
  /**
   * JSON explorer. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <JsonViewer data={response} />
   *   <JsonViewer {data} onChange={(v) => (data = v)} folded={["$.boats[1]"]} />
   *
   * Fold branches, search keys and values, click a value to copy its path. Pass `onChange` to allow
   * editing: bad JSON says which line broke and never reaches you.
   */
  import { untrack } from "svelte";
  import { branches, type Json, kindOf, matches, type Row, rowsOf, whereBroken } from "./json-viewer";
  import Lit from "./Lit.svelte";
  import Value from "./Value.svelte";
  import "./json-viewer.css";

  let {
    data,
    onChange,
    folded: first = [],
    label = "JSON",
  }: {
    data: Json;
    onChange?: (data: Json) => void;
    /** paths that start folded, such as "$.items[0]" */ folded?: string[];
    label?: string;
  } = $props();

  let folded = $state.raw(untrack(() => new Set(first)));
  let query = $state("");
  let at = $state("$");
  let copied = $state("");
  let draft = $state<string | null>(null);
  let tree = $state<HTMLDivElement>();

  const q = $derived(query.trim().toLowerCase());
  const rows = $derived(rowsOf(data, folded, q));
  const active = $derived(rows.find((r) => r.path === at) ?? rows[0]);
  const all = $derived(branches(data));
  const allFolded = $derived(all.length > 0 && all.every((p) => folded.has(p)));
  const error = $derived.by(() => {
    let error = "";
    if (draft !== null)
      try {
        JSON.parse(draft);
      } catch {
        error = `Something's off at ${whereBroken(draft)}`;
      }
    return error;
  });

  function flip(path: string) {
    const next = new Set(folded);
    if (!next.delete(path)) next.add(path);
    folded = next;
  }
  async function press(row: Row) {
    at = row.path;
    if (row.kids) return flip(row.path);
    await navigator.clipboard.writeText(row.path);
    copied = row.path;
  }
  function onKeyDown(e: KeyboardEvent, i: number) {
    const row = rows[i];
    const to = (n: number) => {
      e.preventDefault();
      (tree!.children[Math.max(0, Math.min(rows.length - 1, n))] as HTMLElement).focus();
    };
    if (e.key === "ArrowDown") to(i + 1);
    else if (e.key === "ArrowUp") to(i - 1);
    else if (e.key === "Home") to(0);
    else if (e.key === "End") to(rows.length - 1);
    else if (e.key === "ArrowRight" && row.kids) {
      if (row.open) to(i + 1);
      else {
        e.preventDefault();
        flip(row.path);
      }
    } else if (e.key === "ArrowLeft") {
      if (row.open) {
        e.preventDefault();
        flip(row.path);
      } else
        to(
          rows.indexOf(
            rows
              .slice(0, i)
              .filter((r) => r.depth < row.depth)
              .at(-1)!,
          ),
        );
    }
  }
  function edit() {
    if (draft === null) {
      draft = JSON.stringify(data, null, 2);
      return;
    }
    if (error) return;
    onChange!(JSON.parse(draft));
    folded = new Set();
    draft = null;
  }
</script>

<div class="uv-json" dir="ltr">
  <div class="uv-json-bar">
    <input
      type="search"
      placeholder="Find a key or value"
      aria-label="Find a key or value"
      value={query}
      disabled={draft !== null}
      oninput={(e) => (query = e.currentTarget.value)}
    />{#if q}<span role="status">{rows.filter((r) => matches(q, r.key, r.value)).length} found</span>{/if}<button
      type="button"
      disabled={draft !== null}
      onclick={() => (folded = new Set(allFolded ? [] : all))}
    >
      {allFolded ? "Open all" : "Fold all"}
    </button>{#if onChange}<button type="button" aria-pressed={draft !== null} onclick={edit}>{draft === null ? "Edit" : "Done"}</button>{/if}
  </div>
  {#if draft === null}<div class="uv-json-tree" role="tree" aria-label={label} bind:this={tree}>
      {#each rows as r, i (r.path)}<button
          type="button"
          class="uv-json-row"
          role="treeitem"
          aria-selected={r === active}
          aria-level={r.depth + 1}
          aria-expanded={r.kids ? r.open : undefined}
          tabindex={r === active ? 0 : -1}
          style:--d={r.depth}
          onclick={() => press(r)}
          onfocusin={() => (at = r.path)}
          onpointerenter={() => (at = r.path)}
          onkeydown={(e) => onKeyDown(e, i)}
        >
          <i aria-hidden="true">
            {#if r.kids}{"›"}{/if}
          </i><b><Lit text={r.key} q={/^\d+$/.test(r.key) ? "" : q} /></b><Value row={r} {q} />
        </button>{/each}
    </div>{:else}<textarea
      aria-label={`${label} source`}
      spellcheck={false}
      {@attach (el) => (el.setSelectionRange(0, 0), el.focus())}
      value={draft}
      oninput={(e) => (draft = e.currentTarget.value)}></textarea>{/if}
  <div class="uv-json-foot">
    <span data-bad={error ? "" : undefined} role={error ? "alert" : undefined}>{draft === null ? active.path : error || "Valid JSON"}</span><span
      role="status"
    >
      {draft !== null ? `${draft.length} characters` : copied === active.path ? "path copied" : kindOf(active.value)}
    </span>
  </div>
</div>
