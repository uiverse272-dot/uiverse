<script setup lang="ts">
import { h } from "vue";
import Pricing from "./Pricing.vue";
import "./pricing-toggle.css";

const buy = (label: string, main = false) =>
  h(
    "button",
    {
      type: "button",
      style: {
        width: "100%",
        height: "42px",
        border: "1px solid #3f3f46",
        borderRadius: "10px",
        background: main ? "#a78bfa" : "none",
        color: main ? "#160c2e" : "#f4f4f5",
        font: "inherit",
        fontWeight: "600",
        cursor: "pointer",
      },
    },
    [label],
  );
</script>

<template>
  <div
    style="
      max-width: 700px;
      padding: 28px 24px;
      border-radius: 18px;
      background: #0b0b0f;
      font-family: ui-sans-serif, system-ui, &quot;Segoe UI&quot;, sans-serif;
    "
  >
    <Pricing
      saving="−20%"
      :plans="[
        {
          name: 'Starter',
          monthly: 12,
          yearly: 9.6,
          features: ['3 projects', 'Basic analytics', 'Email support'],
          action: () => buy('Choose Starter'),
        },
        {
          name: 'Pro',
          monthly: 29,
          yearly: 23.2,
          badge: 'Popular',
          features: ['Unlimited projects', 'Advanced analytics', 'Priority support'],
          action: () => buy('Choose Pro', true),
        },
      ]"
    />
  </div>
</template>
