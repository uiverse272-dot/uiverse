<script lang="ts">
  import "./revenue-chart.css";

  let { value, lowerIsBetter }: { value: number | null; lowerIsBetter?: boolean } = $props();

  const flat = $derived(Math.abs(value ?? 0) < 0.05);
</script>

{#if value !== null}<em class="uv-rchart-chip" data-good={flat ? undefined : value > 0 !== !!lowerIsBetter}>
    {#if !flat}{value > 0 ? "↑ " : "↓ "}{/if}{Math.abs(value).toFixed(1)}%
  </em>{/if}
