<script lang="ts">
  import "./pager-set.css";

  let { shown, total, onMore, label = "Load more" }: { shown: number; total: number; onMore: () => void; label?: string } = $props();
</script>

<div class="uv-pager uv-pager-more">
  <button type="button" disabled={shown >= total} onclick={onMore}>{label}</button>
  <div><i style:transform={`scaleX(${Math.min(1, shown / total)})`}></i></div>
  <output>{shown} of {total}</output>
</div>
