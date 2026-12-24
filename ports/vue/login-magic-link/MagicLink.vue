<script setup lang="ts">
/**
 * Sign-in by email link. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <MagicLink title="Sign in with your email" @send="(email) => sendLink(email)" />
 *
 * No password. The address goes into an envelope, the envelope shuts, and the form says what to do
 * next: open the inbox, send it again after a wait, or fix a typo.
 */
import { ref, useId, useTemplateRef } from "vue";
import { useEffect } from "./effect";
import "./login-magic-link.css";

const {
  title,
  intro,
  onSend,
  wait = 30,
} = defineProps<{
  title: string;
  intro: string;
  onSend: (email: string) => void | Promise<void>;
  /** seconds before it can be sent again */ wait?: number;
}>();

const id = useId();
const email = ref("");
const sent = ref(false);
const bad = ref("");
const left = ref(0);
const heading = useTemplateRef<HTMLHeadingElement>("heading");
const input = useTemplateRef<HTMLInputElement>("input");
useEffect(() => {
  if (!left.value) return;
  const t = setTimeout(() => (left.value = left.value - 1), 1000);
  return () => clearTimeout(t);
}, [left]);
/* the field that had the focus is gone, so the new heading takes it and is read out */
useEffect(() => {
  if (sent.value) heading.value?.focus();
}, [sent]);

async function send(e?: SubmitEvent) {
  e?.preventDefault();
  if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) {
    bad.value = email.value.trim() ? "That address looks incomplete." : "Type your email address first.";
    return input.value?.focus();
  }
  bad.value = "";
  try {
    await onSend(email.value.trim());
    sent.value = true;
    left.value = wait;
  } catch {
    bad.value = "It didn't send. Try again in a moment.";
  }
}

const onClick = () => {
  sent.value = false;
  left.value = 0;
  setTimeout(() => input.value?.focus());
};
</script>

<template>
  <section class="uv-lmag" :data-sent="sent ? '' : undefined">
    <div>
      <div class="uv-lmag-env" aria-hidden="true">
        <div class="uv-lmag-back"></div>
        <div class="uv-lmag-flap"></div>
        <div class="uv-lmag-letter">{{ email || "To: you" }}</div>
        <div class="uv-lmag-pocket"></div>
      </div>
      <h2 ref="heading" :tabindex="-1">{{ sent ? "Check your inbox" : title }}</h2>
      <p>{{ sent ? `We sent a link to ${email.trim()}. It works once, for fifteen minutes.` : intro }}</p>
      <div v-if="sent" class="uv-lmag-next">
        <button type="button" :disabled="left > 0" @click="send()">{{ left ? `Send again in ${left}s` : "Send it again" }}</button
        ><button type="button" @click="onClick">Wrong address?</button>
      </div>
      <form v-else novalidate @submit="send">
        <label :for="id">Email</label
        ><input
          :id="id"
          ref="input"
          type="email"
          autocomplete="email"
          :value="email"
          :aria-invalid="bad !== ''"
          :aria-describedby="`${id}-bad`"
          @input="
            (e) => {
              email = (e.target as HTMLInputElement).value;
              bad = '';
            }
          "
        /><button class="uv-lmag-go">Send the link</button>
        <p class="uv-lmag-err" :id="`${id}-bad`" role="alert">{{ bad }}</p>
      </form>
    </div>
  </section>
</template>
