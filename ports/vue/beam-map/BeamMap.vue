<script setup lang="ts">
/**
 * Connection beams. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <BeamMap :hub="{ id: 'api', name: 'Your app', icon }" :nodes="[{ id: 'crm', name: 'CRM', icon, side: 'in' }, …]" />
 *
 * Shows how things talk to each other: light runs from each source, through the middle and out the other side. Drag a
 * piece (or focus it and use the arrow keys) and its lines follow; press one to switch it off and its traffic stops.
 */
import { computed, h, shallowRef, useTemplateRef } from "vue";
import { clamp, COLORS, PACE } from "./beam-map";
import { RichText } from "./rich";
import type { BeamNode } from "./types";
import { useEffect } from "./effect";
import "./beam-map.css";

defineOptions({ inheritAttrs: false });
const {
  label = "How everything connects",
  hub,
  nodes,
  off,
  onToggle,
} = defineProps<{
  label?: string;
  hub: Pick<BeamNode, "id" | "name" | "icon">;
  nodes: BeamNode[];
  /** Ids that are switched off. Leave it out and the map keeps track itself. */
  off?: string[];
  onToggle?: (id: string, on: boolean) => void;
}>();

const board = useTemplateRef<HTMLDivElement>("board");
let held: { id: string; x: number; y: number; far: number } | null = null;
let dragged = false;
const size = shallowRef({ w: 0, h: 0, rtl: false });
const own = shallowRef<string[]>([]);
const moved = shallowRef<Record<string, { x: number; y: number }>>({});
const dark = computed(() => off ?? own.value);

useEffect(() => {
  const el = board.value;
  if (!el) return;
  const box = new ResizeObserver(() => (size.value = { w: el.clientWidth, h: el.clientHeight, rtl: getComputedStyle(el).direction === "rtl" }));
  box.observe(el);
  return () => box.disconnect();
});

const spot = (n: BeamNode) => {
  const side = nodes.filter((m) => m.side === n.side);
  return moved.value[n.id] ?? { x: n.x ?? (n.side === "in" ? 0.14 : 0.86), y: n.y ?? (side.indexOf(n) + 0.5) / side.length };
};
const middle = computed(() => moved.value[hub.id] ?? { x: 0.5, y: 0.5 });
const feeding = computed(() => nodes.some((n) => n.side === "in" && !dark.value.includes(n.id)));

function move(id: string, from: { x: number; y: number }, dx: number, dy: number) {
  if (!size.value.w) return;
  const mx = Math.min(0.5, 48 / size.value.w),
    top = Math.min(0.5, 44 / size.value.h),
    low = Math.min(0.5, 62 / size.value.h);
  moved.value = ((m) => {
    const at = m[id] ?? from;
    return { ...m, [id]: { x: clamp(at.x + dx, mx, 1 - mx), y: clamp(at.y + dy, top, 1 - low) } };
  })(moved.value);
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
  const on = dark.value.includes(id);
  if (!off) own.value = on ? own.value.filter((x) => x !== id) : [...own.value, id];
  onToggle?.(id, on);
}

const wire = (n: BeamNode) => {
  const px = (p: { x: number; y: number }) => [(size.value.rtl ? 1 - p.x : p.x) * size.value.w, p.y * size.value.h];
  const [a, b] = n.side === "in" ? [px(spot(n)), px(middle.value)] : [px(middle.value), px(spot(n))],
    m = (a[0] + b[0]) / 2;
  return `M${a[0]} ${a[1]}C${m} ${a[1]} ${m} ${b[1]} ${b[0]} ${b[1]}`;
};
const piece = (n: Pick<BeamNode, "id" | "name" | "icon">, at: { x: number; y: number }, middleOne: boolean) =>
  h(
    "div",
    {
      key: n.id,
      class: "uv-beam-node",
      "data-hub": middleOne || undefined,
      style: { insetInlineStart: `${at.x * 100}%`, insetBlockStart: `${at.y * 100}%` },
      onPointerdown: (e: PointerEvent) => {
        if (!e.button) {
          dragged = false;
          held = { id: n.id, x: e.clientX, y: e.clientY, far: 0 };
        }
      },
      onPointermove: (e: PointerEvent) => {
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
        move(n.id, at, (size.value.rtl ? -dx : dx) / size.value.w, dy / size.value.h);
      },
      onPointerup: () => {
        held = null;
        if (dragged)
          setTimeout(() => {
            dragged = false;
          });
      },
      onPointercancel: () => {
        held = null;
        dragged = false;
      },
      onKeydown: (e: KeyboardEvent) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!d) return;
        e.preventDefault();
        move(n.id, at, (size.value.rtl ? -d[0] : d[0]) * 0.02, d[1] * 0.02);
      },
    },
    [
      h(
        "button",
        {
          type: "button",
          "aria-pressed": middleOne ? undefined : !dark.value.includes(n.id),
          onClick: (e: MouseEvent) => press(n.id, e.currentTarget as HTMLButtonElement),
        },
        [h(RichText, { of: n.icon }), h("span", [n.name])],
      ),
    ],
  );
</script>

<template>
  <div ref="board" role="group" :aria-label="label" class="uv-beam" v-bind="$attrs">
    <svg class="uv-beam-wires" aria-hidden="true">
      <template v-if="size.w > 0">
        <g
          v-for="(n, i) in nodes"
          :key="n.id"
          :data-cut="dark.includes(n.id) || (n.side === 'out' && !feeding) || undefined"
          :style="{ '--_c': n.color ?? COLORS[i % COLORS.length], '--_t': `${PACE[i % PACE.length]}s`, '--_d': `${-i * 0.7}s` }"
        >
          <path :d="wire(n)" :pathLength="100" />
          <path :d="wire(n)" :pathLength="100" />
        </g>
      </template></svg
    ><RichText v-for="n in nodes" :of="() => piece(n, spot(n), false)" /><RichText :of="() => piece(hub, middle, true)" />
  </div>
</template>
