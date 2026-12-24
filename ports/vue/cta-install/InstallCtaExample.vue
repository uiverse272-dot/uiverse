<script setup lang="ts">
import InstallCta from "./InstallCta.vue";
import "./cta-install.css";
</script>

<template>
  <InstallCta
    title="One command, then lunch."
    :commands="{ npm: 'npm install tidewatch', pnpm: 'pnpm add tidewatch', yarn: 'yarn add tidewatch', bun: 'bun add tidewatch' }"
    note="Free for one project."
    :link="{ label: 'Read the five-minute guide', href: '#top' }"
  />
</template>
