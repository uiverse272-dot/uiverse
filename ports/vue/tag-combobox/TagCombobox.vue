<script setup lang="ts">
/**
 * Multi-select combobox. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <TagCombobox label="Skills" :groups="[{ name: 'Design', color: '#ef8f6b', options: ['Type'] }]"
 *     :value="skills" @change="(v) => (skills = v)" :max="6" @create="(name) => save(name)" />
 *
 * Type to filter, Enter adds or removes, Backspace marks the last tag and then removes it.
 */
import { computed, h, ref, useId, useTemplateRef } from "vue";
import { type TagGroup } from "./tag-combobox";
import { RichText } from "./rich";
import { useEffect } from "./effect";
import Lit from "./Lit.vue";
import "./tag-combobox.css";

const {
  label,
  hint,
  groups,
  value,
  onChange,
  max = Infinity,
  onCreate,
  placeholder = "Add one",
} = defineProps<{
  label: string;
  hint?: string;
  groups: TagGroup[];
  value: string[];
  onChange: (value: string[]) => void;
  max?: number;
  /** offers "Create …" when nothing matches exactly; add the new name to your groups here */
  onCreate?: (name: string) => void;
  placeholder?: string;
}>();

const id = useId();
const query = ref("");
const at = ref(0);
const armed = ref(false);
const input = useTemplateRef<HTMLInputElement>("input");
const list = useTemplateRef<HTMLDivElement>("list");

const q = computed(() => query.value.trim());
const full = computed(() => value.length >= max);
const found = computed(() =>
  groups.map((g) => ({ ...g, options: g.options.filter((o) => o.toLowerCase().includes(q.value.toLowerCase())) })).filter((g) => g.options.length),
);
const known = computed(() => groups.some((g) => g.options.some((o) => o.toLowerCase() === q.value.toLowerCase())));
const canCreate = computed(() => Boolean(onCreate && q.value && !known.value));
const rows = computed(() => [...found.value.flatMap((g) => g.options), ...(canCreate.value ? [q.value] : [])]);
const active = computed(() => Math.min(at.value, rows.value.length - 1));
const color = (name: string) => groups.find((g) => g.options.includes(name))?.color ?? "var(--_a)";

/* keep the active row in view; only a keyboard move can take it out */
useEffect(() => {
  list.value?.querySelector("[data-at]")?.scrollIntoView({ block: "nearest" });
}, [active, q]);

function toggle(name: string) {
  const on = value.includes(name);
  if (!on && full.value) return;
  if (canCreate.value && name === q.value) onCreate?.(name);
  onChange(on ? value.filter((v) => v !== name) : [...value, name]);
  armed.value = false;
  if (query.value) {
    query.value = "";
    at.value = 0;
  }
}
function onKeyDown(e: KeyboardEvent) {
  const wasActive = active.value;

  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    if (rows.value.length) at.value = (wasActive + (e.key === "ArrowDown" ? 1 : -1) + rows.value.length) % rows.value.length;
  } else if (e.key === "Enter") {
    e.preventDefault();
    if (rows.value[wasActive]) toggle(rows.value[wasActive]);
  } else if (e.key === "Escape") query.value = "";
  else if (e.key === "Backspace" && !query.value && value.length) {
    if (armed.value) toggle(value[value.length - 1]);
    else armed.value = true;
  }
}
const option = (name: string, i: number, create = false) => {
  const on = value.includes(name);
  return h(
    "div",
    {
      key: create ? "create" : name,
      id: `${id}-${i}`,
      class: "uv-combo-opt",
      role: "option",
      "aria-selected": on,
      "aria-disabled": full.value && !on,
      "data-at": i === active.value || undefined,
      style: { "--c": color(name) },
      onPointermove: () => i !== active.value && (at.value = i),
      onClick: () => toggle(name),
    },
    [h("i"), h("span", [create ? `Create “${name}”` : h(Lit, { text: name, find: q.value })]), h("small", [create ? "New" : on ? "Added" : null])],
  );
};

const onInput = (e: Event) => {
  query.value = (e.target as HTMLInputElement).value;
  at.value = 0;
  armed.value = false;
};
</script>

<template>
  <div class="uv-combo">
    <label :for="id">{{ label }}</label>
    <p v-if="hint">{{ hint }}</p>
    <div class="uv-combo-field" @click="input?.focus()">
      <span
        v-for="(v, i) in value"
        :key="v"
        class="uv-combo-tag"
        :data-armed="(armed && i === value.length - 1) || undefined"
        :style="{ '--c': color(v) }"
        ><i></i>{{ v }}<button type="button" :aria-label="`Remove ${v}`" @click="toggle(v)">×</button></span
      ><input
        ref="input"
        :id="id"
        role="combobox"
        aria-expanded="true"
        :aria-controls="`${id}-list`"
        aria-autocomplete="list"
        :aria-activedescendant="rows.length ? `${id}-${active}` : undefined"
        autocomplete="off"
        :spellcheck="false"
        :placeholder="value.length ? '' : placeholder"
        :value="query"
        @keydown="onKeyDown"
        @input="onInput"
      />
    </div>
    <div
      class="uv-combo-list"
      :id="`${id}-list`"
      role="listbox"
      :aria-label="label"
      aria-multiselectable="true"
      ref="list"
      @mousedown="(e) => e.preventDefault()"
    >
      <div v-for="g in found" :key="g.name" role="group" :aria-label="g.name">
        <span aria-hidden="true">{{ g.name }}</span
        ><RichText v-for="o in g.options" :of="() => option(o, rows.indexOf(o))" />
      </div>
      <RichText v-if="canCreate" :of="() => option(q, rows.length - 1, true)" />
    </div>
    <div class="uv-combo-foot">
      <span role="status"
        >{{ value.length }}<template v-if="max < Infinity">{{ ` of ${max}` }}</template> added</span
      ><button
        type="button"
        @click="
          () => {
            onChange([]);
            input?.focus();
          }
        "
      >
        Clear
      </button>
    </div>
  </div>
</template>
