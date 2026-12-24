<script setup lang="ts">
import Pic from "./Pic.vue";
import "./kpi-tiles.css";

const { count } = defineProps<{ count: number }>();
</script>

<template>
  <Pic
    ><circle
      v-for="(_, i) in 30"
      :key="i"
      :cx="8 + (i % 10) * 18"
      :cy="20 + Math.floor(i / 10) * 21"
      r="7"
      :fill="i < count ? '#d99a5b' : 'transparent'"
      :stroke="i < count ? '#d99a5b' : '#4a4136'"
      stroke-width="1.5"
  /></Pic>
</template>
