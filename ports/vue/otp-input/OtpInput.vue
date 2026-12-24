<script setup lang="ts">
/**
 * One-time code input. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <OtpInput label="6-digit code" @complete="async (code) => (await verify(code)) || `That code didn't match.`" />
 *
 * One real input drawn as boxes, so paste, autofill from a text message and screen readers just
 * work. `onComplete` returns true when the code is right, or the message to show; a wrong code
 * shakes and clears.
 */
import { onBeforeUnmount, ref, useId } from "vue";
import { vHold } from "./hold";
import "./otp-input.css";

const {
  onComplete,
  label,
  length = 6,
  hint = "",
  success = "Verified.",
  autoFocus = undefined,
} = defineProps<{
  onComplete: (code: string) => true | string | Promise<true | string>;
  label: string;
  length?: number;
  hint?: string;
  success?: string;
  autoFocus?: boolean;
}>();
/* focuses when it appears, as autofocus does on a page's first load */
const vAutofocus = {
  mounted: (el: HTMLElement, { value = true }) => {
    if (value !== false) el.focus();
  },
};

const id = useId();
const code = ref("");
const state = ref<"idle" | "busy" | "ok" | "bad">("idle");
const error = ref("");
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));

async function change(raw: string) {
  if (state.value !== "idle") return;
  const next = raw.replace(/\D/g, "").slice(0, length);
  code.value = next;
  if (next) error.value = "";
  if (next.length < length) return;
  state.value = "busy";
  const answer = await onComplete(next);
  if (answer === true) {
    state.value = "ok";
    return;
  }
  error.value = answer;
  state.value = "bad";
  timer = setTimeout(() => {
    code.value = "";
    state.value = "idle";
  }, 700);
}
</script>

<template>
  <div class="uv-otp" :data-state="state" :data-error="error ? '' : undefined">
    <div>
      <input
        inputmode="numeric"
        autocomplete="one-time-code"
        :aria-label="label"
        :aria-describedby="id"
        :aria-invalid="error !== ''"
        v-autofocus="!!autoFocus"
        v-hold="code"
        :value="code"
        @input="(e) => change((e.target as HTMLInputElement).value)"
      />
      <div class="uv-otp-slots" aria-hidden="true">
        <span
          v-for="(_, i) in length"
          :key="i"
          :data-at="i === Math.min(code.length, length - 1) || undefined"
          :data-half="(length % 2 === 0 && i === length / 2) || undefined"
          :style="{ '--i': i }"
          ><b v-if="code[i]">{{ code[i] }}</b></span
        >
      </div>
    </div>
    <p :id="id" role="status">{{ state === "ok" ? success : error || hint }}</p>
  </div>
</template>
