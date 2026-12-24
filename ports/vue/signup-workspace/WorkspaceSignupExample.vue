<script setup lang="ts">
import WorkspaceSignup from "./WorkspaceSignup.vue";
import "./signup-workspace.css";
</script>

<template>
  <WorkspaceSignup
    title="Make a home for your shop's books"
    intro="Free for a month. No card."
    host="ledgerly.app"
    :colors="[
      { name: 'Teal', value: '#0f766e' },
      { name: 'Brick', value: '#b4402a' },
      { name: 'Plum', value: '#7a2e65' },
      { name: 'Blue', value: '#2856a8' },
      { name: 'Olive', value: '#5d6b1c' },
    ]"
    @create="({ address }) => address !== 'admin' || 'That address is taken. Try another.'"
  />
</template>
