<script setup lang="ts">
import { useTemplateRef } from "vue";
import { calm, type Photo, ratio } from "./gallery-lightbox";
import { useEffect } from "./effect";
import "./gallery-lightbox.css";

const { photos, index, label, onPick } = defineProps<{ photos: Photo[]; index: number; label: string; onPick: (k: number) => void }>();

const strip = useTemplateRef<HTMLDivElement>("strip");
let first = true;
useEffect(() => {
  const el = strip.value!,
    now = el.children[index] as HTMLElement;
  el.scrollTo({ left: now.offsetLeft - (el.clientWidth - now.offsetWidth) / 2, behavior: first || calm() ? "instant" : "smooth" });
  first = false;
  if (el.contains(document.activeElement)) now.focus({ preventScroll: true });
}, [() => index]);
</script>

<template>
  <div class="uv-gal-strip" ref="strip" role="group" :aria-label="label">
    <button
      v-for="(p, k) in photos"
      :key="p.src"
      type="button"
      :aria-label="p.title"
      :aria-current="k === index"
      :tabindex="k === index ? 0 : -1"
      :style="ratio(p)"
      @click="onPick(k)"
    >
      <img :src="p.thumb ?? p.src" alt="" loading="lazy" :draggable="false" />
    </button>
  </div>
</template>
