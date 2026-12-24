<script setup lang="ts" generic="T">
/**
 * Snapping carousel. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Carousel :items="photos" label="Places to stay" :autoplay="4200">
 *     <template #default="{ item }"><img :src="item.src" :alt="item.alt" /></template>
 *   </Carousel>
 *
 * Built on native scroll snapping, so swipes and trackpads feel right; a mouse can drag it too.
 * Every slide gets two CSS variables as it passes: --x (-1 … 1 across the view) and --far (0 in the
 * middle, 1 at the side), so layers inside it can drift. Autoplay stops at the first touch.
 */
import { computed, ref, useTemplateRef } from "vue";
import { useEffect } from "./effect";
import "./snap-carousel.css";

const { items, label, autoplay = 0 } = defineProps<{ items: T[]; label: string; /** milliseconds per slide; 0 is off */ autoplay?: number }>();

const last = computed(() => items.length - 1);
const track = useTemplateRef<HTMLDivElement>("track");
const at = ref(0);
const still = ref(true);
useEffect(() => {
  const m = matchMedia("(prefers-reduced-motion: reduce)"),
    tell = () => (still.value = m.matches);
  tell();
  m.addEventListener("change", tell);
  return () => m.removeEventListener("change", tell);
});
const asked = ref<boolean | null>(null);
const playing = computed(() => asked.value ?? (autoplay > 0 && !still.value));
const pause = () => (asked.value = false);

/* how far each slide's middle is from the view's, in pixels */
const offset = (el: Element) => {
  const t = track.value!.getBoundingClientRect(),
    r = el.getBoundingClientRect();
  return r.left + r.width / 2 - (t.left + t.width / 2);
};
function go(i: number) {
  const el = track.value!.children[Math.max(0, Math.min(last.value, i))];
  track.value!.scrollBy({ left: offset(el), behavior: still.value ? "auto" : "smooth" });
}

useEffect(() => {
  const el = track.value!;
  let frame = 0;
  const paint = () => {
    let best = 0,
      near = Infinity;
    [...el.children].forEach((s, i) => {
      const d = offset(s) / (s as HTMLElement).offsetWidth;
      (s as HTMLElement).style.setProperty("--x", still.value ? "0" : Math.max(-1, Math.min(1, d)).toFixed(3));
      (s as HTMLElement).style.setProperty("--far", Math.min(1, Math.abs(d)).toFixed(3));
      if (Math.abs(d) < near) {
        near = Math.abs(d);
        best = i;
      }
    });
    at.value = best;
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
}, [still, () => items.length]);

useEffect(() => {
  if (!playing.value) return;
  const id = setTimeout(() => {
    if (document.hidden) return;
    const el = track.value!.children[at.value === last.value ? 0 : at.value + 1];
    track.value!.scrollBy({ left: offset(el), behavior: "smooth" });
  }, autoplay || 4000);
  return () => clearTimeout(id);
}, [playing, at, last, () => autoplay]);

/* touch scrolls natively; a mouse needs a hand */
function drag(e: PointerEvent) {
  pause();
  if (e.pointerType !== "mouse" || e.button) return;
  const el = track.value!,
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
    const next = Math.abs(v) > 4 && near === at.value ? at.value + forward : near;
    go(next);
    setTimeout(() => delete el.dataset.drag, still.value ? 0 : 420);
  };
  addEventListener("pointermove", move);
  addEventListener("pointerup", up, { once: true });
}

const step = (by: number) => {
  pause();
  go(at.value + by);
};

const onKeydown = (e: KeyboardEvent) => {
  const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!by) return;
  e.preventDefault();
  step(getComputedStyle(e.currentTarget as HTMLDivElement).direction === "rtl" ? -by : by);
};
</script>

<template>
  <div class="uv-car" role="region" aria-roledescription="carousel" :aria-label="label">
    <div
      ref="track"
      class="uv-car-track"
      :tabindex="0"
      :aria-label="label"
      role="group"
      @pointerdown="drag"
      @wheel="pause"
      @dragstart="(e) => e.preventDefault()"
      @keydown="onKeydown"
    >
      <div
        v-for="(item, i) in items"
        :key="i"
        class="uv-car-slide"
        role="group"
        aria-roledescription="slide"
        :aria-label="`${i + 1} of ${items.length}`"
      >
        <slot :item="item" :index="i" />
      </div>
    </div>
    <div class="uv-car-nav">
      <button type="button" aria-label="Previous" :disabled="at === 0" @click="step(-1)">
        <svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6" /></svg>
      </button>
      <div class="uv-car-dots">
        <button
          v-for="(_, i) in items"
          :key="i"
          type="button"
          :aria-label="`Slide ${i + 1}`"
          :aria-current="i === at || undefined"
          @click="
            () => {
              pause();
              go(i);
            }
          "
        ></button>
      </div>
      <button type="button" aria-label="Next" :disabled="at === last" @click="step(1)">
        <svg viewBox="0 0 24 24"><path d="m10 6 6 6-6 6" /></svg></button
      ><button v-if="autoplay" type="button" :aria-label="playing ? 'Pause autoplay' : 'Start autoplay'" @click="asked = !playing">
        <svg viewBox="0 0 24 24"><path :d="playing ? 'M9 6v12M15 6v12' : 'm9 6 9 6-9 6Z'" /></svg>
      </button>
    </div>
  </div>
</template>
