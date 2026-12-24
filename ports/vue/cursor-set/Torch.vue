<script setup lang="ts">
import { useTemplateRef } from "vue";
import { track } from "./cursor-set";
import { RichText, type Rich } from "./rich";
import type { AreaProps } from "./types";
import { useEffect } from "./effect";
import "./cursor-set.css";

/** Lights up `hidden` in a circle round the pointer. Screen readers get both. */
defineOptions({ inheritAttrs: false });
const {
  idle = false,
  hidden,
  radius = 58,
} = defineProps<{ idle?: boolean } & /* @vue-ignore */ Omit<AreaProps, "hidden"> & { hidden?: Rich; radius?: number }>();

const box = useTemplateRef<HTMLDivElement>("box");
const light = useTemplateRef<HTMLDivElement>("light");
useEffect(() => {
  const el = box.value,
    beam = light.value;
  if (!el || !beam) return;
  let r = 0;
  return track(el, idle, 0.5, ({ x, y, on }) => {
    r += ((on ? radius : 0) - r) * 0.2;
    beam.style.clipPath = `circle(${r}px at ${x}px ${y}px)`;
  });
}, [() => idle, () => radius]);
</script>

<template>
  <div ref="box" class="uv-cur uv-cur-torch" v-bind="$attrs">
    <div><slot /></div>
    <div ref="light">
      <slot name="hidden"><RichText :of="hidden" /></slot>
    </div>
  </div>
</template>
