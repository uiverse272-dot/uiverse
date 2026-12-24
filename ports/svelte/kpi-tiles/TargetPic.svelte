<script lang="ts">
  import Pic from "./Pic.svelte";
  import "./kpi-tiles.css";

  let { value, target, max }: { value: number; target: number; max: number } = $props();

  const x = $derived((target / max) * 180);
</script>

<Pic>
  <rect y="40" width="180" height="14" rx="7" fill="var(--_off)" /><rect
    y="40"
    width={Math.min(1, value / max) * 180}
    height="14"
    rx="7"
    fill={value > target ? "#ff9270" : "#9fd356"}
  /><path d={`M${x} 30v34`} stroke="currentColor" stroke-width="2" /><text {x} y="24" text-anchor="middle" fill="var(--_soft)" font-size="12">
    Target {target}
  </text>
</Pic>
