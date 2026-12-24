<script setup lang="ts">
import LightSwitchCta from "./LightSwitchCta.vue";
import "./cta-light-switch.css";
</script>

<template>
  <LightSwitchCta
    off="It's dark in here."
    on="There you are."
    :action="{ label: 'Switch to us', href: '#top' }"
    text="Electricity from the wind farm up the road, at one price all day. Changing over takes ten minutes, and the lights stay on while you do it."
  />
</template>
