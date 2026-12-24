<script setup lang="ts">
import { computed, ref, useId, useTemplateRef } from "vue";
import { type Entry, type Words } from "./habit-heatmap";
import type { Habit } from "./types";
import { useEffect } from "./effect";
import "./habit-heatmap.css";

const { habit, entry, title, t, amount, anchor, save, close } = defineProps<{
  habit: Habit;
  entry?: Entry;
  title: string;
  t: Words;
  amount: (v: number) => string;
  anchor: () => HTMLElement | null | undefined;
  save: (entry: Entry | null) => Promise<void>;
  close: () => void;
}>();

const id = useId();
const made = computed(() => habit);
const step = computed(() => made.value.step ?? 1);
const max = computed(() => made.value.max ?? Infinity);
const value = ref(entry ? String(entry.value) : "");
const note = ref(entry?.note ?? "");
const wrong = ref("");
const busy = ref(false);
const dialog = useTemplateRef<HTMLDialogElement>("dialog");
const input = useTemplateRef<HTMLInputElement>("input");
const find = anchor;

useEffect(() => {
  const el = dialog.value!,
    day = find();
  const place = () => {
    if (!day) return;
    const b = day.getBoundingClientRect(),
      below = b.bottom + 8 + el.offsetHeight < innerHeight;
    el.style.left = `${Math.max(8, Math.min(b.left + b.width / 2 - el.offsetWidth / 2, innerWidth - el.offsetWidth - 8))}px`;
    el.style.top = `${below ? b.bottom + 8 : Math.max(8, b.top - el.offsetHeight - 8)}px`;
  };
  el.showModal();
  place();
  input.value?.select();
  addEventListener("resize", place);
  return () => {
    removeEventListener("resize", place);
    el.close();
    day?.focus({ preventScroll: true });
  };
});

async function send(next: Entry | null) {
  if (busy.value) return;
  busy.value = true;
  try {
    await save(next);
  } catch (e) {
    wrong.value = e instanceof Error && e.message ? e.message : t.failed;
    busy.value = false;
  }
}
function submit(e: SubmitEvent) {
  e.preventDefault();
  const v = Number(value.value),
    bad = !(v > 0) || !Number.isFinite(v) ? t.number : v > max.value ? t.tooMuch(amount(max.value)) : "";
  wrong.value = bad;
  if (bad) input.value?.select();
  else void send({ value: v, note: note.value.trim() || undefined });
}
const nudge = (by: number) => {
  wrong.value = "";
  value.value = String(Number(Math.min(max.value, Math.max(step.value, (Number(value.value) || 0) + by)).toFixed(6)));
};
</script>

<template>
  <dialog
    ref="dialog"
    class="uv-habit-ed"
    :aria-labelledby="`${id}-title`"
    @cancel="
      (e) => {
        e.preventDefault();
        close();
      }
    "
    @pointerdown="
      (e) => {
        const b = (e.currentTarget as HTMLDialogElement).getBoundingClientRect();
        if (
          e.target === (e.currentTarget as HTMLDialogElement) &&
          (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
        )
          close();
      }
    "
  >
    <form novalidate @submit="submit">
      <h2 :id="`${id}-title`">{{ title }}</h2>
      <label :for="`${id}-value`">{{ habit.name }} ({{ habit.unit }})</label>
      <div class="uv-habit-row">
        <button type="button" class="uv-habit-step" :aria-label="t.less" @click="nudge(-step)">−</button
        ><input
          ref="input"
          :id="`${id}-value`"
          type="number"
          inputmode="decimal"
          step="any"
          :value="value"
          :aria-invalid="!!wrong"
          :aria-describedby="`${id}-wrong`"
          @input="
            (e) => {
              value = (e.target as HTMLInputElement).value;
              wrong = '';
            }
          "
        /><button type="button" class="uv-habit-step" :aria-label="t.more" @click="nudge(step)">+</button>
      </div>
      <p :id="`${id}-wrong`" role="alert">{{ wrong }}</p>
      <label
        >{{ t.note
        }}<input
          :value="note"
          :maxlength="80"
          autocomplete="off"
          :placeholder="t.optional"
          @input="(e) => (note = (e.target as HTMLInputElement).value)"
      /></label>
      <div class="uv-habit-row">
        <button v-if="entry" type="button" :disabled="busy" @click="send(null)">{{ t.clear }}</button
        ><button type="button" @click="close">{{ t.cancel }}</button
        ><button type="submit" class="uv-habit-go" :aria-disabled="busy">{{ busy ? t.saving : t.save }}</button>
      </div>
    </form>
  </dialog>
</template>
