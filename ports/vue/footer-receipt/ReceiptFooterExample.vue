<script setup lang="ts">
import { type Line } from "./footer-receipt";
import ReceiptFooter from "./ReceiptFooter.vue";
import "./footer-receipt.css";

const line = (label: string, note: string): Line => ({ label, note, href: "#top" });
</script>

<template>
  <ReceiptFooter
    shop="Halfpast"
    title="Thank you.
Come again."
    :actions="[
      { label: 'Order ahead', href: '#top' },
      { label: 'Find the yard', href: '#top' },
    ]"
    :groups="[
      { title: 'On the table', lines: [line('Breakfast', 'till 11:30'), line('Lunch', 'from 12'), line('Beans to take home', '250 g')] },
      { title: 'Behind the counter', lines: [line('Our bakers', '4'), line('Work with us', '1 opening'), line('Hire the room', '30 seats')] },
    ]"
    :total="['Total', '1 good morning']"
    note="Keep this for your records. Or don't."
    ><template #address>14 Tanner’s Yard<br />Open 7 to 4, closed Mondays</template></ReceiptFooter
  >
</template>
