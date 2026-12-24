<script lang="ts">
  import { type PagerProps } from "./pager-set";
  import "./pager-set.css";

  let { page, pages, onChange, by }: PagerProps & { by: 1 | -1 } = $props();

  const to = $derived(page + by);
</script>

<button type="button" aria-label={by < 0 ? "Previous page" : "Next page"} disabled={to < 1 || to > pages} onclick={() => onChange(to)}>
  <svg viewBox="0 0 24 24"><path d={by < 0 ? "m14 6-6 6 6 6" : "m10 6 6 6-6 6"} /></svg>
</button>
