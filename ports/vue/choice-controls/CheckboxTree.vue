<script setup lang="ts">
import { computed } from "vue";
import Checkbox from "./Checkbox.vue";
import "./choice-controls.css";

/** A parent checkbox over a list: ticked, empty or half way, from what is picked below it. */
const { label, options, value, onChange } = defineProps<{ label: string; options: string[]; value: string[]; onChange: (value: string[]) => void }>();

const all = computed(() => value.length === options.length);
</script>

<template>
  <div class="uv-choice" role="group" :aria-label="label">
    <Checkbox :checked="all" :indeterminate="!all && value.length > 0" @change="onChange(all ? [] : options)"
      ><b>{{ label }}</b> ({{ value.length }} of {{ options.length }})</Checkbox
    >
    <div class="uv-kids">
      <Checkbox
        v-for="o in options"
        :key="o"
        :checked="value.includes(o)"
        @change="(on) => onChange(options.filter((x) => (x === o ? on : value.includes(x))))"
        >{{ o }}</Checkbox
      >
    </div>
  </div>
</template>
