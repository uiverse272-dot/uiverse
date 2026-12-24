<script setup lang="ts">
import { ref } from "vue";
import SignaturePad from "./SignaturePad.vue";
import "./signature-pad.css";

const svg = ref<string | null>(null);
const signed = ref(false);

const onClick = () => {
  const wasSigned = signed.value;
  signed.value = !wasSigned;
  svg.value = wasSigned ? null : svg.value;
};
</script>

<template>
  <div
    style="
      max-width: 640px;
      padding: clamp(18px, 5vw, 36px);
      background: #f5efe1;
      color: #26221a;
      font:
        15px/1.5 &quot;Hoefler Text&quot;,
        Baskerville,
        Georgia,
        serif;
    "
  >
    <h2 style="margin: 0; font-size: 27px; font-weight: 400; line-height: 1.15">Lease for 9 Chandler's Row</h2>
    <p style="margin: 6px 0 18px; color: #6e6554">Twelve months from the first of April, with the piano staying where it is.</p>
    <img
      v-if="signed"
      alt="Your signature"
      :src="`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg!)}`"
      style="display: block; max-width: 100%; height: 140px"
    /><SignaturePad v-else @change="(next) => (svg = next)" />
    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px">
      <span role="status" style="color: #6e6554">{{ signed ? "Signed" : svg ? "Looks good" : "Sign above the line" }}</span
      ><button
        type="button"
        :disabled="!svg"
        @click="onClick"
        style="height: 48px; padding: 0 26px; border: 0; background: #26221a; color: #f5efe1; font: inherit; cursor: pointer"
        :style="{ opacity: svg ? 1 : 0.4 }"
      >
        {{ signed ? "Sign again" : "Sign the lease" }}
      </button>
    </div>
  </div>
</template>
