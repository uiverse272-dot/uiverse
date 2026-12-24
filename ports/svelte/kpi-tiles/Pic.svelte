<script lang="ts">
  import { type Snippet } from "svelte";
  import "./kpi-tiles.css";

  let { children }: { children?: Snippet } = $props();
</script>

<svg viewBox="0 0 180 78" preserveAspectRatio="xMinYMid meet">{@render children?.()}</svg>
