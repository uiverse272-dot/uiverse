<script setup lang="ts">
/**
 * Choice controls. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Checkbox :checked="ok" @change="(v) => (ok = v)">I agree</Checkbox>
 *   <Segmented label="Size" :options="['S', 'M', 'L']" :value="size" @change="(v) => (size = v)" />
 *
 * Native inputs sit underneath, so keyboards, forms and screen readers just work.
 * Set --uv-accent on any parent to recolour them.
 */
import { useTemplateRef } from "vue";
import type { Toggle } from "./types";
import { useEffect } from "./effect";
import "./choice-controls.css";

defineOptions({ inheritAttrs: false });
const { checked, onChange, indeterminate = false } = defineProps<Toggle & { indeterminate?: boolean }>();

const input = useTemplateRef<HTMLInputElement>("input");
/* "half ticked" has no attribute: it can only be set on the element */
useEffect(() => {
  if (input.value) input.value.indeterminate = indeterminate;
}, [() => indeterminate]);
</script>

<template>
  <label class="uv-choice uv-tick"
    ><input ref="input" type="checkbox" :checked="checked" @change="(e) => onChange((e.target as HTMLInputElement).checked)" v-bind="$attrs" /><span
      ><slot /></span
  ></label>
</template>
