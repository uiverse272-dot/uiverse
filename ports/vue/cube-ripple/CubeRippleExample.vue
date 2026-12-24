<script setup lang="ts">
import { ref } from "vue";
import { type CubeRippleMode } from "./cube-ripple";
import CubeRipple from "./CubeRipple.vue";
import "./cube-ripple.css";

const MODES: Record<CubeRippleMode, string> = { calm: "Swell", rain: "Rain", word: "Spell" };

const mode = ref<CubeRippleMode>("calm");
</script>

<template>
  <div class="uv-cube-demo">
    <div class="uv-cube-type" aria-hidden="true">
      <p>{{ "Make waves  ".repeat(6) }}</p>
      <p>{{ "Drop a stone  ".repeat(6) }}</p>
    </div>
    <CubeRipple :mode="mode" />
    <div class="uv-cube-modes" role="group" aria-label="Water">
      <button v-for="m in Object.keys(MODES) as CubeRippleMode[]" :key="m" type="button" :aria-pressed="m === mode" @click="mode = m">
        {{ MODES[m] }}
      </button>
    </div>
  </div>
</template>
