<script lang="ts">
  import { track } from "./cursor-set";
  import type { AreaProps } from "./types";
  import "./cursor-set.css";

  /** A glass that enlarges what is under it. */
  let {
    idle = false,
    zoom = 2.1,
    size = 118,
    children,
    class: className = "",
    style,
    ...rest
  }: AreaProps & { zoom?: number; size?: number } = $props();

  let box = $state<HTMLDivElement>();
  let glass = $state<HTMLDivElement>();
  let big = $state<HTMLDivElement>();
  $effect(() => {
    void [zoom, size];
    const el = box,
      lens = glass,
      copy = big;
    if (!el || !lens || !copy) return;
    return track(el, idle, 0.24, ({ x, y, w, h, on }) => {
      lens.style.opacity = on ? "1" : "0";
      lens.style.transform = `translate(${x}px, ${y}px)`;
      copy.style.width = `${w}px`;
      copy.style.height = `${h}px`;
      copy.style.transform = `translate(${size / 2 - x * zoom}px, ${size / 2 - y * zoom}px) scale(${zoom})`;
    });
  });
</script>

<div bind:this={box} class={`uv-cur uv-cur-lens ${className}`} style="--_s: {`${size}px`}; {style ?? ''}" {...rest}>
  <div>{@render children?.()}</div>
  <div bind:this={glass} class="uv-cur-dot" aria-hidden="true" inert><div bind:this={big}>{@render children?.()}</div></div>
</div>
