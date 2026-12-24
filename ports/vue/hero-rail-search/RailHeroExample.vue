<script setup lang="ts">
import RailHero from "./RailHero.vue";
import "./hero-rail-search.css";
</script>

<template>
  <RailHero
    title="Go by train. Look out of the window."
    from="Lisbon"
    :places="['Lisbon', 'Porto', 'Madrid', 'Barcelona', 'Lyon', 'Turin', 'Vienna', 'Ljubljana', 'Trieste', 'Athens']"
    @search="({ from, to, people }) => `Looking for ${people === 1 ? 'a window seat' : `${people} seats together`} from ${from} to ${to}…`"
  />
</template>
