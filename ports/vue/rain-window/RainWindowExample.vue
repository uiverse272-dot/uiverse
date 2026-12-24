<script setup lang="ts">
import { ref } from "vue";
import RainWindow from "./RainWindow.vue";
import "./rain-window.css";

const rain = ref(60);
const breath = ref(0);
</script>

<template>
  <RainWindow :rain="rain" :breath="breath" style="min-height: 480px"
    ><div class="uv-rain-bar">
      <label>Rain<input type="range" :value="rain" @input="(e) => (rain = +(e.target as HTMLInputElement).value)" /></label
      ><button type="button" @click="breath = breath + 1">Breathe on it</button>
    </div></RainWindow
  >
</template>
