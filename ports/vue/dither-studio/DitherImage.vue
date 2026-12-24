<script setup lang="ts">
/**
 * Dither and halftone studio. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <DitherImage src="/hero.jpg" alt="Our workshop" method="dots" :colors="['#ffd9b8', '#c22a1f']" :style="{ height: 420 }" />
 *   <DitherStudio />   the same picture with controls, for trying looks or letting people use their own photo
 *
 * Redraws any picture as dots, print screens or typed characters in two inks. Nothing is uploaded. A picture on another
 * site must allow CORS; if it can't be read, the plain picture is shown instead. Colours: any CSS colour except a `var()`.
 */
import { computed, shallowRef, useTemplateRef } from "vue";
import { BLUEPRINT, type DitherMethod, type Painter, print } from "./dither-studio";
import type { DitherImageProps } from "./types";
import { useEffect } from "./effect";
import "./dither-studio.css";

defineOptions({ inheritAttrs: false });
const {
  src,
  alt,
  method = "scatter",
  size = 2,
  contrast = 108,
  colors = BLUEPRINT,
  onError,
} = defineProps<{
  /** A picture address, a file, or a function that paints one. Keep a function outside your component. */
  src: string | Blob | Painter;
  alt: string;
  method?: DitherMethod;
  /** Size of a dot in pixels, 2 to 14. */
  size?: number;
  /** 100 leaves the picture as it is. */
  contrast?: number;
  /** Paper, then ink. An ink lighter than its paper prints as a negative, so dark themes look right. */
  colors?: [string, string];
  /** The picture could not be read. */
  onError?: () => void;
}>();

const own = useTemplateRef<HTMLCanvasElement>("own");
const read = shallowRef<{ src: DitherImageProps["src"]; paint: Painter | null }>();
const made = computed(() => colors);
const paper = computed(() => made.value[0]);
const ink = computed(() => made.value[1]);
const paint = computed(() => (typeof src === "function" ? src : read.value?.paint));
const plain = computed(() => typeof src === "string" && read.value?.src === src && !read.value.paint);

useEffect(() => {
  if (typeof src === "function") return;
  let gone = false;
  const img = new Image(),
    url = typeof src === "string" ? src : URL.createObjectURL(src);
  img.crossOrigin = "anonymous";
  img.src = url;
  img
    .decode()
    .then(() => {
      const { naturalWidth: iw, naturalHeight: ih } = img;
      if (!gone)
        read.value = {
          src,
          paint: (g, w, h) => {
            const k = Math.max(w / iw, h / ih);
            g.drawImage(img, (w - iw * k) / 2, (h - ih * k) / 2, iw * k, ih * k);
          },
        };
    })
    .catch(() => {
      if (gone) return;
      /* a file that isn't a picture leaves the last picture up; an address falls back to a plain img */
      if (typeof src === "string") read.value = { src, paint: null };
      onError?.();
    })
    .finally(() => {
      if (typeof src !== "string") URL.revokeObjectURL(url);
    });
  return () => {
    gone = true;
  };
}, [() => src]);

useEffect(() => {
  const canvas = own.value;
  if (!canvas || !paint.value) return;
  let raf = 0;
  const draw = () => {
    raf = 0;
    print(canvas, paint.value!, { method, size, contrast, paper: paper.value, ink: ink.value });
  };
  const later = () => {
    raf ||= requestAnimationFrame(draw);
  };
  const box = new ResizeObserver(later);
  box.observe(canvas);
  return () => {
    cancelAnimationFrame(raf);
    box.disconnect();
  };
}, [paint, () => method, () => size, () => contrast, paper, ink, plain]);
</script>

<template>
  <div class="uv-dith" v-bind="$attrs">
    <img v-if="plain" :src="src as string" :alt="alt" /><canvas v-else ref="own" role="img" :aria-label="alt"></canvas>
  </div>
</template>
