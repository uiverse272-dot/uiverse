<script lang="ts">
  import { track } from "./cursor-set";
  import type { AreaProps } from "./types";
  import "./cursor-set.css";

  /** Carries a label that names the `data-cursor` element under the pointer. */
  let { idle = false, children, class: className = "", ...rest }: AreaProps = $props();

  let box = $state<HTMLDivElement>();
  let tag = $state<HTMLElement>();
  $effect(() => {
    const el = box,
      label = tag;
    if (!el || !label) return;
    return track(el, idle, 0.24, ({ x, y, vx, on }) => {
      const r = el.getBoundingClientRect();
      const over = [...el.querySelectorAll<HTMLElement>("[data-cursor]")].find((c) => {
        const b = c.getBoundingClientRect(),
          px = x + r.left,
          py = y + r.top;
        return px >= b.left && px < b.right && py >= b.top && py < b.bottom;
      });
      const name = over?.dataset.cursor ?? "";
      if (name && label.textContent !== name) label.textContent = name;
      label.style.opacity = on && name ? "1" : "0";
      label.style.transform = `translate(${x - label.offsetWidth / 2}px, ${y}px) rotate(${Math.max(-14, Math.min(14, vx * 1.4))}deg)`;
    });
  });
</script>

<div bind:this={box} class={`uv-cur uv-cur-label ${className}`} {...rest}>
  {@render children?.()}<b bind:this={tag} class="uv-cur-dot" aria-hidden="true"></b>
</div>
