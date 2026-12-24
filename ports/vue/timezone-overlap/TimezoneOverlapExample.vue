<script setup lang="ts">
import TimezoneOverlap from "./TimezoneOverlap.vue";
import "./timezone-overlap.css";
</script>

<template>
  <div
    style="
      display: grid;
      place-items: center;
      min-height: 540px;
      padding: 22px 14px;
      border-radius: 16px;
      background: #11171a;
      font-family: -apple-system, BlinkMacSystemFont, &quot;Helvetica Neue&quot;, Arial, sans-serif;
    "
  >
    <div style="width: min(590px, 100%)">
      <TimezoneOverlap
        date="2027-03-16"
        :places="[
          { name: 'Lisbon', zone: 'Europe/Lisbon' },
          { name: 'Cairo', zone: 'Africa/Cairo' },
          { name: 'Dubai', zone: 'Asia/Dubai' },
        ]"
      />
    </div>
  </div>
</template>
