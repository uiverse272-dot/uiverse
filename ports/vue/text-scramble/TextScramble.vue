<script setup lang="ts">
/**
 * Text scramble. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <h1><TextScramble text="Design at the speed of thought." /></h1>
 *
 * A line decodes from noise, left to right, when it comes into view, when `text` changes and again on hover. The page is
 * served with the finished words and screen readers only ever get those. Use a monospace font, so nothing shifts about.
 */
import { useTemplateRef } from "vue";
import { NOISE } from "./text-scramble";
import { useEffect } from "./effect";
import "./text-scramble.css";

defineOptions({ inheritAttrs: false });
const {
  text,
  delay = 0,
  hover = true,
  glyphs = NOISE,
} = defineProps<{
  text: string;
  /** Milliseconds to wait before the first run. */
  delay?: number;
  /** Scramble again when the pointer arrives. */
  hover?: boolean;
  glyphs?: string;
}>();

const root = useTemplateRef<HTMLSpanElement>("root");
const line = useTemplateRef<HTMLSpanElement>("line");

useEffect(() => {
  const el = root.value,
    out = line.value;
  if (!el || !out) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)"),
    chars = [...text],
    noise = [...glyphs];
  let raf = 0,
    timer = 0;

  const run = () => {
    cancelAnimationFrame(raf);
    if (calm.matches || !noise.length) {
      out.textContent = text;
      return;
    }
    /* each letter waits, shows noise for a while, then settles; counted in sixtieths of a second */
    const plan = chars.map((c, i) => ({ c, start: i * 1.2 + Math.random() * 6, end: i * 1.6 + 12 + Math.random() * 14, g: "" }));
    const began = performance.now();
    let last = -1;
    const tick = (now: number) => {
      const frame = Math.floor(Math.max(0, now - began) / (1000 / 60));
      if (frame !== last) {
        last = frame;
        let still = 0;
        out.replaceChildren(
          ...plan.map((p) => {
            if (frame >= p.end || !p.c.trim()) {
              still += +(frame >= p.end);
              return p.c;
            }
            const s = document.createElement("i");
            if (frame < p.start) s.textContent = "·";
            else {
              if (!p.g || Math.random() < 0.28) p.g = noise[Math.floor(Math.random() * noise.length)];
              s.textContent = p.g;
              if (frame > p.end - 4) s.className = "uv-scr-hot";
            }
            return s;
          }),
        );
        if (still === plan.length) {
          out.textContent = text;
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };

  const view = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    view.disconnect();
    timer = window.setTimeout(run, delay);
  });
  view.observe(el);
  const again = (e: PointerEvent) => {
    if (e.pointerType === "mouse") run();
  };
  if (hover) el.addEventListener("pointerenter", again);
  return () => {
    view.disconnect();
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    el.removeEventListener("pointerenter", again);
    out.textContent = text;
  };
}, [() => text, () => delay, () => hover, () => glyphs]);
</script>

<template>
  <span ref="root" class="uv-scr" v-bind="$attrs"
    ><span class="uv-scr-sr">{{ text }}</span
    ><span ref="line" aria-hidden="true">{{ text }}</span></span
  >
</template>
