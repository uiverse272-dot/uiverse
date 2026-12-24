<script setup lang="ts">
import { inks } from "./comment-thread";
import "./comment-thread.css";

const { name } = defineProps<{ name: string }>();
</script>

<template>
  <span
    class="uv-cthr-pic"
    aria-hidden="true"
    :style="name ? { background: inks[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % inks.length] } : undefined"
    >{{ [...name][0] }}</span
  >
</template>
