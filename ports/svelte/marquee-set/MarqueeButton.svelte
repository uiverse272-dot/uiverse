<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";
  import "./marquee-set.css";

  /** The pause button on its own, for several rows at once. */
  let {
    paused,
    onChange,
    class: className = "",
    ...rest
  }: Omit<HTMLButtonAttributes, "onChange" | "children"> & { paused: boolean; onChange: (paused: boolean) => void } = $props();
</script>

<button
  type="button"
  class={`uv-marq-stop ${className}`}
  aria-label={paused ? "Start movement" : "Pause movement"}
  onclick={() => onChange(!paused)}
  {...rest}
>
  <svg viewBox="0 0 18 18" aria-hidden="true"><path d={paused ? "M4 2l12 7-12 7z" : "M3 2h4v14H3zM11 2h4v14h-4z"} /></svg>
</button>
