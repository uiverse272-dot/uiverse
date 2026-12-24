<script setup lang="ts">
import { RichText, type Rich } from "./rich";
import "./testimonials-faces.css";

/* a head and shoulders; `hair` is drawn behind, `top` in front */
const { skin, shirt, back, top, extra } = defineProps<{ skin: string; shirt: string; back?: Rich; top?: Rich; extra?: Rich }>();
</script>

<template>
  <svg viewBox="0 0 120 130" aria-hidden="true">
    <slot name="back"><RichText :of="back" /></slot>
    <path d="M8 134c0-34 22-48 52-48s52 14 52 48z" :fill="shirt" />
    <path d="M48 66h24v24c0 12-24 12-24 0z" :fill="skin" />
    <path d="M48 80c8 7 16 7 24 0v-8H48z" opacity=".14" />
    <path d="M34 46c0-20 10-32 26-32s26 12 26 32-10 34-26 34-26-14-26-34z" :fill="skin" />
    <slot name="top"><RichText :of="top" /></slot>
    <circle cx="50" cy="48" r="2.8" fill="#2a1410" />
    <circle cx="70" cy="48" r="2.8" fill="#2a1410" />
    <path d="M60 50v7h-4M52 64c5 5 11 5 16 0" fill="none" stroke="#2a1410" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
    <slot name="extra"><RichText :of="extra" /></slot>
  </svg>
</template>
