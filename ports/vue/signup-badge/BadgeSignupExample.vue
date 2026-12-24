<script setup lang="ts">
import BadgeSignup from "./BadgeSignup.vue";
import "./signup-badge.css";
</script>

<template>
  <BadgeSignup
    event="Small Machines"
    when="3 to 5 June, the old tram depot"
    intro="Three days of clocks, looms, music boxes and people who fix them. Come and take something apart."
    :kinds="[
      { name: 'Watch', color: '#c8321f' },
      { name: 'Build', color: '#1b57a6' },
      { name: 'Teach', color: '#1f6b43' },
    ]"
    @join="({ name }) => `See you in June, ${name}.`"
  />
</template>
