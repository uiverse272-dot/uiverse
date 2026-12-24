<script lang="ts" generics="T extends { id: string | number }">
  import { onMount } from "svelte";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import "./shop-filters.css";

  /** Lays out the results, and slides each one from where it was to where it is now. */
  let { list, render }: { list: T[]; render: (item: T) => Rich } = $props();

  const cells = new Map<T["id"], HTMLElement>();
  let places = new Map<T["id"], { x: number; y: number }>();
  let grid = $state<HTMLDivElement>();
  const order = $derived(list.map((i) => i.id).join());
  $effect(() => {
    void order;
    const was = places,
      still = !was.size || matchMedia("(prefers-reduced-motion: reduce)").matches;
    places = new Map([...cells].map(([id, el]) => [id, { x: el.offsetLeft, y: el.offsetTop }]));
    if (still) return;
    for (const [id, el] of cells) {
      const a = was.get(id),
        b = places.get(id)!,
        now = new DOMMatrix(getComputedStyle(el).transform); /* it may still be on its way */
      el.getAnimations().forEach((x) => x.cancel());
      const x = a ? a.x - b.x + now.e : 0,
        y = a ? a.y - b.y + now.f : 8;
      if (x || y)
        el.animate(
          { transform: [`translate(${x}px, ${y}px)`, "none"], opacity: [a ? 1 : 0, 1] },
          { duration: 280, easing: "cubic-bezier(.2,.7,.2,1)" },
        );
    }
  });
  onMount(() => {
    const seen = new ResizeObserver(() => {
      for (const [id, el] of cells) places.set(id, { x: el.offsetLeft, y: el.offsetTop });
    });
    seen.observe(grid!);
    return () => seen.disconnect();
  });
</script>

<div class="uv-shop-grid" bind:this={grid} role="list">
  {#each list as item (item.id)}<div
      role="listitem"
      {@attach (el) => {
        cells.set(item.id, el!);
        return () => {
          cells.delete(item.id);
        };
      }}
    >
      <RichText of={render(item)} />
    </div>{/each}
</div>
