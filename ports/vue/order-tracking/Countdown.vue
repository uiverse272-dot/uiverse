<script setup lang="ts">
import { ref } from "vue";
import { useEffect } from "./effect";
import "./order-tracking.css";

const { from, format } = defineProps<{ from: number; format: (seconds: number) => string }>();

const left = ref(from);
useEffect(() => {
  const start = performance.now();
  const timer = setInterval(() => (left.value = Math.max(0, from - Math.floor((performance.now() - start) / 1000))), 1000);
  return () => clearInterval(timer);
}, [() => from]);
</script>

<template>
  <span>{{ format(left) }}</span>
</template>
