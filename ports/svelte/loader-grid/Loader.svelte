<script lang="ts">
  /**
   * Sixteen loaders. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <Loader kind="orbit" />
   *   <Loader kind="bars" size={0.5} speed={1.5} label="Loading invoices" />
   *
   * Pure CSS and drawn in the text colour. Only need one? Keep its rules and its keyframes, delete
   * the rest. With reduced motion they hold still, so keep a visible label nearby for long waits.
   */
  import { type LoaderKind, parts } from "./loader-grid";
  import "./loader-grid.css";

  let {
    kind = "arc",
    size = 1,
    speed = 1,
    label = "Loading",
  }: { kind?: LoaderKind; /** 1 is about 44px */ size?: number; speed?: number; label?: string } = $props();
</script>

<span role="status" aria-label={label} class={`uv-load uv-load-${kind}`} style:--_t={`${1.4 / speed}s`} style:zoom={size}>
  {#each { length: parts[kind] } as _, i}<span style:--i={i}></span>{/each}
</span>
