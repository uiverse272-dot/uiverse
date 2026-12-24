<script lang="ts">
  import { type Snippet } from "svelte";
  import "./empty-states.css";

  /* the drawings: Layer leans, further when it is nearer to you; Drift never quite sits still */
  let { on, children }: { on?: boolean; children?: Snippet } = $props();
</script>

<svg class="uv-empty-art" viewBox="0 0 240 160" width="216" height="144" data-on={on || undefined} aria-hidden="true">{@render children?.()}</svg>
