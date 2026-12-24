<script setup lang="ts">
import Button from "./Button.vue";
import "./button-kit.css";

/** One choice out of a few, as joined buttons. */
const { options, value, onChange, label } = defineProps<{ options: string[]; value: string; onChange: (value: string) => void; label: string }>();
</script>

<template>
  <div class="uv-btn-group" role="group" :aria-label="label">
    <Button v-for="o in options" :key="o" variant="ghost" :aria-pressed="o === value" @click="onChange(o)">{{ o }}</Button>
  </div>
</template>
