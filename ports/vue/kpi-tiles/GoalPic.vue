<script setup lang="ts">
import Pic from "./Pic.vue";
import "./kpi-tiles.css";

/** `share` from 0 to 1, as 24 pills */
const { share } = defineProps<{ share: number }>();
</script>

<template>
  <Pic
    ><rect
      v-for="(_, i) in 24"
      :key="i"
      :x="(i % 12) * 15"
      :y="i > 11 ? 48 : 18"
      width="11"
      height="22"
      rx="5.5"
      :fill="i < Math.round(share * 24) ? 'var(--_hot)' : 'var(--_off)'"
  /></Pic>
</template>
