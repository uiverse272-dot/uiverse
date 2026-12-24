<script lang="ts">
  import { type Snippet } from "svelte";
  import "./status-pill.css";

  /** A round button for the open pill. The child is its icon. */
  let { label, color, onClick, children }: { label: string; color?: string; onClick: () => void; children?: Snippet } = $props();
</script>

<button type="button" class="uv-pill-btn" aria-label={label} title={label} onclick={onClick} style:--_c={color}>{@render children?.()}</button>
