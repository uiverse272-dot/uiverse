<script setup lang="ts">
import { ref } from "vue";
import LogoReveal from "./LogoReveal.vue";
import "./logo-reveal.css";

const n = ref(0);
</script>

<template>
  <div class="uv-logo-demo"><LogoReveal :key="n" name="Sixfold" tag="Studio" /><button type="button" @click="n = n + 1">Play again</button></div>
</template>
