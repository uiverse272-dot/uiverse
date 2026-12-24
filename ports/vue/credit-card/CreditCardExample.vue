<script setup lang="ts">
import { type CardDetails } from "./credit-card";
import CardForm from "./CardForm.vue";
import "./credit-card.css";

/* a sample: it saves nothing. 4242 4242 4242 4242 is a public test number, and one ending in 0002 is refused */
const add = async (card: CardDetails) => {
  await new Promise((done) => setTimeout(done, 700));
  if (card.number.endsWith("0002")) throw new Error("The bank refused this card. Try another one.");
};
</script>

<template>
  <div style="max-width: 820px; margin: 0 auto">
    <CardForm @submit="add" note="This card is a design sample. Numbers are invented and will not work anywhere." />
  </div>
</template>
