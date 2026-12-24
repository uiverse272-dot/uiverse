<script setup lang="ts">
import { computed } from "vue";
import { mail, tones } from "./share-dialog";
import Icon from "./Icon.vue";
import "./share-dialog.css";

const { name } = defineProps<{ name?: string }>();

const made = computed(() => tones[[...name!].reduce((n, c) => n + c.charCodeAt(0), 0) % tones.length]);
const background = computed(() => made.value[0]);
const color = computed(() => made.value[1]);
</script>

<template>
  <span v-if="!name" class="uv-shar-pic" aria-hidden="true"><Icon :d="mail" /></span
  ><span v-else class="uv-shar-pic" aria-hidden="true" :style="{ background: background, color: color }">{{
    name
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
  }}</span>
</template>
