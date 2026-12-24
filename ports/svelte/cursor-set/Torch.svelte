<script lang="ts">
  import { track } from "./cursor-set";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import type { AreaProps } from "./types";
  import "./cursor-set.css";

  /** Lights up `hidden` in a circle round the pointer. Screen readers get both. */
  let {
    idle = false,
    hidden,
    radius = 58,
    children,
    class: className = "",
    style,
    ...rest
  }: Omit<AreaProps, "hidden"> & { hidden: Rich; radius?: number } = $props();

  let box = $state<HTMLDivElement>();
  let light = $state<HTMLDivElement>();
  $effect(() => {
    void radius;
    const el = box,
      beam = light;
    if (!el || !beam) return;
    let r = 0;
    return track(el, idle, 0.5, ({ x, y, on }) => {
      r += ((on ? radius : 0) - r) * 0.2;
      beam.style.clipPath = `circle(${r}px at ${x}px ${y}px)`;
    });
  });
</script>

<div bind:this={box} class={`uv-cur uv-cur-torch ${className}`} {style} {...rest}>
  <div>{@render children?.()}</div>
  <div bind:this={light}><RichText of={hidden} /></div>
</div>
