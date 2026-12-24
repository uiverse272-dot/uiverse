<script setup lang="ts">
import { type Plan, type Work } from "./signup-wizard";
import SignupWizard from "./SignupWizard.vue";
import "./signup-wizard.css";

/* sample data: the clients, prices and addresses are invented */
const works: Work[] = [
  {
    id: "design",
    name: "Design",
    icon: "m12 3 6 8-6 10-6-10zM12 3v8",
    plan: "pro",
    client: "Oakridge Coffee Co.",
    place: "Portland, Oregon",
    items: [
      ["Brand identity and logo suite", 1, 1800],
      ["Packaging artwork", 3, 220],
      ["Revisions", 4, 65],
    ],
  },
  {
    id: "dev",
    name: "Development",
    icon: "m8.500 7-5 5 5 5M15.500 7l5 5-5 5",
    plan: "pro",
    client: "Tidewater Logistics",
    place: "Savannah, Georgia",
    items: [
      ["Shipment tracker, sprint 3", 1, 3200],
      ["API integration, hours", 12, 95],
      ["Hosting setup", 1, 150],
    ],
  },
  {
    id: "photo",
    name: "Photo, video",
    icon: "M4 8.500h3L8.500 6h7L17 8.500h3V19H4zM15 13a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
    plan: "studio",
    client: "Marisol and Teo",
    place: "Wedding, 14 June",
    items: [
      ["Wedding day coverage", 1, 2600],
      ["Edited gallery", 1, 450],
      ["Second shooter", 1, 380],
    ],
  },
];
const plans: Plan[] = [
  { id: "solo", name: "Solo", monthly: 0, yearly: 0, seats: 1, about: "Five invoices a month, paid by bank transfer." },
  { id: "pro", name: "Pro", monthly: 12, yearly: 10, seats: 2, about: "Unlimited invoices, card payments and reminders." },
  { id: "studio", name: "Studio", monthly: 29, yearly: 24, seats: 9, about: "Everything in Pro, plus time, expenses and a client portal." },
];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
</script>

<template>
  <SignupWizard
    host="paperline.app"
    :works="works"
    :plans="plans"
    :start="{ email: 'maya.okafor@example.com' }"
    :check-address="
      async (address) => {
        await wait(400);
        const free = !['fieldnotes', 'studio', 'design'].includes(address);
        return { free, suggestions: free ? [] : [`${address}-studio`, `hello-${address}`] };
      }
    "
    @submit="
      async (signup) => {
        await wait(700);
        if (signup.address === 'offline') throw new Error('We couldn\'t reach the server. Your answers are still here.');
      }
    "
    ><p>Your first invoice is drafted and ready to send.</p>
    <template #terms>By continuing you agree to the <a href="#terms">terms</a>.</template></SignupWizard
  >
</template>
