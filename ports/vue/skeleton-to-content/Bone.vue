<script setup lang="ts">
import { inject } from "vue";
import "./skeleton-to-content.css";

const {
  as: Tag = "span",
  lines,
  clamp,
  width,
  delay = 0,
} = defineProps<{
  /** "span" is allowed inside headings and paragraphs; use "div" around block content */
  as?: "span" | "div";
  /** room for this many lines of text */
  lines?: number;
  /** cut longer text at `lines`, so it cannot push anything down */
  clamp?: boolean;
  /** width of the grey bar only, for example "120px" */
  width?: string;
  /** ms to wait before showing, so pieces arrive one after another */
  delay?: number;
  /** for the box itself: a height, a width, a border radius */
}>();

const loading = inject<() => boolean>("uv-skeleton", () => false);
</script>

<template>
  <component :is="Tag" class="uv-bone" :data-loading="loading() || undefined" :style="{ '--_n': lines, '--_w': width, '--_d': `${delay}ms` }"
    ><component :is="Tag" class="uv-bone-real" :data-clamp="(clamp && !!lines) || undefined"><slot /></component
    ><span class="uv-bone-cover" :data-lines="lines" aria-hidden="true"><i v-for="(_, i) in lines ?? 1" :key="i"></i></span
  ></component>
</template>
