<script lang="ts">
  import { type Snippet } from "svelte";
  import "./dialog-set.css";

  let { children }: { children?: Snippet } = $props();
</script>

<div class="uv-dialog-acts">{@render children?.()}</div>
