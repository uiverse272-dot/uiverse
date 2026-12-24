<script setup lang="ts">
import { computed, ref } from "vue";
import { EMBER } from "./flow-field";
import FlowField from "./FlowField.vue";
import "./flow-field.css";

const PALETTES: [string, string[]][] = [
  ["#0d0b14", EMBER],
  ["#06141b", ["#2ec4b6", "#cbf3f0", "#5eead4", "#a7f3d0"]],
  ["#120d1f", ["#a78bfa", "#f0abfc", "#818cf8", "#e0e7ff"]],
  ["#f4efe6", ["#1d3557", "#e63946", "#457b9d", "#2a2a2a"]],
];

const n = ref(0);
const made = computed(() => PALETTES[n.value % PALETTES.length]);
const background = computed(() => made.value[0]);
const colors = computed(() => made.value[1]);
</script>

<template>
  <FlowField :background="background" :colors="colors" :seed="7 + n * 11" style="min-height: 480px"
    ><button type="button" class="uv-flow-next" @click="n = n + 1">New current</button></FlowField
  >
</template>
