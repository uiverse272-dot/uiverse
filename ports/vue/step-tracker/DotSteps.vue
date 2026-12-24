<script setup lang="ts">
import { stateOf } from "./step-tracker";
import "./step-tracker.css";

const { steps, at, onChange } = defineProps<{ steps: number; at: number; onChange: (at: number) => void }>();
</script>

<template>
  <div class="uv-steps uv-steps-dots" role="group" aria-label="Progress">
    <button
      v-for="(_, i) in steps"
      :key="i"
      type="button"
      :data-state="stateOf(i, at)"
      :aria-label="`Step ${i + 1} of ${steps}`"
      :aria-current="i === at ? 'step' : undefined"
      @click="onChange(i)"
    ></button>
  </div>
</template>
