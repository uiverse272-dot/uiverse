<script setup lang="ts">
import { type Cell } from "./pricing-compare";
import "./pricing-compare.css";

const { value } = defineProps<{ value: Cell }>();
</script>

<template>
  <template v-if="typeof value === 'string'">{{ value }}</template><template v-else
    ><svg viewBox="0 0 24 24" aria-hidden="true" :data-no="value ? undefined : ''"><path :d="value ? 'M4 13l5 5L20 6' : 'M6 12h12'" /></svg
    ><span class="uv-pcmp-sr">{{ value ? "Yes" : "No" }}</span></template
  >
</template>
