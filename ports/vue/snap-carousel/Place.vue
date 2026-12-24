<script setup lang="ts">
import { drift } from "./snap-carousel";
import { RichText, type Rich } from "./rich";
import "./snap-carousel.css";

const { name, note, sky, far, mid, near } = defineProps<{ name: string; note: string; sky: string; far?: Rich; mid?: Rich; near?: Rich }>();
</script>

<template>
  <figure style="position: relative; height: 380px; margin: 0; overflow: hidden; border-radius: 6px">
    <svg
      viewBox="0 0 600 440"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      style="position: absolute; inset: 0; width: 100%; height: 100%"
    >
      <path d="M-80 0h760v440H-80z" :fill="sky" />
      <g :style="drift(70)">
        <slot name="far"><RichText :of="far" /></slot>
      </g>
      <g :style="drift(36)">
        <slot name="mid"><RichText :of="mid" /></slot>
      </g>
      <slot name="near"><RichText :of="near" /></slot>
    </svg>
    <figcaption :style="{ ...drift(-60), position: 'absolute', insetInline: '24px', bottom: '22px', color: '#fff' }">
      <span
        style="
          display: block;
          font:
            400 clamp(28px, 5vw, 46px)/1 Didot,
            &quot;Bodoni MT&quot;,
            Georgia,
            serif;
        "
        >{{ name }}</span
      >{{ note }}
    </figcaption>
  </figure>
</template>
