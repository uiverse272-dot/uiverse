<script lang="ts">
  import { type Snippet } from "svelte";
  import "./empty-states.css";

  let {
    x = 0,
    y = 0,
    turn = 0,
    seconds,
    from,
    children,
  }: { x?: number; y?: number; turn?: number; seconds: number; from?: string; children?: Snippet } = $props();
</script>

<g class="uv-empty-m" style:--_x={`${x}px`} style:--_y={`${y}px`} style:--_r={`${turn}deg`} style:--_s={`${seconds}s`} style:--_from={from}>
  {@render children?.()}
</g>
