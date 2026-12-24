<script setup lang="ts">
import LoginForm from "./LoginForm.vue";
import "./login-simple.css";

const onLogin = async ({ password }: { password: string }) => {
  await new Promise((r: (value: unknown) => void) => setTimeout(r, 600));
  return password === "tally" || "Those don't match. Try the password “tally”.";
};
</script>

<template>
  <div style="display: grid; place-items: center; min-height: 660px; padding: 40px 20px; background: #eef1f6; color: #14181f">
    <LoginForm name="Tallybook" forgot="#forgot" signup="#signup" @passkey="() => {}" @login="onLogin" />
  </div>
</template>
