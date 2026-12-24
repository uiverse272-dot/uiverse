<script setup lang="ts">
import { computed, ref } from "vue";
import { contrast } from "./color-picker";
import ColorPicker from "./ColorPicker.vue";
import "./color-picker.css";

const color = ref("#e4572e");
const solid = computed(() => color.value.slice(0, 7));
const white = computed(() => contrast(solid.value, "#ffffff"));
const black = computed(() => contrast(solid.value, "#1b1b1a"));
const text = computed(() => (white.value >= 4.5 || white.value > black.value ? "#fff" : "#1b1b1a"));
</script>

<template>
  <div
    style="
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr));
      max-width: 620px;
      border-radius: 16px;
      overflow: hidden;
      background: #fafaf8;
      font:
        14px/1.35 &quot;Helvetica Neue&quot;,
        Arial,
        sans-serif;
    "
  >
    <div style="padding: 16px">
      <ColorPicker :value="color" @change="(next) => (color = next)" :swatches="['#e4572e', '#f3a712', '#29335c', '#669bbc', '#a8c686', '#5b2a86']" />
    </div>
    <div
      style="display: flex; flex-direction: column; justify-content: space-between; gap: 24px; padding: 20px"
      :style="{ background: solid, color: text }"
    >
      <b style="font-size: 34px; letter-spacing: -0.03em">{{ color }}</b>
      <div>
        <div
          v-for="[n, r, c] in [
            ['White', white, '#fff'],
            ['Black', black, '#1b1b1a'],
          ] as const"
          :key="n"
          style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-top: 1px solid"
        >
          <b style="font-size: 20px" :style="{ color: c }">{{ n }}</b
          >{{ r.toFixed(1) }}:1 {{ r >= 7 ? "great" : r >= 4.5 ? "good" : r >= 3 ? "large only" : "too low" }}
        </div>
      </div>
    </div>
  </div>
</template>
