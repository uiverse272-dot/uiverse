<script lang="ts">
  import { type Snippet } from "svelte";
  import "./testimonials-postcards.css";

  let { sky, children }: { sky: string; children?: Snippet } = $props();
</script>

<svg viewBox="0 0 84 100"><rect width="84" height="100" fill={sky} />{@render children?.()}</svg>
