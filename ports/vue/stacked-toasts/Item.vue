<script setup lang="ts">
import { computed } from "vue";
import { dismiss, marks, MAX } from "./stacked-toasts";
import { RichText } from "./rich";
import type { Toast } from "./types";
import { useEffect } from "./effect";
import "./stacked-toasts.css";

const { toast: t, index, still } = defineProps<{ toast: Toast; index: number; still: boolean }>();

const made = computed(() => t);
const id = computed(() => made.value.id);
const ms = computed(() => made.value.ms ?? 6000);
const out = computed(() => made.value.out);
useEffect(() => {
  if (!ms.value || still || out.value) return;
  const timer = setTimeout(() => dismiss(id.value), ms.value);
  return () => clearTimeout(timer);
}, [id, ms, () => still, out]);
</script>

<template>
  <li :data-out="out || undefined" :data-deep="index > 2 || undefined" :style="{ '--i': Math.min(index, 3), zIndex: MAX - index }">
    <i :data-kind="t.kind" aria-hidden="true">{{ marks[t.kind ?? "info"] }}</i>
    <div>
      <b><RichText :of="t.title" /></b>
      <p v-if="t.text"><RichText :of="t.text" /></p>
      <button
        v-if="t.action"
        type="button"
        class="uv-toasts-act"
        @click="
          () => {
            t.action!.onClick();
            dismiss(id);
          }
        "
      >
        {{ t.action.label }}
      </button>
    </div>
    <button type="button" class="uv-toasts-x" aria-label="Dismiss" @click="dismiss(id)">×</button>
  </li>
</template>
