<script setup lang="ts">
import { computed, ref } from "vue";
import { effects, type TextEffectName } from "./text-effects";
import TextEffect from "./TextEffect.vue";
import "./text-effects.css";

/* paper, ink, font, letter spacing, size */
const LOOKS: Record<TextEffectName, [string, string, string, string, string]> = {
  rise: ["#f6d6c4", "#7a1230", '600 1em/1.05 "Didot", "Bodoni MT", Georgia, serif', "-.03em", "11cqi"],
  focus: ["#dfe8f5", "#16305c", '700 1em/1.05 "Avenir Next", sans-serif', "-.05em", "10cqi"],
  bounce: ["#ffcc33", "#1e1a10", '400 1em/1 "Cooper Black", "Arial Rounded MT Bold", "Rockwell", serif', "-.02em", "10cqi"],
  marker: ["#fbfaf4", "#1d1d1b", '600 1em/1.2 "Iowan Old Style", Palatino, Georgia, serif', "-.03em", "10cqi"],
  slice: ["#e2402a", "#fff3e2", '900 1em/.95 "Arial Black", "Helvetica Neue", sans-serif', "-.06em", "10cqi"],
  flip: ["#1f4d3c", "#f3ead0", '700 1em/1.05 "Rockwell", "Roboto Slab", serif', "-.02em", "10cqi"],
  stretch: ["#b9a6f2", "#1d1140", '900 1em/1 "Avenir Next Condensed", "Arial Narrow", Impact, sans-serif', "-.01em", "13cqi"],
  neon: ["#180a1c", "#ffe3ea", '400 1em/1.1 "Snell Roundhand", "Brush Script MT", cursive', "0", "12cqi"],
  wash: ["#efe6d2", "#23303a", '400 1em/1.05 "Futura", "Jost", "Century Gothic", sans-serif', "-.05em", "10cqi"],
  swing: ["#8fd0cf", "#0f3438", '700 1em/1.05 "Chalkboard SE", "Comic Sans MS", "Marker Felt", sans-serif', "-.02em", "10cqi"],
};

const effect = ref<TextEffectName>("rise");
const words = ref("Good things take time");
const n = ref(0);
const made = computed(() => LOOKS[effect.value]);
const b = computed(() => made.value[0]);
const k = computed(() => made.value[1]);
const f = computed(() => made.value[2]);
const l = computed(() => made.value[3]);
const s = computed(() => made.value[4]);
</script>

<template>
  <div class="uv-tfx-demo" :style="{ '--_b': b, '--_k': k, '--_f': f, '--_l': l, '--_s': s }">
    <TextEffect :key="n" as="h2" :effect="effect" :text="words.trim() || 'Say something'" />
    <div role="group" aria-label="Effects">
      <button
        v-for="e in effects"
        :key="e"
        type="button"
        :aria-pressed="e === effect"
        @click="
          () => {
            effect = e;
            n = n + 1;
          }
        "
      >
        {{ e[0].toUpperCase() + e.slice(1) }}
      </button>
    </div>
    <div>
      <input aria-label="Your words" :value="words" :maxlength="34" @input="(e) => (words = (e.target as HTMLInputElement).value)" /><button
        type="button"
        @click="n = n + 1"
      >
        Play again
      </button>
    </div>
  </div>
</template>
