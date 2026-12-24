<script setup lang="ts">
import { computed, ref } from "vue";
import "./support-chat.css";

/* everything below is a made-up bank with scripted answers: replace it with your own service */
const frozen = ref(false);
const button = computed(() => ({
  width: "100%",
  minHeight: "40px",
  borderRadius: "10px",
  background: frozen.value ? "#f0eee9" : "#1d5a92",
  color: frozen.value ? "#18212c" : "#fff",
  fontWeight: 600,
}));
</script>

<template>
  <div style="width: min(268px, 100%); overflow: hidden; border: 1px solid #e6e3dc; border-radius: 14px">
    <div
      style="
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        height: 92px;
        padding: 14px;
        transition:
          background 0.3s,
          color 0.3s;
        font-size: 13px;
      "
      :style="{ background: frozen ? '#d6e3ef' : '#12324f', color: frozen ? '#12324f' : '#fff' }"
    >
      <b>Harbor Debit</b><span dir="ltr" style="text-align: start">•••• 4127</span>
    </div>
    <div style="padding: 14px">
      <p aria-live="polite" style="margin-bottom: 10px; font-size: 13px">Everyday Account · {{ frozen ? "Frozen" : "Active" }}</p>
      <button type="button" :style="button" @click="frozen = !frozen">{{ frozen ? "Unfreeze card" : "Freeze card" }}</button>
    </div>
  </div>
</template>
