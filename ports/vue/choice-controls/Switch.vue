<script setup lang="ts">
import { RichText, type Rich } from "./rich";
import type { Toggle } from "./types";
import "./choice-controls.css";

defineOptions({ inheritAttrs: false });
const { checked, onChange, hint } = defineProps<Toggle & { hint?: Rich }>();
</script>

<template>
  <label class="uv-choice uv-switch"
    ><span
      ><slot /><small v-if="hint || $slots.hint"
        ><slot name="hint"><RichText :of="hint" /></slot></small></span
    ><input type="checkbox" role="switch" :checked="checked" @change="(e) => onChange((e.target as HTMLInputElement).checked)" v-bind="$attrs"
  /></label>
</template>
