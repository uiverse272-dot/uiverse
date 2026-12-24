<script setup lang="ts">
/**
 * ASCII globe. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <AsciiGlobe label="A turning globe" />
 *
 * A lit sphere drawn as text, with drifting continents. Drag to spin it; it settles back to its own pace. It scales to
 * its container and takes its colours from `sea` and `land`. Pass your own `isLand` for a different world.
 */
import { computed, useTemplateRef } from "vue";
import { islands, LIGHT, SHADE } from "./ascii-globe";
import { useEffect } from "./effect";
import "./ascii-globe.css";

defineOptions({ inheritAttrs: false });
const {
  label = "A turning globe drawn in characters",
  sea = "#7dd3fc",
  land = "#a7f3d0",
  columns = 64,
  speed = 0.72,
  isLand = islands,
} = defineProps<{
  /** What a screen reader hears. */
  label?: string;
  sea?: string;
  land?: string;
  /** Characters across, 24 to 120. More is finer and slower. */
  columns?: number;
  /** Radians per second. 0 stops the drift; dragging still works. */
  speed?: number;
  /** Whether a point is land. Latitude runs -π/2 to π/2, longitude goes round and round. Keep it outside your component. */
  isLand?: (latitude: number, longitude: number) => boolean;
}>();

const root = useTemplateRef<HTMLDivElement>("root");
let turn = 0;
const across = computed(() => Math.max(24, Math.min(120, Math.round(columns))));

useEffect(() => {
  const el = root.value;
  const [water, ground] = el ? el.querySelectorAll("pre") : [];
  if (!el || !water || !ground) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const down = Math.round(across.value * 0.72);
  let raf = 0,
    last = 0,
    seen = false,
    pace = speed,
    grab: { x: number; from: number; id: number } | null = null;

  const draw = () => {
    let a = "",
      b = "";
    for (let j = 0; j < down; j++) {
      for (let i = 0; i < across.value; i++) {
        const x = (i / across.value) * 2 - 1,
          y = (j / down) * 2 - 1,
          r = x * x + y * y;
        if (r > 1) {
          a += " ";
          b += " ";
          continue;
        }
        const z = Math.sqrt(1 - r),
          lit = Math.max(0, x * LIGHT[0] - y * LIGHT[1] + z * LIGHT[2]);
        const dry = isLand(Math.asin(-y), Math.atan2(x, z) + turn);
        const ch = SHADE[Math.min(SHADE.length - 1, Math.floor((dry ? 0.35 + lit * 0.65 : lit * 0.7) * SHADE.length))];
        a += dry ? " " : ch;
        b += dry ? ch : " ";
      }
      a += "\n";
      b += "\n";
    }
    water.textContent = a;
    ground.textContent = b;
  };
  const run = (now: number) => {
    const dt = last ? Math.min(0.05, Math.max(0, now - last) / 1000) : 0;
    last = now;
    if (!grab) {
      turn += pace * dt;
      pace += (speed - pace) * (1 - Math.pow(0.98, dt * 60));
    }
    draw();
    const moving = !calm.matches && (speed !== 0 || Math.abs(pace) > 0.01);
    raf = seen && moving ? requestAnimationFrame(run) : 0;
  };
  const wake = () => {
    if (!raf && seen) {
      last = 0;
      raf = requestAnimationFrame(run);
    }
  };

  const press = (e: PointerEvent) => {
    if (e.button) return;
    grab = { x: e.clientX, from: turn, id: e.pointerId };
    pace = 0;
    el.setPointerCapture(e.pointerId);
  };
  let moved = 0;
  const drag = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return;
    const next = grab.from + (grab.x - e.clientX) * 0.012,
      dt = Math.max(0.008, (e.timeStamp - moved) / 1000);
    pace = Math.max(-12, Math.min(12, (next - turn) / dt));
    moved = e.timeStamp;
    turn = next;
    if (raf) return;
    if (calm.matches) draw();
    else wake();
  };
  const drop = (e: PointerEvent) => {
    if (e.pointerId !== grab?.id) return;
    /* held still before letting go: no throw */
    if (e.timeStamp - moved > 80) pace = 0;
    grab = null;
    if (!calm.matches) wake();
  };

  const view = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    wake();
  });
  draw();
  view.observe(el);
  calm.addEventListener("change", wake);
  el.addEventListener("pointerdown", press);
  el.addEventListener("pointermove", drag);
  el.addEventListener("pointerup", drop);
  el.addEventListener("pointercancel", drop);
  return () => {
    cancelAnimationFrame(raf);
    view.disconnect();
    calm.removeEventListener("change", wake);
    el.removeEventListener("pointerdown", press);
    el.removeEventListener("pointermove", drag);
    el.removeEventListener("pointerup", drop);
    el.removeEventListener("pointercancel", drop);
  };
}, [across, () => speed, () => isLand]);
</script>

<template>
  <div ref="root" role="img" :aria-label="label" class="uv-aglb" :style="{ '--_n': across, '--_sea': sea, '--_land': land }" v-bind="$attrs">
    <div aria-hidden="true">
      <pre></pre>
      <pre></pre>
    </div>
  </div>
</template>
