<script lang="ts" generics="T">
  /**
   * Snapping carousel. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <Carousel items={photos} label="Places to stay" autoplay={4200}>
   *     {#snippet slide(photo)}<img src={photo.src} alt={photo.alt} />{/snippet}
   *   </Carousel>
   *
   * Built on native scroll snapping, so swipes and trackpads feel right; a mouse can drag it too.
   * Every slide gets two CSS variables as it passes: --x (-1 … 1 across the view) and --far (0 in the
   * middle, 1 at the side), so layers inside it can drift. Autoplay stops at the first touch.
   */
  import type { Snippet } from "svelte";
  import { onMount } from "svelte";
  import "./snap-carousel.css";

  let {
    items,
    slide,
    label,
    autoplay = 0,
  }: {
    items: T[];
    /** draws one item */
    slide: Snippet<[T, number]>;
    label: string;
    /** milliseconds per slide; 0 is off */ autoplay?: number;
  } = $props();

  const last = $derived(items.length - 1);
  let track = $state<HTMLDivElement>();
  let at = $state(0);
  let still = $state(true);
  onMount(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)"),
      tell = () => (still = m.matches);
    tell();
    m.addEventListener("change", tell);
    return () => m.removeEventListener("change", tell);
  });
  let asked = $state<boolean | null>(null);
  const playing = $derived(asked ?? (autoplay > 0 && !still));
  const pause = () => (asked = false);

  /* how far each slide's middle is from the view's, in pixels */
  const offset = (el: Element) => {
    const t = track!.getBoundingClientRect(),
      r = el.getBoundingClientRect();
    return r.left + r.width / 2 - (t.left + t.width / 2);
  };
  function go(i: number) {
    const el = track!.children[Math.max(0, Math.min(last, i))];
    track!.scrollBy({ left: offset(el), behavior: still ? "auto" : "smooth" });
  }
  /* for the effect below: it runs only when this really changes */
  const itemsLength = $derived(items.length);

  $effect(() => {
    void [still, itemsLength];
    const el = track!;
    let frame = 0;
    const paint = () => {
      let best = 0,
        near = Infinity;
      [...el.children].forEach((s, i) => {
        const d = offset(s) / (s as HTMLElement).offsetWidth;
        (s as HTMLElement).style.setProperty("--x", still ? "0" : Math.max(-1, Math.min(1, d)).toFixed(3));
        (s as HTMLElement).style.setProperty("--far", Math.min(1, Math.abs(d)).toFixed(3));
        if (Math.abs(d) < near) {
          near = Math.abs(d);
          best = i;
        }
      });
      at = best;
    };
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };
    later();
    const size = new ResizeObserver(later);
    size.observe(el);
    el.addEventListener("scroll", later, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      el.removeEventListener("scroll", later);
    };
  });

  $effect(() => {
    void [at, last];
    if (!playing) return;
    const id = setTimeout(() => {
      if (document.hidden) return;
      const el = track!.children[at === last ? 0 : at + 1];
      track!.scrollBy({ left: offset(el), behavior: "smooth" });
    }, autoplay || 4000);
    return () => clearTimeout(id);
  });

  /* touch scrolls natively; a mouse needs a hand */
  function drag(e: PointerEvent) {
    pause();
    if (e.pointerType !== "mouse" || e.button) return;
    const el = track!,
      x0 = e.clientX,
      s0 = el.scrollLeft;
    let v = 0,
      x = x0;
    el.dataset.drag = "";
    const move = (m: PointerEvent) => {
      v = m.clientX - x;
      x = m.clientX;
      el.scrollLeft = s0 - (x - x0);
    };
    const up = () => {
      removeEventListener("pointermove", move);
      const near = [...el.children].map(offset).reduce((b, d, i, all) => (Math.abs(d) < Math.abs(all[b]) ? i : b), 0);
      /* a flick goes one further, the way the hand was moving */
      const forward = -Math.sign(v) * (getComputedStyle(el).direction === "rtl" ? -1 : 1);
      const next = Math.abs(v) > 4 && near === at ? at + forward : near;
      go(next);
      setTimeout(() => delete el.dataset.drag, still ? 0 : 420);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up, { once: true });
  }

  const step = (by: number) => {
    pause();
    go(at + by);
  };
</script>

<div class="uv-car" role="region" aria-roledescription="carousel" aria-label={label}>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
  <div
    bind:this={track}
    class="uv-car-track"
    tabindex={0}
    aria-label={label}
    role="group"
    onpointerdown={drag}
    onwheel={pause}
    ondragstart={(e) => e.preventDefault()}
    onkeydown={(e) => {
      const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!by) return;
      e.preventDefault();
      step(getComputedStyle(e.currentTarget).direction === "rtl" ? -by : by);
    }}
  >
    {#each items as item, i}<div class="uv-car-slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}`}>
        {@render slide(item, i)}
      </div>{/each}
  </div>
  <div class="uv-car-nav">
    <button type="button" aria-label="Previous" disabled={at === 0} onclick={() => step(-1)}>
      <svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6" /></svg>
    </button>
    <div class="uv-car-dots">
      {#each items as _, i}<button
          type="button"
          aria-label={`Slide ${i + 1}`}
          aria-current={i === at || undefined}
          onclick={() => {
            pause();
            go(i);
          }}
        ></button>{/each}
    </div>
    <button type="button" aria-label="Next" disabled={at === last} onclick={() => step(1)}>
      <svg viewBox="0 0 24 24"><path d="m10 6 6 6-6 6" /></svg>
    </button>{#if autoplay}<button type="button" aria-label={playing ? "Pause autoplay" : "Start autoplay"} onclick={() => (asked = !playing)}>
        <svg viewBox="0 0 24 24"><path d={playing ? "M9 6v12M15 6v12" : "m9 6 9 6-9 6Z"} /></svg>
      </button>{/if}
  </div>
</div>
