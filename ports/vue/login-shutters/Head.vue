<script setup lang="ts">
import "./login-shutters.css";

const { skin, hair, shirt } = defineProps<{ skin: string; hair: string; shirt: string }>();
</script>

<template>
  <path d="M16 110c0-22 10-32 24-32s24 10 24 32z" :fill="shirt" /><circle cx="40" cy="58" r="19" :fill="skin" /><path
    d="M20 58c0-16 8-24 20-24s20 8 20 24c-6-10-12-13-20-13s-14 3-20 13z"
    :fill="hair"
  /><circle cx="34" cy="60" r="2.2" fill="#2a1a12" /><circle cx="46" cy="60" r="2.2" fill="#2a1a12" />
</template>
