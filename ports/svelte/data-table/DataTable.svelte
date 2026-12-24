<script lang="ts" generics="T">
  /**
   * Data table. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <DataTable label="Customers" {rows} getId={(r) => r.id} columns={[
   *     { key: "name", label: "Customer", value: (r) => r.name },
   *     { key: "mrr", label: "MRR", value: (r) => r.mrr, render: (r) => `$${r.mrr}`, align: "end" },
   *   ]} />
   *
   * Search, sorting, pages and row selection (shift-click takes a range). `value` is what a column
   * sorts and searches by; `render` is what it shows. `actions` fills the bar that appears once rows
   * are picked. Set --uv-accent on a parent to recolour it.
   */
  import { untrack } from "svelte";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import type { Column } from "./types";
  import Tick from "./Tick.svelte";
  import "./data-table.css";

  let {
    rows,
    columns,
    getId,
    label,
    pageSize = 8,
    actions,
    toolbar,
    sort: first,
  }: {
    rows: T[];
    columns: Column<T>[];
    getId: (row: T) => string;
    label: string;
    pageSize?: number;
    /** what you can do with the picked rows; leave it out for a table without checkboxes */
    actions?: (ids: string[], clear: () => void) => Rich;
    /** beside the search, such as filters or an Add button */
    toolbar?: Rich;
    sort?: { key: string; down?: boolean };
  } = $props();

  let query = $state("");
  let sort = $state.raw(untrack(() => first ?? null));
  let page = $state(0);
  let picked = $state.raw<string[]>([]);
  let from = null as string | null;

  const q = $derived(query.trim().toLowerCase());
  const found = $derived.by(() => {
    const found = q ? rows.filter((r) => columns.some((c) => String(c.value(r)).toLowerCase().includes(q))) : [...rows];
    if (by) {
      found.sort((a, b) => {
        const x = by.value(a),
          y = by.value(b);
        const d = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
        return sort!.down ? -d : d;
      });
    }
    return found;
  });
  const by = $derived(columns.find((c) => c.key === sort?.key));
  const pages = $derived(Math.max(1, Math.ceil(found.length / pageSize)));
  const at = $derived(Math.min(page, pages - 1));
  const shown = $derived(found.slice(at * pageSize, (at + 1) * pageSize));
  const ids = $derived(shown.map(getId));
  const chosen = $derived(rows.map(getId).filter((id) => picked.includes(id)));
  const here = $derived(ids.filter((id) => chosen.includes(id)).length);

  function pick(id: string, shift: boolean) {
    const on = !chosen.includes(id);
    const a = shift && from ? ids.indexOf(from) : -1,
      b = ids.indexOf(id);
    const range = a < 0 ? [id] : ids.slice(Math.min(a, b), Math.max(a, b) + 1);
    from = id;
    picked = on ? [...new Set([...chosen, ...range])] : chosen.filter((x) => !range.includes(x));
  }
</script>

<div class="uv-table">
  <div class="uv-table-tools">
    {#if actions && chosen.length}<div class="uv-table-picked">
        <b role="status">{chosen.length} selected</b><RichText of={actions(chosen, () => (picked = []))} /><button
          type="button"
          class="uv-table-btn"
          onclick={() => (picked = [])}
        >
          Clear
        </button>
      </div>{:else}<input
        type="search"
        placeholder="Search"
        aria-label={`Search ${label.toLowerCase()}`}
        value={query}
        oninput={(e) => {
          query = e.currentTarget.value;
          page = 0;
        }}
      /><RichText of={toolbar} />{/if}
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="uv-table-scroll" tabindex={0} role="region" aria-label={label}>
    <table aria-label={label}>
      <thead>
        <tr>
          {#if actions}<th class="uv-table-check">
              <Tick
                label="Select this page"
                on={here > 0 && here === ids.length}
                some={here > 0 && here < ids.length}
                onChange={() => (picked = here === ids.length ? chosen.filter((id) => !ids.includes(id)) : [...new Set([...chosen, ...ids])])}
              />
            </th>{/if}{#each columns as c (c.key)}{const on = $derived(sort?.key === c.key)}<th
              scope="col"
              data-end={c.align === "end" || undefined}
              aria-sort={on ? (sort!.down ? "descending" : "ascending") : undefined}
            >
              <button
                type="button"
                class="uv-table-sort"
                onclick={() => {
                  sort = { key: c.key, down: on && !sort!.down };
                  page = 0;
                }}
              >
                {c.label}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" /></svg>
              </button>
            </th>{/each}
        </tr>
      </thead><tbody>
        {#each shown as row, r (ids[r])}{const id = $derived(ids[r])}{const on = $derived(chosen.includes(id))}<tr
            aria-selected={actions ? on : undefined}
          >
            {#if actions}<td class="uv-table-check">
                <Tick label={`Select ${columns[0].value(row)}`} {on} onChange={(shift) => pick(id, shift)} />
              </td>{/if}{#each columns as c, i (c.key)}{const cell = $derived(c.render ? c.render(row) : c.value(row))}{const end = $derived(
                c.align === "end" || undefined,
              )}{#if i}<td data-end={end}><RichText of={cell} /></td>{:else}<th scope="row" data-end={end}><RichText of={cell} /></th>{/if}{/each}
          </tr>{/each}{#if !shown.length}<tr>
            <td class="uv-table-none" colspan={columns.length + 1}>{q ? `Nothing matches “${query.trim()}”.` : "Nothing here yet."}</td>
          </tr>{/if}
      </tbody>
    </table>
  </div>
  <div class="uv-table-foot">
    <span role="status">{found.length ? `${at * pageSize + 1}–${at * pageSize + shown.length} of ${found.length}` : "0 results"}</span>
    <div>
      <button type="button" disabled={at === 0} onclick={() => (page = at - 1)}>Previous</button><button
        type="button"
        disabled={at >= pages - 1}
        onclick={() => (page = at + 1)}
      >
        Next
      </button>
    </div>
  </div>
</div>
