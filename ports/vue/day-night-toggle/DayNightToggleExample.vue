<script setup lang="ts">
import { ref } from "vue";
import DayNightToggle from "./DayNightToggle.vue";
import "./day-night-toggle.css";

const night = ref(false);
</script>

<template>
  <div
    style="
      display: grid;
      place-items: center;
      gap: 18px;
      padding: 56px;
      border-radius: 16px;
      transition:
        background 0.7s,
        color 0.7s;
      font:
        500 13px ui-sans-serif,
        system-ui,
        sans-serif;
    "
    :style="{ background: night ? '#0d1326' : '#eaf3fb', color: night ? '#8fa0c4' : '#3d5470' }"
  >
    <DayNightToggle :night="night" @change="(next) => (night = next)" />{{ night ? "Night" : "Day" }}
    <div style="--uv-size: 32px"><DayNightToggle :night="night" @change="(next) => (night = next)" label="Dark mode, small" /></div>
  </div>
</template>
