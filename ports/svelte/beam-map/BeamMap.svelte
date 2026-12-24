<script lang="ts">
  /**
   * Connection beams. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <BeamMap hub={{ id: "api", name: "Your app", icon }} nodes={[{ id: "crm", name: "CRM", icon, side: "in" }, …]} />
   *
   * Shows how things talk to each other: light runs from each source, through the middle and out the other side. Drag a
   * piece (or focus it and use the arrow keys) and its lines follow; press one to switch it off and its traffic stops.
   */
  import { onMount } from "svelte";
  import { clamp, COLORS, PACE } from "./beam-map";
  import RichText from "./RichText.svelte";
  import type { BeamMapProps, BeamNode } from "./types";
  import "./beam-map.css";

  let { label = "How everything connects", hub, nodes, off, onToggle, class: className = "", ...rest }: BeamMapProps = $props();

  let board = $state<HTMLDivElement>();
  let held: { id: string; x: number; y: number; far: number } | null = null;
  let dragged = false;
  let size = $state.raw({ w: 0, h: 0, rtl: false });
  let own = $state.raw<string[]>([]);
  let moved = $state.raw<Record<string, { x: number; y: number }>>({});
  const dark = $derived(off ?? own);

  onMount(() => {
    const el = board;
    if (!el) return;
    const box = new ResizeObserver(() => (size = { w: el.clientWidth, h: el.clientHeight, rtl: getComputedStyle(el).direction === "rtl" }));
    box.observe(el);
    return () => box.disconnect();
  });

  const spot = (n: BeamNode) => {
    const side = nodes.filter((m) => m.side === n.side);
    return moved[n.id] ?? { x: n.x ?? (n.side === "in" ? 0.14 : 0.86), y: n.y ?? (side.indexOf(n) + 0.5) / side.length };
  };
  const middle = $derived(moved[hub.id] ?? { x: 0.5, y: 0.5 });
  const feeding = $derived(nodes.some((n) => n.side === "in" && !dark.includes(n.id)));

  function move(id: string, from: { x: number; y: number }, dx: number, dy: number) {
    if (!size.w) return;
    const mx = Math.min(0.5, 48 / size.w),
      top = Math.min(0.5, 44 / size.h),
      low = Math.min(0.5, 62 / size.h);
    moved = ((m) => {
      const at = m[id] ?? from;
      return { ...m, [id]: { x: clamp(at.x + dx, mx, 1 - mx), y: clamp(at.y + dy, top, 1 - low) } };
    })(moved);
  }
  function press(id: string, button: HTMLElement) {
    /* the click that ends a drag is not a press */
    if (dragged) {
      dragged = false;
      return;
    }
    if (id === hub.id) {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) button.animate({ scale: [1, 1.08, 1] }, 300);
      return;
    }
    const on = dark.includes(id);
    if (!off) own = on ? own.filter((x) => x !== id) : [...own, id];
    onToggle?.(id, on);
  }

  const wire = (n: BeamNode) => {
    const px = (p: { x: number; y: number }) => [(size.rtl ? 1 - p.x : p.x) * size.w, p.y * size.h];
    const [a, b] = n.side === "in" ? [px(spot(n)), px(middle)] : [px(middle), px(spot(n))],
      m = (a[0] + b[0]) / 2;
    return `M${a[0]} ${a[1]}C${m} ${a[1]} ${m} ${b[1]} ${b[0]} ${b[1]}`;
  };
</script>

{#snippet piece(n: Pick<BeamNode, "id" | "name" | "icon">, at: { x: number; y: number }, middleOne: boolean)}<!-- svelte-ignore a11y_no_static_element_interactions --><div
    class="uv-beam-node"
    data-hub={middleOne || undefined}
    style:inset-inline-start={`${at.x * 100}%`}
    style:inset-block-start={`${at.y * 100}%`}
    onpointerdown={(e: PointerEvent) => {
      if (!e.button) {
        dragged = false;
        held = { id: n.id, x: e.clientX, y: e.clientY, far: 0 };
      }
    }}
    onpointermove={(e: PointerEvent) => {
      const h = held;
      if (h?.id !== n.id) return;
      const dx = e.clientX - h.x,
        dy = e.clientY - h.y,
        far = h.far + Math.hypot(dx, dy);
      held = { id: n.id, x: e.clientX, y: e.clientY, far };
      if (far < 5) return;
      if (!dragged) {
        dragged = true;
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
      }
      move(n.id, at, (size.rtl ? -dx : dx) / size.w, dy / size.h);
    }}
    onpointerup={() => {
      held = null;
      if (dragged)
        setTimeout(() => {
          dragged = false;
        });
    }}
    onpointercancel={() => {
      held = null;
      dragged = false;
    }}
    onkeydown={(e: KeyboardEvent) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault();
      move(n.id, at, (size.rtl ? -d[0] : d[0]) * 0.02, d[1] * 0.02);
    }}
  >
    <button type="button" aria-pressed={middleOne ? undefined : !dark.includes(n.id)} onclick={(e) => press(n.id, e.currentTarget)}>
      <RichText of={n.icon} /><span>{n.name}</span>
    </button>
  </div>{/snippet}

<div bind:this={board} role="group" aria-label={label} class={`uv-beam ${className}`} {...rest}>
  <svg class="uv-beam-wires" aria-hidden="true">
    {#if size.w > 0}{#each nodes as n, i (n.id)}<g
          data-cut={dark.includes(n.id) || (n.side === "out" && !feeding) || undefined}
          style:--_c={n.color ?? COLORS[i % COLORS.length]}
          style:--_t={`${PACE[i % PACE.length]}s`}
          style:--_d={`${-i * 0.7}s`}
        >
          <path d={wire(n)} pathLength={100} /><path d={wire(n)} pathLength={100} />
        </g>{/each}{/if}
  </svg>{#each nodes as n}{@render piece(n, spot(n), false)}{/each}{@render piece(hub, middle, true)}
</div>
