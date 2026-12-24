<script lang="ts">
  import { type Series } from "./chart-kit";
  import "./chart-kit.css";

  let { series, onToggle, label = "Show series" }: { series: Series[]; onToggle: (name: string) => void; label?: string } = $props();
</script>

<div class="uv-chart uv-chart-keys" role="group" aria-label={label}>
  {#each series as s (s.name)}<button type="button" aria-pressed={!s.hidden} style:--c={s.color} onclick={() => onToggle(s.name)}>
      <i></i>{s.name}
    </button>{/each}
</div>
