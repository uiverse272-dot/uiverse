<script setup lang="ts">
import { page, size } from "./support-chat";
import Icon from "./Icon.vue";
import "./support-chat.css";

const { name, bytes } = defineProps<{ name: string; bytes: number }>();
</script>

<template>
  <span class="uv-sup-file"
    ><Icon :d="page" /><b>{{ name }}</b
    >{{ size(bytes) }}</span
  >
</template>
