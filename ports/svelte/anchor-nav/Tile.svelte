<script lang="ts">
  import { type Snippet } from "svelte";
  import "./anchor-nav.css";

  let { fill, children }: { fill: string; children?: Snippet } = $props();
</script>

<svg viewBox="0 0 46 46" aria-hidden="true"><rect width="46" height="46" rx="10" {fill} />{@render children?.()}</svg>
