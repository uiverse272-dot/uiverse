<script setup lang="ts">
import "./status-pill.css";

/** Sound bars, still while `playing` is false. */
const { playing } = defineProps<{ playing: boolean }>();
</script>

<template>
  <span class="uv-pill-wave" :data-off="!playing || undefined" aria-hidden="true"
    ><i v-for="n in [0, 1.7, 3.4, 5.1, 6.8]" :key="n" :style="{ animationDelay: `${n * -0.23}s` }"></i
  ></span>
</template>
