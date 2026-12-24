<script setup lang="ts">
import { inks } from "./support-chat";
import "./support-chat.css";

const { name } = defineProps<{ name: string }>();
</script>

<template>
  <span class="uv-sup-pic" aria-hidden="true" :style="{ background: inks[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % inks.length] }">{{
    name
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
  }}</span>
</template>
