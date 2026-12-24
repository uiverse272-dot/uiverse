<script setup lang="ts">
/**
 * Photo gallery with lightbox. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <PhotoGallery :photos="[{ src: '/dune.jpg', thumb: '/dune-400.jpg', width: 3000, height: 2000, title: 'Dune', alt: 'A tall dune at noon' }]" />
 *
 * `width` and `height` lay the rows out before anything has loaded. In the viewer: arrow keys or a
 * swipe change the photo, wheel, pinch, double tap, + and - zoom, dragging pans, I shows the details
 * and Escape or a pull down closes. The histogram is read from the pixels, so it needs pictures from
 * your own site or a CDN that sends CORS headers, and is left out otherwise.
 */
import { computed, ref, shallowRef } from "vue";
import { calm, EASE, type Photo, ratio, type Text, TEXT } from "./gallery-lightbox";
import { RichText, type Rich } from "./rich";
import { useEffect } from "./effect";
import Lightbox from "./Lightbox.vue";
import "./gallery-lightbox.css";

const {
  photos,
  title,
  rowHeight = 248,
  linkFor,
  text,
} = defineProps<{
  photos: Photo[];
  title?: Rich;
  /** the height rows aim for on a wide page, in pixels */
  rowHeight?: number;
  /** adds a button that copies the address you return */
  linkFor?: (photo: Photo) => string;
  /** any of the words, to translate or reword */
  text?: Partial<Text>;
}>();

const t = computed(() => ({ ...TEXT, ...text }));
const series = ref<string>();
const open = shallowRef<{ at: number; from: HTMLElement }>();
const cells = new Map<Photo, HTMLElement>();
let before = null as Map<Photo, DOMRect> | null;
const all = computed(() => [...new Set(photos.flatMap((p) => p.series ?? []))]);
const shown = computed(() => (series.value ? photos.filter((p) => p.series === series.value) : photos));

function filter(s?: string) {
  before = new Map([...cells].map(([p, el]) => [p, el.getBoundingClientRect()]));
  series.value = s;
}
/* each photo that stays slides from where it was to where it is now */
useEffect(() => {
  const was = before;
  before = null;
  if (!was || calm()) return;
  for (const [p, el] of cells) {
    const a = was.get(p),
      b = el.getBoundingClientRect();
    if (a)
      el.animate(
        {
          transformOrigin: ["0 0", "0 0"],
          transform: [`translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${a.width / b.width}, ${a.height / b.height})`, "none"],
        },
        { duration: 320, easing: EASE },
      );
    else el.animate({ opacity: [0, 1], transform: ["translateY(8px)", "none"] }, { duration: 260, delay: 60, easing: EASE, fill: "backwards" });
  }
}, [series]);
</script>

<template>
  <section class="uv-gal">
    <div v-if="title || $slots.title || all.length" class="uv-gal-top">
      <h2 v-if="title || $slots.title">
        <slot name="title"><RichText :of="title" /></slot>
      </h2>
      <span v-else></span>
      <div v-if="all.length" class="uv-gal-chips" role="group" :aria-label="t.filter">
        <button v-for="s in [undefined, ...all]" :key="s ?? ''" type="button" :aria-pressed="s === series" @click="filter(s)">
          {{ s ?? t.all }}<sup>{{ s ? photos.filter((p) => p.series === s).length : photos.length }}</sup>
        </button>
      </div>
    </div>
    <div class="uv-gal-rows" :data-few="shown.length <= 6 || undefined" :style="{ '--_row': `${rowHeight}px` }">
      <button
        v-for="(p, i) in shown"
        :key="p.src"
        type="button"
        class="uv-gal-cell"
        :style="ratio(p)"
        aria-haspopup="dialog"
        @click="(e) => (open = { at: i, from: e.currentTarget as HTMLButtonElement })"
        :ref="
          (el: any) => {
            if (el) {
              cells.set(p, el!);
            } else {
              cells.delete(p);
            }
          }
        "
      >
        <img :src="p.thumb ?? p.src" :alt="p.alt" loading="lazy" :draggable="false" /><span
          >{{ p.title }}<small v-if="p.place">{{ p.place }}</small></span
        >
      </button>
    </div>
    <Lightbox
      v-if="open"
      :photos="shown"
      :start="open.at"
      :from="open.from"
      :thumb-of="(p) => cells.get(p)!"
      :link-for="linkFor"
      :text="t"
      @close="
        (p) => {
          open = undefined;
          cells.get(p)?.focus({ preventScroll: true });
        }
      "
    />
  </section>
</template>
