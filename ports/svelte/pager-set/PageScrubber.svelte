<script lang="ts">
  import { type PagerProps } from "./pager-set";
  import "./pager-set.css";

  let { page, pages, onChange }: PagerProps = $props();
</script>

<div class="uv-pager uv-pager-scrub" style:--gaps={Math.max(1, pages - 1)}>
  <input type="range" min={1} max={pages} value={page} aria-label="Page" oninput={(e) => onChange(Number(e.currentTarget.value))} />
</div>
