<script lang="ts">
  import { type Snippet } from "svelte";
  import "./signup-arabic-school.css";

  let { children }: { children?: Snippet } = $props();
</script>

<svg viewBox="0 0 84 72" aria-hidden="true">{@render children?.()}</svg>
