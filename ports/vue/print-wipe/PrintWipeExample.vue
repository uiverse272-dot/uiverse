<script setup lang="ts">
import { ref } from "vue";
import Botanica from "./Botanica.vue";
import PrintWipe from "./PrintWipe.vue";
import "./print-wipe.css";

const INKS = [
  { paper: "#faac78", leaf: "#163d33", flower: "#e5381e" },
  { paper: "#b8dbe6", leaf: "#252576", flower: "#ff8739" },
];

const n = ref(0);
</script>

<template>
  <div class="uv-wipe-demo">
    <div>
      <h2>Botanica</h2>
      <button type="button" @click="n = 1 - n">Switch inks</button>
    </div>
    <PrintWipe label="Reveal the ink"
      ><template #before><Botanica /></template><template #after><Botanica :inks="INKS[n]" /></template
    ></PrintWipe>
    <div><span>Ink layers</span><span>Line drawing</span></div>
  </div>
</template>
