<script setup lang="ts">
import SeatPricing from "./SeatPricing.vue";
import "./pricing-seats.css";
</script>

<template>
  <SeatPricing
    title="Pay for the chairs you fill"
    :start="18"
    :tiers="[
      { upTo: 5, price: 0 },
      { upTo: 25, price: 9 },
      { upTo: 60, price: 6 },
    ]"
    :action="{ label: 'Start with five for free', href: '#top' }"
  />
</template>
