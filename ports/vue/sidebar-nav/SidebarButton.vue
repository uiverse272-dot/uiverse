<script setup lang="ts">
import Icon from "./Icon.vue";
import "./sidebar-nav.css";

/** Opens the drawer. Put it in your page header: it only shows in a window under 760px. */
const { onClick, label = "Open sidebar" } = defineProps<{ onClick: () => void; label?: string }>();
</script>

<template>
  <button type="button" class="uv-rail-open" :aria-label="label" aria-haspopup="dialog" @click="onClick"><Icon d="M4 7h16M4 12h16M4 17h16" /></button>
</template>
