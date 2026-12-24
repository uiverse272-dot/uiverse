<script setup lang="ts">
import { stateOf } from "./step-tracker";
import "./step-tracker.css";

/** Set `at` to `events.length` once everything has happened. */
const { events, at, label } = defineProps<{ events: { title: string; note?: string }[]; at: number; label: string }>();
</script>

<template>
  <ol class="uv-steps uv-steps-time" :aria-label="label">
    <li v-for="(e, i) in events" :key="e.title" :data-state="stateOf(i, at)" :aria-current="i === at ? 'step' : undefined">
      <b>{{ e.title }}</b
      ><span>{{ e.note }}</span>
    </li>
  </ol>
</template>
