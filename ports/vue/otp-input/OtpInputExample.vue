<script setup lang="ts">
import OtpInput from "./OtpInput.vue";
import "./otp-input.css";

const onComplete = async (code: string) => {
  await new Promise((r: (value: unknown) => void) => setTimeout(r, 300));
  return code === "482190" || "That code didn't match. Try again.";
};
</script>

<template>
  <div
    style="
      display: grid;
      justify-items: center;
      padding: 36px 12px;
      border-radius: 16px;
      background: #fbfaf8;
      color: #1d1b16;
      text-align: center;
      font:
        14px/1.4 ui-sans-serif,
        system-ui,
        sans-serif;
    "
  >
    <h2 style="margin: 0; font-size: 20px; font-weight: 650">Check your phone</h2>
    <p style="margin: 6px 0 26px; color: #6d685f">We sent you a 6-digit code.</p>
    <OtpInput label="6-digit code" hint="Hint: the code is 482190" success="Verified. Signing you in…" @complete="onComplete" />
  </div>
</template>
