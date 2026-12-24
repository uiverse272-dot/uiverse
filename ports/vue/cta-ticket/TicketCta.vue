<script setup lang="ts">
/**
 * Tear-off ticket. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <TicketCta title="Build a boat in a weekend" :facts="facts" action="Save my place" done="See you Saturday." @claim="claim" />
 *
 * Pressing the button tears the stub off. `onClaim` may return a promise: the stub tears when it
 * resolves, and stays if it fails.
 */
import { ref } from "vue";
import "./cta-ticket.css";

const { title, facts, offer, note, action, done, onClaim } = defineProps<{
  title: string;
  facts: [label: string, value: string][];
  offer: string;
  note: string;
  action: string;
  /** what the button says once it's torn */
  done: string;
  onClaim?: () => void | Promise<void>;
}>();

const state = ref<"idle" | "busy" | "done">("idle");
async function claim() {
  state.value = "busy";
  try {
    await onClaim?.();
    state.value = "done";
  } catch {
    state.value = "idle";
  }
}
</script>

<template>
  <section class="uv-ctik" :data-state="state">
    <div class="uv-ctik-in">
      <div class="uv-ctik-main">
        <h2>{{ title }}</h2>
        <dl>
          <div v-for="[k, v] in facts" :key="k">
            <dt>{{ k }}</dt>
            <dd>{{ v }}</dd>
          </div>
        </dl>
      </div>
      <div class="uv-ctik-stub">
        <p>
          {{ offer }}<small>{{ note }}</small>
        </p>
        <button type="button" :disabled="state !== 'idle'" @click="claim">
          <span aria-live="polite">{{ state === "done" ? done : action }}</span>
        </button>
      </div>
    </div>
  </section>
</template>
