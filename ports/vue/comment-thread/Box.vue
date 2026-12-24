<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef } from "vue";
import "./comment-thread.css";

const {
  label,
  action,
  initial = "",
  placeholder,
  people,
  onSubmit,
  onCancel,
} = defineProps<{
  label: string;
  action: string;
  initial?: string;
  placeholder?: string;
  people: string[];
  onSubmit: (text: string) => void;
  onCancel?: () => void;
}>();

const id = useId();
const field = useTemplateRef<HTMLTextAreaElement>("field");
const text = ref(initial);
const typed = ref<string | null>(null);
const at = ref(0);
const names = computed(() =>
  typed.value === null
    ? []
    : people
        .filter(
          (n) =>
            n !== typed.value &&
            n
              .toLowerCase()
              .split(" ")
              .some((w) => w.startsWith(typed.value!.toLowerCase())),
        )
        .slice(0, 5),
);

function change(value: string, caret: number) {
  text.value = value;
  typed.value = /(?:^|[^\p{L}\p{N}])@([\p{L}\p{N}]*)$/u.exec(value.slice(0, caret))?.[1] ?? null;
  at.value = 0;
}
async function pick(name: string) {
  const el = field.value!,
    end = el.selectionStart,
    before = `${text.value.slice(0, end - typed.value!.length)}${name} `;
  (() => {
    text.value = before + text.value.slice(end);
    typed.value = null;
  })();
  await nextTick();
  el.setSelectionRange(before.length, before.length);
}
function submit() {
  const wasText = text.value;

  if (!wasText.trim()) return;
  text.value = "";
  typed.value = null;
  field.value?.focus();
  onSubmit(wasText.trim());
}
function onKeyDown(e: KeyboardEvent) {
  if (e.isComposing) return;
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (names.value.length && step) at.value = (at.value + step + names.value.length) % names.value.length;
  else if (names.value.length && (e.key === "Enter" || e.key === "Tab") && !e.shiftKey && !e.metaKey && !e.ctrlKey) pick(names.value[at.value]);
  else if (e.key === "Escape" && names.value.length) typed.value = null;
  else if (e.key === "Escape" && onCancel) onCancel();
  else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
  else return;
  e.preventDefault();
  e.stopPropagation();
}
</script>

<template>
  <div class="uv-cthr-box">
    <textarea
      ref="field"
      :rows="Math.min(8, text.split('\n').length)"
      :dir="text ? 'auto' : undefined"
      :aria-label="label"
      :placeholder="placeholder"
      :value="text"
      aria-autocomplete="list"
      :aria-controls="names.length ? `${id}-at` : undefined"
      :aria-activedescendant="names.length ? `${id}-${at}` : undefined"
      @focusin="
        (e) => !(e.target as HTMLTextAreaElement).selectionEnd && (e.target as HTMLTextAreaElement).setSelectionRange(text.length, text.length)
      "
      @input="(e) => change((e.target as HTMLTextAreaElement).value, (e.target as HTMLTextAreaElement).selectionStart)"
      @focusout="typed = null"
      @keydown="onKeyDown"
    ></textarea>
    <div v-if="names.length" class="uv-cthr-at" :id="`${id}-at`" role="listbox" aria-label="People to mention">
      <div
        v-for="(n, i) in names"
        :key="n"
        :id="`${id}-${i}`"
        role="option"
        :aria-selected="i === at"
        @pointerdown="(e) => e.preventDefault()"
        @pointermove="i !== at && (at = i)"
        @click="pick(n)"
      >
        {{ n }}
      </div>
    </div>
    <div>
      <span>@ to mention, **bold**, `code`</span><button v-if="onCancel" type="button" @click="onCancel">Cancel</button
      ><button type="button" class="uv-cthr-send" :disabled="!text.trim()" aria-keyshortcuts="Control+Enter Meta+Enter" @click="submit">
        {{ action }}
      </button>
    </div>
  </div>
</template>
