<script setup lang="ts">
import ShutterLogin from "./ShutterLogin.vue";
import "./login-shutters.css";
</script>

<template>
  <ShutterLogin
    title="Welcome home"
    intro="Sign in to book the laundry, the roof or the spare room."
    @login="() => 'Come on in, the kettle\'s on.'"
  />
</template>
