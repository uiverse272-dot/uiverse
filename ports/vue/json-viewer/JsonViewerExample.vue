<script setup lang="ts">
import { shallowRef } from "vue";
import { type Json } from "./json-viewer";
import JsonViewer from "./JsonViewer.vue";
import "./json-viewer.css";

const sample: Json = {
  station: "Harbour North",
  online: true,
  updated: "2027-03-16T08:40:00Z",
  theme: { sea: "#2a7f9e", alert: "#d9482b" },
  tide: {
    height_m: 3.42,
    rising: true,
    next: [
      { kind: "high", at: "11:26", height_m: 4.1 },
      { kind: "low", at: "17:49", height_m: 0.6 },
    ],
  },
  boats: [
    { name: "Marigold", berth: 12, crew: ["Ines", "Tariq"], cargo: null },
    { name: "Little Auk", berth: 7, crew: ["Bo"], cargo: "Mussels, 40 kg" },
  ],
  notes: [],
};

const data = shallowRef<Json>(sample);
</script>

<template>
  <div style="height: 560px; max-width: 800px; border-radius: 10px; overflow: hidden">
    <JsonViewer :data="data" @change="(next) => (data = next)" :folded="['$.boats[1]']" />
  </div>
</template>
