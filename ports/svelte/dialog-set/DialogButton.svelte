<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";
  import "./dialog-set.css";

  let { tone, children, ...props }: HTMLButtonAttributes & { tone?: "dark" | "danger" } = $props();
</script>

<button type="button" class="uv-dialog-btn" data-tone={tone} {...props}>{@render children?.()}</button>
