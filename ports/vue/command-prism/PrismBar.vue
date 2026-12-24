<script setup lang="ts">
/**
 * Prism writing command bar. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <PrismBar :text="text" @text-change="(v) => (text = v)" :commands="[{ label: 'Uppercase', run: (t) => t.toUpperCase() }]" />
 *
 * Type to filter, arrows and Enter to run: the command rewrites the text below it. A command may
 * return a promise, for example from your model; Escape cancels it, and an error is shown with the
 * text left alone. `onAsk` also takes words that match no command.
 */
import { computed, onBeforeUnmount, ref, shallowRef, useId, useTemplateRef } from "vue";
import { type PrismCommand, type PrismResult } from "./command-prism";
import "./command-prism.css";

const {
  text,
  onTextChange,
  commands,
  onAsk,
  placeholder = "Ask Prism…",
  textLabel = "Working text",
} = defineProps<{
  text: string;
  onTextChange: (text: string) => void;
  commands: PrismCommand[];
  /** offered when the words match no command */
  onAsk?: (question: string, text: string, signal: AbortSignal) => PrismResult | Promise<PrismResult>;
  placeholder?: string;
  textLabel?: string;
}>();

const id = useId();
const query = ref("");
const at = ref(0);
const said = ref("");
const error = ref("");
const busy = ref(false);
const undo = shallowRef<{ from: string; to: string } | null>(null);
const input = useTemplateRef<HTMLInputElement>("input");
const list = useTemplateRef<HTMLDivElement>("list");
let job = null as AbortController | null;
onBeforeUnmount(() => job?.abort());

const q = computed(() => query.value.trim());
const rows = computed(() => {
  const rows = commands.filter((c) => c.label.toLowerCase().includes(q.value.toLowerCase()));
  if (!rows.length && onAsk) rows.push({ label: `Ask “${q.value}”`, run: (t, signal) => onAsk(q.value, t, signal) });
  return rows;
});

const search = (value: string) => {
  query.value = value;
  at.value = 0;
};
async function run(c: PrismCommand) {
  if (busy.value) return;
  const { signal } = (job = new AbortController());
  error.value = "";
  said.value = `${c.label}…`;
  busy.value = true;
  try {
    const result = await c.run(text, signal);
    if (signal.aborted) return;
    if (typeof result === "string") {
      undo.value = { from: text, to: result };
      onTextChange(result);
    }
    said.value = typeof result === "string" ? c.label : result.say;
    search("");
  } catch (e) {
    if (signal.aborted) return;
    error.value = e instanceof Error && e.message ? e.message : "That didn't work. Your text is unchanged.";
  }
  busy.value = false;
}
function onKeyDown(e: KeyboardEvent) {
  const wasAt = at.value;

  if (e.isComposing) return; /* Enter and arrows belong to the input method */
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (step && rows.value.length) {
    e.preventDefault();
    const to = (wasAt + step + rows.value.length) % rows.value.length;
    at.value = to;
    list.value!.children[to].scrollIntoView({ block: "nearest" });
  } else if (e.key === "Enter" && rows.value[wasAt]) {
    e.preventDefault();
    run(rows.value[wasAt]);
  } else if (e.key === "Escape" && busy.value) {
    job!.abort();
    busy.value = false;
    said.value = "Stopped";
  } else if (e.key === "Escape") search("");
}

const onClick = () => {
  onTextChange(undo.value!.from);
  undo.value = null;
  said.value = "Undone";
  input.value!.focus();
};
const onInput = (e: Event) => {
  onTextChange((e.target as HTMLTextAreaElement).value);
  said.value = "";
  error.value = "";
};
</script>

<template>
  <div class="uv-prism" :aria-busy="busy">
    <div class="uv-prism-ask">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 1c1.2 6.6 4.4 9.8 11 11-6.6 1.2-9.8 4.4-11 11-1.2-6.6-4.4-9.8-11-11 6.6-1.2 9.8-4.4 11-11Z" /></svg
      ><input
        ref="input"
        role="combobox"
        :aria-expanded="rows.length > 0"
        :aria-controls="`${id}-list`"
        aria-autocomplete="list"
        :aria-activedescendant="rows.length ? `${id}-${at}` : undefined"
        :aria-label="placeholder"
        :placeholder="placeholder"
        autocomplete="off"
        :spellcheck="false"
        :value="query"
        @input="(e) => search((e.target as HTMLInputElement).value)"
        @keydown="onKeyDown"
      /><kbd aria-hidden="true">esc</kbd>
    </div>
    <div class="uv-prism-list" :id="`${id}-list`" role="listbox" aria-label="Commands" ref="list">
      <div
        v-for="(c, i) in rows"
        :key="c.label"
        :id="`${id}-${i}`"
        role="option"
        :aria-selected="i === at"
        @pointermove="i !== at && (at = i)"
        @mousedown="(e) => e.preventDefault()"
        @click="run(c)"
      >
        {{ c.label }}<span aria-hidden="true">↵</span>
      </div>
    </div>
    <p v-if="!rows.length" class="uv-prism-none" role="status">No command called “{{ q }}”</p>
    <div class="uv-prism-text">
      <div>
        <p v-if="error" role="alert">{{ error }}</p>
        <p v-else role="status">{{ said || textLabel }}</p>
        <button v-if="undo && undo.to === text && !busy" type="button" @click="onClick">Undo</button>
      </div>
      <textarea dir="auto" :aria-label="textLabel" :value="text" :readonly="busy" @input="onInput"></textarea>
    </div>
  </div>
</template>
