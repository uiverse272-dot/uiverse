<script lang="ts">
  /**
   * Grain gradient. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <GrainGradient colors={["#ff8a5b", "#c084fc", "#fbbf24", "#f472b6"]}><h1>Warm light</h1></GrainGradient>
   *
   * Soft colour blobs drift under a film-grain layer. It is only CSS and one inline SVG, so there is nothing to run.
   * On a dark `background`, use `blend="screen"`. `speed={0}` holds it still.
   */
  import { WARM } from "./grain-gradient";
  import type { GrainGradientProps } from "./types";
  import "./grain-gradient.css";

  let {
    colors = WARM,
    background = "#f1e6d8",
    grain = 0.32,
    blend = "multiply",
    speed = 1,
    class: className = "",
    style,
    children,
    ...rest
  }: GrainGradientProps = $props();
</script>

<div
  class={`uv-grain ${className}`}
  style="background: {background}; --_grain: {grain}; --_blend: {blend}; --_rate: {speed || 1}; --_run: {speed ? 'running' : 'paused'}; {style ?? ''}"
  {...rest}
>
  <div class="uv-grain-sky" aria-hidden="true">
    {#each colors.slice(0, 4) as color, i}<i style:background={color}></i>{/each}<b></b>
  </div>
  <div class="uv-grain-in">{@render children?.()}</div>
</div>
