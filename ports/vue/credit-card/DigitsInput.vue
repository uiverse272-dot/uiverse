<script setup lang="ts">
import { computed, ref, useTemplateRef } from "vue";
import { vHold } from "./hold";
import { afterRender } from "./effect";
import "./credit-card.css";

/** Groups digits as you type, and keeps the caret beside the digit you are editing. */
defineOptions({ inheritAttrs: false });
const { value, format, read, onDigits } = defineProps<{
  value: string;
  format: (digits: string) => string;
  read: (digits: string, typed: string) => string;
  onDigits: (digits: string) => void;
}>();

const input = useTemplateRef<HTMLInputElement>("input");
let caret = null as number | null;
const draws = ref(0);
const shown = computed(() => format(value));
afterRender(() => {
  if (caret === null) return;
  let at = 0;
  for (let n = 0; n < caret && at < shown.value.length; at++) if (/\d/.test(shown.value[at])) n++;
  input.value!.setSelectionRange(at, at);
  caret = null;
}, [draws, () => value]);

const onInput = (e: Event) => {
  const typed = (e.target as HTMLInputElement).value,
    only = (s: string) => s.replace(/\D/g, "");
  let before = only(typed.slice(0, (e.target as HTMLInputElement).selectionStart ?? typed.length)).length,
    digits = only(typed);
  /* deleting the space takes the digit next to it, or the key would seem to do nothing */
  if (digits === value && typed.length < shown.value.length) {
    if ((e as Event as InputEvent).inputType !== "deleteContentForward") before = Math.max(0, before - 1);
    digits = digits.slice(0, before) + digits.slice(before + 1);
  }
  const next = read(digits, typed);
  caret = before === digits.length ? next.length : before;
  onDigits(next);
  draws.value = draws.value + 1; /* also when nothing changed, to put the caret back */
};
</script>

<template>
  <input v-bind="$attrs" :data-n="undefined" ref="input" type="text" inputmode="numeric" dir="ltr" v-hold="shown" :value="shown" @input="onInput" />
</template>
