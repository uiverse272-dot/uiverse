<script setup lang="ts">
import "./marquee-set.css";

/** The pause button on its own, for several rows at once. */
defineOptions({ inheritAttrs: false });
const { paused, onChange } = defineProps<{ paused: boolean; onChange: (paused: boolean) => void }>();
</script>

<template>
  <button type="button" class="uv-marq-stop" :aria-label="paused ? 'Start movement' : 'Pause movement'" @click="onChange(!paused)" v-bind="$attrs">
    <svg viewBox="0 0 18 18" aria-hidden="true"><path :d="paused ? 'M4 2l12 7-12 7z' : 'M3 2h4v14H3zM11 2h4v14h-4z'" /></svg>
  </button>
</template>
