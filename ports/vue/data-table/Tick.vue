<script setup lang="ts">
import { useTemplateRef } from "vue";
import { useEffect } from "./effect";
import "./data-table.css";

/** A checkbox that can be half ticked, and reports whether Shift was held. */
const { on, some = undefined, label, onChange } = defineProps<{ on: boolean; some?: boolean; label: string; onChange: (shift: boolean) => void }>();

const box = useTemplateRef<HTMLInputElement>("box");
useEffect(() => {
  box.value!.indeterminate = Boolean(some);
}, [() => some]);
</script>

<template>
  <label><input ref="box" type="checkbox" :aria-label="label" :checked="on" @change="(e) => onChange((e as Event as MouseEvent).shiftKey)" /></label>
</template>
