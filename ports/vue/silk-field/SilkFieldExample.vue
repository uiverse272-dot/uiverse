<script setup lang="ts">
import { ref, useId } from "vue";
import { IRIS } from "./silk-field";
import SilkField from "./SilkField.vue";
import "./silk-field.css";

const WAYS = { Iris: IRIS, Ember: ["#c32750", "#ff8a36", "#fff195"], Reef: ["#43ffe7", "#31aba9", "#b2ff78"] };

const way = ref<keyof typeof WAYS>("Iris");
const height = ref(65);
const id = useId();
</script>

<template>
  <SilkField :colors="WAYS[way]" :height="height" style="min-height: 480px"
    ><div class="uv-silk-bar">
      <button v-for="w in Object.keys(WAYS) as (keyof typeof WAYS)[]" :key="w" type="button" :aria-pressed="w === way" @click="way = w">
        {{ w }}</button
      ><label class="uv-silk-sr" :for="id">Wave height</label
      ><input :id="id" type="range" :value="height" @input="(e) => (height = +(e.target as HTMLInputElement).value)" /></div
  ></SilkField>
</template>
