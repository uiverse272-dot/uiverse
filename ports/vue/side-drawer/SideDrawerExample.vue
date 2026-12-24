<script setup lang="ts">
import { computed, ref, shallowRef } from "vue";
import Drawer from "./Drawer.vue";
import "./side-drawer.css";

const stays = [
  { who: "Salma Idris", when: "Tue 9 May", cabin: "Fir cabin", nights: 3, note: "Bringing a small dog." },
  { who: "The Okafors", when: "Wed 10 May", cabin: "Lake house", nights: 5, note: "" },
  { who: "Jonas Lind", when: "Fri 12 May", cabin: "Ridge hut", nights: 2, note: "Late arrival. Leave the porch light on." },
];

const notes = shallowRef(stays.map((s) => s.note));
const at = ref(0);
const open = ref(false);
const draft = ref("");
const dirty = computed(() => open.value && draft.value !== notes.value[at.value]);
const stay = computed(() => stays[at.value]);
const button = {
  height: "44px",
  border: 0,
  borderRadius: "10px",
  background: "#14202f",
  color: "#fff",
  font: "inherit",
  fontWeight: 600,
  cursor: "pointer",
} as const;

const onClick = (i: number) => () => {
  at.value = i;
  draft.value = notes.value[i];
  open.value = true;
};
const onClose = () => {
  if (dirty.value && !window.confirm("Discard your note?")) return false;
  open.value = false;
};
</script>

<template>
  <div
    style="
      max-width: 620px;
      padding: 26px;
      border-radius: 16px;
      background: #0e1c2f;
      color: #e9eef5;
      font:
        15px/1.4 &quot;Optima&quot;,
        &quot;Candara&quot;,
        &quot;Segoe UI&quot;,
        system-ui,
        sans-serif;
    "
  >
    <h2 style="margin: 0 0 14px; font-size: 26px; font-weight: 500">Arrivals this week</h2>
    <button
      v-for="(s, i) in stays"
      :key="s.who"
      type="button"
      @click="onClick(i)()"
      style="
        display: block;
        width: 100%;
        margin-bottom: 8px;
        padding: 13px 16px;
        border: 0;
        border-radius: 12px;
        background: #14263d;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
      "
    >
      <b>{{ s.who }}</b
      ><br /><span style="color: #9fb0c5">{{ s.cabin }}, {{ s.nights }} nights</span></button
    ><Drawer :open="open" :title="stay.who" :subtitle="`${stay.when}, ${stay.cabin}`" @close="onClose"
      ><p>Staying {{ stay.nights }} nights. The key code is {{ 4100 + at * 137 }}.</p>
      <label style="display: grid; gap: 6px; font-weight: 600"
        >Note for the team<textarea
          :value="draft"
          @input="(e) => (draft = (e.target as HTMLTextAreaElement).value)"
          :rows="4"
          style="padding: 10px 12px; border: 1px solid #b9ae97; border-radius: 10px; background: #fffdf8; font: inherit; font-weight: 400"
        ></textarea></label
      ><template #footer
        ><button
          type="button"
          :style="{ ...button, opacity: dirty ? 1 : 0.4 }"
          :disabled="!dirty"
          @click="notes = notes.map((n, i) => (i === at ? draft : n))"
        >
          Save note
        </button></template
      ></Drawer
    >
  </div>
</template>
