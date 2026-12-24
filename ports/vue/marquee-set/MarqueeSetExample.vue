<script setup lang="ts">
import { computed, ref } from "vue";
import { CALM } from "./marquee-set";
import { useEffect } from "./effect";
import Marquee from "./Marquee.vue";
import MarqueeButton from "./MarqueeButton.vue";
import "./marquee-set.css";

/* sample companies and quotes: replace them with real ones, or leave the rows out */
const MARKS = [
  ["Tallow", "M4 34 19 4l15 30zM19 20l-6 11h12z"],
  ["Ostrich & Co", "M19 3a16 16 0 1 0 0 32 16 16 0 0 0 0-32zm0 9a7 7 0 1 1 0 14 7 7 0 0 1 0-14z"],
  ["Fernway", "M6 34C6 14 18 4 34 4c0 20-10 30-28 30zM10 30 26 12"],
  ["Bolt Hill", "M22 2 6 22h11l-3 14 18-21H20z"],
  ["Quarry", "M4 4h14v14H4zM21 4h13v14H21zM4 21h14v13H4zM27 21a7 7 0 1 1 0 13 7 7 0 0 1 0-13z"],
  ["Moonmilk", "M25 4a16 16 0 1 0 9 24A14 14 0 0 1 25 4z"],
];
const SAID = [
  ["We put it on the front page and people actually stopped to play with it.", "Sample quote, bakery owner"],
  ["Dropped in before lunch, shipped before tea.", "Sample quote, front-end"],
  ["The only moving thing on the site nobody complained about.", "Sample quote, support"],
  ["It loops. That's all I ever wanted.", "Sample quote, design lead"],
];

const calm = ref(false);
useEffect(() => {
  const q = matchMedia(CALM),
    read = () => (calm.value = q.matches);
  read();
  q.addEventListener("change", read);
  return () => q.removeEventListener("change", read);
});
const choice = ref<boolean>();
const paused = computed(() => choice.value ?? calm.value);
</script>

<template>
  <div class="uv-marq-demo">
    <Marquee label="Who uses it" :speed="-46" :gap="54" :paused="paused" class="uv-marq-marks"
      ><a v-for="[name, d] in MARKS" :key="name" :href="`#${name}`"
        ><svg viewBox="0 0 38 38" aria-hidden="true"><path fill-rule="evenodd" :d="d" /></svg>{{ name }}</a
      ></Marquee
    ><Marquee label="Made to be moved" :speed="110" :gap="26" lean :paused="paused" class="uv-marq-shout"
      ><span>Made to be moved</span
      ><svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M20 0l4 13 12-7-7 12 11 2-11 2 7 12-12-7-4 13-4-13-12 7 7-12-11-2 11-2-7-12 12 7z" fill="#fff0dc" /></svg></Marquee
    ><Marquee label="What people say" :speed="-34" :gap="14" :paused="paused" class="uv-marq-said"
      ><figure v-for="[quote, who] in SAID" :key="who">
        <blockquote>{{ quote }}</blockquote>
        <figcaption>{{ who }}</figcaption>
      </figure></Marquee
    ><MarqueeButton :paused="paused" @change="(next) => (choice = next)" />
  </div>
</template>
