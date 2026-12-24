<script lang="ts">
  import { type Snippet } from "svelte";
  import "./empty-states.css";

  let { by, children }: { by: number; children?: Snippet } = $props();
</script>

<g class="uv-empty-l" style:--_by={by}>{@render children?.()}</g>
