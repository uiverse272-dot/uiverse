<script setup lang="ts">
/**
 * Code block with languages. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <CodeTabs label="Language" :samples="[{ name: 'Python', code: 'print(1)', lit: [1] }]" />
 *
 * The language someone picks is remembered, and every CodeTabs on the page follows it. `lit` lights
 * up line numbers and dims the rest. The colouring is a small matcher meant for short samples: pass
 * `highlight` to use a real highlighter.
 */
import { computed, ref, useId } from "vue";
import { colour, follow, KEY, type Sample, saved } from "./code-tabs";
import { RichText, type Rich } from "./rich";
import { useEffect } from "./effect";
import "./code-tabs.css";

const {
  samples,
  label = "Language",
  highlight,
} = defineProps<{
  samples: Sample[];
  label?: string;
  highlight?: (line: string) => Rich;
  /** drawn under the code, such as a Run button */
}>();

const id = useId();
const stored = ref<string | null>(null);
useEffect(() => {
  const read = () => (stored.value = saved());
  read();
  return follow(read);
});
const mine = ref(samples[0].name);
const wrap = ref(false);
const copied = ref(false);
const at = computed(() =>
  Math.max(
    0,
    samples.findIndex((s) => s.name === (stored.value ?? mine.value)),
  ),
);
const made = computed(() => samples[at.value]);
const code = computed(() => made.value.code);
const lit = computed(() => made.value.lit ?? []);

function pick(name: string) {
  mine.value = name;
  try {
    localStorage.setItem(KEY, name);
  } catch {}
  dispatchEvent(new Event(KEY));
}
async function copy() {
  await navigator.clipboard.writeText(code.value);
  copied.value = true;
  setTimeout(() => (copied.value = false), 1400);
}

const onKeydown = (i: number) => (e: KeyboardEvent) => {
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!d) return;
  e.preventDefault();
  const n = (i + d + samples.length) % samples.length;
  pick(samples[n].name);
  ((e.currentTarget as HTMLButtonElement).parentElement!.children[n] as HTMLElement).focus();
};
</script>

<template>
  <div class="uv-code" dir="ltr">
    <div class="uv-code-bar">
      <div role="tablist" :aria-label="label">
        <button
          v-for="(s, i) in samples"
          :key="s.name"
          :id="`${id}-${i}`"
          type="button"
          role="tab"
          :aria-selected="i === at"
          :aria-controls="`${id}-code`"
          :tabindex="i === at ? 0 : -1"
          @click="pick(s.name)"
          @keydown="(e) => onKeydown(i)(e)"
        >
          {{ s.name }}
        </button>
      </div>
      <button type="button" class="uv-code-tool" :aria-pressed="wrap" aria-label="Wrap long lines" @click="wrap = !wrap">
        <svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h13a3 3 0 0 1 0 6h-4m2-2-2 2 2 2M4 18h5" /></svg></button
      ><button type="button" class="uv-code-tool" :aria-label="copied ? 'Copied' : 'Copy code'" @click="copy">
        <svg viewBox="0 0 24 24">
          <path
            :d="
              copied
                ? 'm5 13 4 4 10-11'
                : 'M11 9h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3'
            "
          />
        </svg>
      </button>
    </div>
    <pre
      :id="`${id}-code`"
      role="tabpanel"
      :aria-labelledby="`${id}-${at}`"
      :tabindex="0"
      :data-wrap="wrap || undefined"
      :data-dim="lit.length > 0 || undefined"
    ><span v-for="(line, i) in code.split('\n')" :key="i" :data-lit="lit.includes(i + 1) || undefined"><RichText v-if="highlight" :of="highlight(line)" /><template v-else><template v-for="([kind, text], k) in colour(line)" :key="k"><span v-if="kind" :class="`uv-code-${kind}`">{{ text }}</span><template v-else>{{ text }}</template></template></template></span></pre>
    <slot />
  </div>
</template>
