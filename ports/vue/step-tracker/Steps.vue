<script setup lang="ts">
/**
 * Stepper and progress tracker. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Steps label="Checkout" :steps="['Basket', 'Address', 'Payment']" :at="1" @change="go" />
 *   <DotSteps :steps="3" :at="0" @change="go" />
 *   <Timeline label="Delivery" :events="[{ title: 'Packed', note: '11:40 am' }]" :at="0" />
 *
 * `at` counts from 0. Finished steps can be clicked to go back; pass `failed` for an error state.
 */
import { stateOf } from "./step-tracker";
import "./step-tracker.css";

const { steps, at, onChange, failed, label } = defineProps<{
  steps: string[];
  at: number;
  onChange?: (at: number) => void;
  failed?: boolean;
  label: string;
}>();

const stateOf2 = (i: number) => (failed && i === at ? "bad" : stateOf(i, at));
</script>

<template>
  <ol class="uv-steps uv-steps-row" :aria-label="label">
    <li v-for="(s, i) in steps" :key="s" :data-state="stateOf2(i)">
      <button type="button" :disabled="i > at || !onChange" :aria-current="i === at ? 'step' : undefined" @click="onChange?.(i)">
        <i aria-hidden="true">{{ stateOf2(i) === "done" ? "✓" : stateOf2(i) === "bad" ? "!" : i + 1 }}</i
        ><span>{{ s }}</span>
      </button>
    </li>
  </ol>
</template>
