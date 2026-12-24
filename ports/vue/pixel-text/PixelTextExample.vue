<script setup lang="ts">
import { ref } from "vue";
import PixelText from "./PixelText.vue";
import "./pixel-text.css";

const word = ref("PLAY");
</script>

<template>
  <div class="uv-pxt-demo">
    <h2><PixelText :text="word.toUpperCase()" /></h2>
    <label>Word <input :value="word" @input="(e) => (word = (e.target as HTMLInputElement).value)" :maxlength="8" :spellcheck="false" /></label>
  </div>
</template>
