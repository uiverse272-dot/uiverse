<script lang="ts">
  import { type Snippet } from "svelte";
  import "./status-pill.css";

  /** A road with `children` driving along it. `progress` goes from 0 to 1. */
  let { progress, label, children }: { progress: number; label: string; children?: Snippet } = $props();

  const p = $derived(Math.min(1, Math.max(0, progress)));
</script>

<div
  class="uv-pill-road"
  role="progressbar"
  aria-label={label}
  aria-valuemin={0}
  aria-valuemax={100}
  aria-valuenow={Math.round(p * 100)}
  style:--_p={p}
>
  <span aria-hidden="true">{@render children?.()}</span>
</div>
