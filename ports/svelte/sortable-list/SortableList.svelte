<script lang="ts" generics="T">
  /**
   * Drag to reorder list. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <SortableList label="Set list" items={songs} onChange={(next) => (songs = next)} getId={(s) => s.id} getName={(s) => s.title}>
   *     {#snippet row(song, handle)}<div class="row">{song.title}{@render handle()}</div>{/snippet}
   *   </SortableList>
   *
   * Render `handle` where the grip should be. It works with a mouse, a finger or the keyboard (Space
   * lifts, arrows move, Space drops, Escape puts it back), and tells screen readers where the row is.
   */
  import type { Snippet } from "svelte";
  import { type Held } from "./sortable-list";
  import SortGrip from "./SortGrip.svelte";
  import "./sortable-list.css";

  let {
    items,
    row,
    onChange,
    getId,
    getName,
    label,
    gap = 6,
  }: {
    items: T[];
    /** draws one row: put {@render handle()} where the grip should be */
    row: Snippet<[T, Snippet, number]>;
    onChange: (items: T[]) => void;
    getId: (item: T) => string | number;
    /** what a screen reader calls the row */
    getName: (item: T) => string;
    label: string;
    gap?: number;
  } = $props();

  let held = $state.raw<Held | null>(null);
  let said = $state("");
  let list = $state<HTMLOListElement>();
  let grab = { from: 0, start: 0, y: 0, rows: [] as { top: number; height: number }[] };
  let settle: { index: number; top: number; focus: Element | null } | null = null;

  function lift(from: number, by: Held["by"], y = 0) {
    const rows = [...list!.children].map((el) => ({ top: (el as HTMLElement).offsetTop, height: (el as HTMLElement).offsetHeight }));
    grab = { from, start: y - list!.getBoundingClientRect().top, y, rows };
    held = { from, to: from, shift: 0, room: rows[from].height, by };
    said = `Lifted ${getName(items[from])}. Arrows move it, Space drops it.`;
  }
  /* measured against the list, so it stays right while the page scrolls under it */
  function follow() {
    const { from, start, y, rows } = grab;
    const shift = y - list!.getBoundingClientRect().top - start;
    const top = rows[from].top + shift,
      bottom = top + rows[from].height;
    let to = from;
    rows.forEach((r, i) => {
      const middle = r.top + r.height / 2;
      if (i > from && bottom > middle) to = i;
      if (i < from && top < middle) to = Math.min(to, i);
    });
    held = held && { ...held, shift, to };
  }
  function step(to: number) {
    const { rows, from } = grab;
    if (to < 0 || to >= rows.length) return;
    const edge = to > from ? rows[to].top + rows[to].height - rows[from].height : rows[to].top;
    held = { from, to, shift: edge - rows[from].top, room: rows[from].height, by: "key" };
    said = `Number ${to + 1} of ${rows.length}`;
  }
  function drop(cancel = false) {
    if (!held || !list) return;
    const { from } = held,
      to = cancel ? from : held.to;
    settle = { index: to, top: list!.children[from].getBoundingClientRect().top, focus: document.activeElement };
    held = null;
    said = cancel ? `${getName(items[from])} put back.` : `${getName(items[from])} is now number ${to + 1}.`;
    if (to === from) return;
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  }

  /* after a drop the row glides from where you let go into its place */
  $effect(() => {
    void [items, label, gap, held, said]; /* after any change */
    const s = settle;
    if (!s || held) return;
    settle = null;
    if (s.focus !== document.activeElement) (s.focus as HTMLElement | null)?.focus({ preventScroll: true });
    const el = list!.children[s.index];
    const d = s.top - el.getBoundingClientRect().top;
    if (d && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      el.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 220, easing: "cubic-bezier(.2,.8,.2,1)" });
  });

  /* near the top or bottom of the window, the page scrolls along */
  const dragging = $derived(held?.by === "pointer");
  $effect(() => {
    if (!dragging) return;
    let frame = 0;
    const edge = () => {
      const { y } = grab;
      const v = y < 60 ? y - 60 : y > innerHeight - 60 ? y - innerHeight + 60 : 0;
      if (v) {
        scrollBy(0, v / 6);
        follow();
      }
      frame = requestAnimationFrame(edge);
    };
    frame = requestAnimationFrame(edge);
    return () => cancelAnimationFrame(frame);
  });

  function onKeyDown(e: KeyboardEvent, i: number) {
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (held) drop();
      else lift(i, "key");
    } else if (e.key === "Escape" && held) drop(true);
    else if (d) {
      e.preventDefault();
      if (held) step(held.to + d);
      else list!.querySelectorAll<HTMLElement>(".uv-sort-grip")[(i + d + items.length) % items.length].focus();
    }
  }
  const moved = (i: number) => {
    if (!held) return undefined;
    if (i === held.from) return `translateY(${held.shift}px)`;
    if (i > held.from && i <= held.to) return `translateY(${-held.room - gap}px)`;
    if (i < held.from && i >= held.to) return `translateY(${held.room + gap}px)`;
  };
</script>

<ol bind:this={list} class="uv-sort" aria-label={label} data-held={held?.by} style="position: relative" style:gap={`${gap}px`}>
  {#each items as item, i (getId(item))}{const up = $derived(held?.from === i)}
    <li data-up={up || undefined} style:transform={moved(i)}>
      {#snippet handle()}<SortGrip
          aria-label={`Move ${getName(item)}`}
          aria-pressed={up}
          onpointerdown={(e) => {
            if (e.button || held) return;
            (e.currentTarget as HTMLButtonElement).setPointerCapture(e.pointerId);
            lift(i, "pointer", e.clientY);
          }}
          onpointermove={(e) => {
            if (up && dragging) {
              grab.y = e.clientY;
              follow();
            }
          }}
          onpointerup={() => dragging && drop()}
          onpointercancel={() => dragging && drop(true)}
          onkeydown={(e) => onKeyDown(e, i)}
          onfocusout={() => up && !dragging && drop(true)}
        />{/snippet}{@render row(item, handle, i)}
    </li>{/each}
</ol>
<span role="status" class="uv-sort-say">{said}</span>
