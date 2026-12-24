<script lang="ts">
  /**
   * Liquid glass tab bar. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <GlassTabBar items={[{ value: "today", label: "Today", icon: basket }]} value={tab} onChange={(v) => (tab = v)} panelId="page" />
   *
   * Slide the lens with a finger, tap, or use the arrow keys. Put it in a fixed or absolute box over
   * your page. `glass(element)` gives any other element the same rim. Chrome and Edge bend the view
   * behind it, other browsers get frosted glass. An ancestor with opacity or a filter stops both.
   */
  import { onMount, untrack } from "svelte";
  import { glass } from "./glass-tab-bar";
  import RichText from "./RichText.svelte";
  import type { GlassTab } from "./types";
  import "./glass-tab-bar.css";

  let {
    items,
    value,
    onChange,
    label = "Sections",
    panelId,
  }: {
    items: GlassTab[];
    value: string;
    onChange: (value: string) => void;
    /** names the bar for screen readers */
    label?: string;
    /** id of the element with role="tabpanel" that these tabs change */
    panelId?: string;
  } = $props();

  const at = $derived(
    Math.max(
      0,
      items.findIndex((t) => t.value === value),
    ),
  );
  let first = $state(untrack(() => at));
  let held = $state(false);
  let bar = $state<HTMLDivElement>();
  let lens = $state<HTMLSpanElement>();
  let go: (goal: number, held: boolean) => void = null!;
  onMount(() => glass(bar!, { rim: 30, pull: 74, blur: 1.4 }));

  /* a spring, in tabs per second; the lens stretches with its speed */
  $effect(() => {
    let x = first,
      v = 0,
      goal = first,
      lift = 1,
      frame = 0,
      last = 0;
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      v += (285 * (goal - x) - 19.7 * v) * dt;
      x += v * dt;
      const done = matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(goal - x) + Math.abs(v) < 0.005;
      if (done) {
        x = goal;
        v = 0;
      }
      const stretch = Math.min(Math.abs(v) * 0.04, 0.34);
      lens!.style.setProperty("--_at", String(x));
      lens!.style.scale = `${lift + stretch} ${lift - stretch / 2}`;
      frame = done ? 0 : requestAnimationFrame(step);
    };
    go = (to, up) => {
      goal = to;
      lift = up ? 1.1 : 1;
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    return () => cancelAnimationFrame(frame);
  });
  $effect(() => {
    if (!held) go?.(at, false);
  });

  const pick = (i: number) => {
    bar!.querySelectorAll<HTMLElement>("[role=tab]")[i].focus({ preventScroll: true });
    if (i !== at) onChange(items[i].value);
  };
  /* where the finger is, in tabs from the start of the bar */
  const under = (e: PointerEvent) => {
    const r = bar!.getBoundingClientRect(),
      rtl = getComputedStyle(bar!).direction === "rtl";
    const i = ((rtl ? r.right - e.clientX : e.clientX - r.left) - 6) / ((r.width - 12) / items.length) - 0.5;
    return Math.max(0, Math.min(items.length - 1, i));
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const flip = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl" ? -1 : 1,
      n = items.length;
    const to = { ArrowLeft: (at - flip + n) % n, ArrowRight: (at + flip + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to);
  };
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<div
  bind:this={bar}
  class="uv-glass"
  role="tablist"
  aria-label={label}
  style:--_n={items.length}
  onkeydown={onKeyDown}
  onpointerdown={(e) => {
    if (e.button || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    held = true;
    go?.(under(e), true);
  }}
  onpointermove={(e) => held && go?.(under(e), true)}
  onpointerup={(e) => {
    if (held) {
      held = false;
      pick(Math.round(under(e)));
    }
  }}
  onlostpointercapture={() => (held = false)}
>
  <span bind:this={lens} class="uv-glass-lens" role="presentation" style:--_at={first}></span>{#each items as t, i (t.value)}<button
      type="button"
      role="tab"
      aria-selected={i === at}
      aria-controls={panelId}
      tabindex={i === at ? 0 : -1}
      onclick={() => pick(i)}
    >
      <RichText of={t.icon} /><span>{t.label}</span>
    </button>{/each}
</div>
