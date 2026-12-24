<script setup lang="ts">
import { ref, useTemplateRef } from "vue";
import { type VoteProps } from "./faq-accordion";
import "./faq-accordion.css";

const { onVote, id, reasons } = defineProps<VoteProps>();

const step = ref<"ask" | "why" | "thanks">("ask");
const failed = ref("");
const box = useTemplateRef<HTMLDivElement>("box");
async function send(helpful: boolean, reason?: string) {
  failed.value = "";
  box.value?.focus(); /* the button pressed is about to go */
  step.value = "thanks";
  try {
    await onVote(id, helpful, reason);
  } catch (e) {
    step.value = "ask";
    failed.value = e instanceof Error ? e.message : String(e);
  }
}

const onClick = () => {
  if (!reasons.length) return send(false);
  box.value?.focus();
  step.value = "why";
};
</script>

<template>
  <div ref="box" role="group" aria-label="Was this helpful?" :tabindex="-1">
    <span aria-live="polite">{{
      failed || (step === "ask" ? "Was this helpful?" : step === "why" ? "What was missing?" : "Thanks for telling us.")
    }}</span
    ><template v-if="step === 'ask'"
      ><button type="button" @click="send(true)">Yes</button><button type="button" @click="onClick">No</button></template
    ><template v-if="step === 'why'"
      ><button v-for="r in reasons" :key="r" type="button" @click="send(false, r)">{{ r }}</button></template
    >
  </div>
</template>
