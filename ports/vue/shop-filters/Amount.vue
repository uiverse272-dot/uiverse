<script setup lang="ts">
import { ref, useId } from "vue";
import { left } from "./left";
import "./shop-filters.css";

/** Typed freely, and used when you leave it or press Enter. */
const { label, unit, value, onCommit } = defineProps<{ label: string; unit: string; value: number; onCommit: (n: number) => void }>();

const id = useId();
const draft = ref<string>();
const commit = () => {
  const n = parseInt((draft.value ?? "").replace(/\D/g, ""), 10);
  draft.value = undefined;
  if (!Number.isNaN(n)) onCommit(n);
};
</script>

<template>
  <div>
    <label :for="id">{{ label }}</label
    ><span dir="ltr"
      >{{ unit
      }}<input
        :id="id"
        inputmode="numeric"
        autocomplete="off"
        :value="draft ?? value"
        @input="(e) => (draft = (e.target as HTMLInputElement).value)"
        @focusout="left($event, commit)"
        @keydown="
          (e) => {
            if (e.key === 'Enter') commit();
          }
        "
    /></span>
  </div>
</template>
