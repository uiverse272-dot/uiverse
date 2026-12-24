<script setup lang="ts">
import { ref } from "vue";
import { BRASS, MOST } from "./slat-ribbon";
import SlatRibbon from "./SlatRibbon.vue";
import "./slat-ribbon.css";

const METALS: { name: string; colors: [string, string] }[] = [
  { name: "Brass and bottle green", colors: BRASS },
  { name: "Copper and cobalt", colors: ["#f0905a", "#2f3fc4"] },
  { name: "Rose and ink", colors: ["#f57f98", "#1d2440"] },
  { name: "Steel", colors: ["#eef3f6", "#55646e"] },
];

const metal = ref(0);
const twists = ref(3);
const slats = ref(220);
</script>

<template>
  <div class="uv-slat-demo">
    <SlatRibbon :colors="METALS[metal].colors" :twists="twists" :slats="slats" />
    <div class="uv-slat-bar">
      <div role="group" aria-label="Twists">
        Twists<button type="button" aria-label="Fewer twists" :aria-disabled="twists === 0" @click="twists = Math.max(0, twists - 1)">−</button
        ><output>{{ twists }}</output
        ><button type="button" aria-label="More twists" :aria-disabled="twists === 8" @click="twists = Math.min(8, twists + 1)">+</button>
      </div>
      <label>Slats <input type="range" :min="60" :max="MOST" :value="slats" @input="(e) => (slats = +(e.target as HTMLInputElement).value)" /></label>
      <div role="group" aria-label="Metal">
        <button
          v-for="(m, i) in METALS"
          :key="m.name"
          type="button"
          class="uv-slat-metal"
          :aria-label="m.name"
          :title="m.name"
          :aria-pressed="i === metal"
          @click="metal = i"
          :style="{ '--_a': m.colors[0], '--_b': m.colors[1] }"
        ></button>
      </div>
    </div>
  </div>
</template>
