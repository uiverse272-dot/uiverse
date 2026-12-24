<script lang="ts">
  /**
   * Pagination set. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <Pagination {page} pages={24} onChange={(v) => (page = v)} />
   *   <PageJump {page} pages={24} onChange={(v) => (page = v)} />
   *   <PageScrubber {page} pages={24} onChange={(v) => (page = v)} />
   *   <LoadMore shown={30} total={118} onMore={load} />
   *
   * Pages count from 1. Set --uv-accent on a parent to recolour them.
   */
  import { pageList, type PagerProps } from "./pager-set";
  import Arrow from "./Arrow.svelte";
  import "./pager-set.css";

  let { page, pages, onChange, near = 1 }: PagerProps & { /** neighbours on each side of the page */ near?: number } = $props();
</script>

<nav class="uv-pager" aria-label="Pages">
  <Arrow {page} {pages} {onChange} by={-1} />{#each pageList(page, pages, near) as n, i (n === "gap" ? `gap${i}` : n)}{#if n === "gap"}<i>
        …
      </i>{:else}<button type="button" aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} onclick={() => onChange(n)}>
        {n}
      </button>{/if}{/each}<Arrow {page} {pages} {onChange} by={1} />
</nav>
