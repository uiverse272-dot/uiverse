<script lang="ts">
  /**
   * Six cursors for the web. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <Magnet><button>Pull me</button></Magnet>
   *   <Torch>{#snippet hidden()}<p>The key is under the mat</p>{/snippet}<p>Nothing to see here</p></Torch>
   *   also <Magnifier>, <RibbonTrail>, <CursorLabel> and <StampTrail>
   *
   * Each one is an area; inside it the pointer does something. Take the ones you need, they only share `track`. With
   * `idle` a slow lead moves it while nobody is pointing. Content stays readable and clickable without a pointer.
   */
  import { track } from "./cursor-set";
  import type { AreaProps } from "./types";
  import "./cursor-set.css";

  let { idle = false, reach = 130, children, class: className = "", ...rest }: AreaProps & { reach?: number } = $props();

  let box = $state<HTMLDivElement>();
  let held = $state<HTMLDivElement>();
  let ring = $state<HTMLElement>();
  $effect(() => {
    void reach;
    const el = box,
      inner = held,
      dot = ring;
    if (!el || !inner || !dot) return;
    let px = 0,
      py = 0;
    return track(el, idle, 0.24, ({ x, y, w, h, on }) => {
      const dx = x - w / 2,
        dy = y - h / 2,
        near = on ? Math.max(0, 1 - Math.hypot(dx, dy) / reach) : 0;
      px += (dx * near * 0.5 - px) * 0.2;
      py += (dy * near * 0.5 - py) * 0.2;
      inner.style.transform = `translate(${px}px, ${py}px)`;
      dot.style.opacity = on ? "1" : "0";
      dot.style.transform = `translate(${x}px, ${y}px) scale(${1 + near * 0.9})`;
    });
  });
</script>

<div bind:this={box} class={`uv-cur uv-cur-magnet ${className}`} {...rest}>
  <div bind:this={held}>{@render children?.()}</div>
  <i bind:this={ring} class="uv-cur-dot" aria-hidden="true"></i>
</div>
