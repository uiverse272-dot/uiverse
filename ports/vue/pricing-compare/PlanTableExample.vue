<script setup lang="ts">
import PlanTable from "./PlanTable.vue";
import "./pricing-compare.css";

const go = (label: string) => ({ label, href: "#top" });
</script>

<template>
  <PlanTable
    title="A plan for every size of garden"
    :plans="[
      { name: 'Window box', price: 'Free', action: go('Start growing') },
      { name: 'Allotment', price: '$6 a month', action: go('Try it for a month'), pick: true },
      { name: 'Estate', price: '$40 a month', action: go('Talk to us') },
    ]"
    :groups="[
      {
        title: 'Planning',
        rows: [
          ['Beds', '2', '40', 'No limit'],
          ['Planting calendar', true, true, true],
          ['Frost warnings by text', false, true, true],
          ['Crop rotation, worked out for you', false, true, true],
        ],
      },
      {
        title: 'People',
        rows: [
          ['Gardeners', '1', '5', 'No limit'],
          ['Jobs and rotas', false, true, true],
          ['Contractor access', false, false, true],
        ],
      },
      {
        title: 'Help',
        rows: [
          ['Plant doctor', 'The library', 'Ask a person', 'A person who visits'],
          ['Reply within', '2 days', 'The same day', 'An hour'],
        ],
      },
    ]"
  />
</template>
