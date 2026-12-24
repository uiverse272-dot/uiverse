<script setup lang="ts">
import MagicLink from "./MagicLink.vue";
import "./login-magic-link.css";
</script>

<template>
  <MagicLink title="Sign in with your email" intro="We'll post you a link. There's no password to forget." @send="() => {}" />
</template>
