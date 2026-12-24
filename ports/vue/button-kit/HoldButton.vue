<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import type { ButtonProps } from "./types";
import Button from "./Button.vue";
import "./button-kit.css";

/** Must be held, by pointer or with Space or Enter, for `ms` before it calls `onConfirm`. */
defineOptions({ inheritAttrs: false });
const { onConfirm, ms = 900 } = defineProps<
  /* @vue-ignore */ Omit<ButtonProps, "onClick" | "variant" | "icon"> & { onConfirm: () => void; ms?: number }
>();

const on = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));
const start = () => {
  if (on.value) return;
  on.value = true;
  timer = setTimeout(() => {
    on.value = false;
    onConfirm();
  }, ms);
};
const stop = () => {
  clearTimeout(timer);
  on.value = false;
};
</script>

<template>
  <Button
    variant="ghost"
    class="uv-btn-hold"
    :style="{ '--_ms': `${ms}ms` }"
    :data-on="on || undefined"
    @pointerdown="start"
    @pointerup="stop"
    @pointerleave="stop"
    @pointercancel="stop"
    @focusout="stop"
    @keydown="
      (e: KeyboardEvent) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          start();
        }
      }
    "
    @keyup="stop"
    v-bind="$attrs"
    ><span><slot /></span
  ></Button>
</template>
