<script setup lang="ts">
import SunHero from "./SunHero.vue";
import "./hero-sun-dial.css";
</script>

<template>
  <SunHero
    title="Your roof has a day job."
    text="We fit the panels in two days. After that it earns its keep, even in a grey week in March."
    :action="{ label: 'Measure my roof', href: '#top' }"
    :peak="6.4"
  />
</template>
