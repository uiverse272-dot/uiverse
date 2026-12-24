<script setup lang="ts">
import { computed, ref, shallowRef, useId, useTemplateRef } from "vue";
import { away, isLetter, type SelectOption, type Shared, words } from "./select-dropdown";
import { vHold } from "./hold";
import { useEffect } from "./effect";
import Icon from "./Icon.vue";
import Popup from "./Popup.vue";
import "./select-dropdown.css";

const {
  label,
  options = [],
  load,
  onCreate,
  search,
  name,
  required,
  disabled = undefined,
  placeholder = "Choose",
  hint,
  error,
  text,
  multi,
  value,
  initial,
  onChange,
} = defineProps<
  Shared & {
    multi: boolean;
    value?: string[];
    initial: string[];
    onChange: (values: string[]) => void;
  }
>();

const id = useId();
const t = computed(() => ({ ...words, ...text }));
const root = useTemplateRef<HTMLDivElement>("root");
const button = useTemplateRef<HTMLButtonElement>("button");
const chips = useTemplateRef<HTMLDivElement>("chips");
const first = shallowRef(initial);
const own = shallowRef(initial);
const open = shallowRef<{ typed: string } | null>(null);
const seen = shallowRef<SelectOption[]>([]);
const missing = ref("");
const fit = ref(Infinity);
const picked = computed(() => value ?? own.value);
const known = computed(() => [...options, ...seen.value.filter((s) => !options.some((o) => o.value === s.value))]);
const chosen = computed(() => picked.value.map((v) => known.value.find((o) => o.value === v) ?? { value: v, label: v, note: "" }));
const names = computed(() => chosen.value.map((o) => o.label).join(", "));
const problem = computed(() => error ?? (picked.value.length ? "" : missing.value));

useEffect(() => (open.value ? away(root.value!, () => (open.value = null)) : undefined), [open]);
useEffect(() => {
  const form = button.value?.form;
  const reset = () => {
    own.value = first.value;
    missing.value = "";
  };
  form?.addEventListener("reset", reset);
  return () => form?.removeEventListener("reset", reset);
}, [first]);
/* chips that do not fit wrap out of sight; count them */
useEffect(() => {
  if (!chips.value) return;
  const all = [...chips.value.children] as HTMLElement[];
  const watch = new ResizeObserver(() => (fit.value = all.filter((c) => c.offsetTop === all[0].offsetTop).length));
  watch.observe(chips.value.parentElement!);
  return () => watch.disconnect();
}, [names]);

const set = (values: string[]) => {
  own.value = values;
  onChange(values);
};

const onInvalid = (e: Event) => {
  e.preventDefault();
  missing.value = (e.currentTarget as HTMLInputElement).validationMessage;
  if (
    (e.currentTarget as HTMLInputElement).form?.querySelector("input:invalid, select:invalid, textarea:invalid") ===
    (e.currentTarget as HTMLInputElement)
  )
    button.value?.focus();
};
</script>

<template>
  <div class="uv-sel" ref="root" :data-bad="problem ? '' : undefined">
    <div class="uv-sel-top">
      <label :id="`${id}-label`" :for="id">{{ label }}</label
      ><small :id="`${id}-need`">{{ required ? t.required : t.optional }}</small>
    </div>
    <div class="uv-sel-box">
      <button
        ref="button"
        :id="id"
        type="button"
        class="uv-sel-open"
        :disabled="disabled"
        aria-haspopup="listbox"
        :aria-expanded="Boolean(open)"
        :aria-labelledby="`${id}-label ${id}-value`"
        :aria-describedby="`${id}-need ${id}-hint`"
        @click="open = open ? null : { typed: '' }"
        @keydown="
          (e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || isLetter(e)) {
              e.preventDefault();
              open = { typed: isLetter(e) ? e.key : '' };
            } else if (e.key === 'Backspace' && multi) set(picked.slice(0, -1));
          }
        "
      >
        <span :id="`${id}-value`" :class="multi && names ? 'uv-sel-sr' : undefined"
          ><i v-if="!names">{{ placeholder }}</i
          ><template v-else
            ><template v-if="multi">{{ names }}</template
            ><template v-else
              >{{ names }} <small v-if="chosen[0].note">{{ chosen[0].note }}</small></template
            ></template
          ></span
        >
      </button>
      <div v-if="multi && names" class="uv-sel-chips">
        <div ref="chips">
          <span v-for="(o, i) in chosen" :key="o.value" class="uv-sel-chip" :style="i < fit ? undefined : { visibility: 'hidden' }"
            ><span>{{ o.label }}</span
            ><button
              type="button"
              :tabindex="-1"
              :disabled="disabled"
              :aria-label="`${t.remove} ${o.label}`"
              @click="
                () => {
                  set(picked.filter((v) => v !== o.value));
                  button?.focus();
                }
              "
            >
              <Icon d="M6 6l12 12M18 6 6 18" /></button
          ></span>
        </div>
        <b aria-hidden="true"
          ><template v-if="chosen.length > fit">{{ `+${chosen.length - fit}` }}</template></b
        >
      </div>
      <Icon d="m6 9 6 6 6-6" />
    </div>
    <Popup
      v-if="open"
      :id="`${id}-o`"
      :label="label"
      :multi="multi"
      :options="known"
      :load="load"
      @create="onCreate"
      :searching="search || Boolean(load || onCreate)"
      :clearable="!required && picked.length > 0"
      :typed="open.typed"
      :t="t"
      :picked="picked"
      @pick="set"
      @remember="(o) => (seen = [...seen.filter((x) => x.value !== o.value), o])"
      :close="
        () => {
          open = null;
          button?.focus();
        }
      "
    />
    <p class="uv-sel-hint" :id="`${id}-hint`" aria-live="polite">{{ problem || hint }}</p>
    <template v-if="name && !disabled"><input v-for="v in picked" :key="v" type="hidden" :name="name" :value="v" /></template
    ><input
      v-if="required && !disabled"
      class="uv-sel-sr"
      required
      :tabindex="-1"
      aria-hidden="true"
      :aria-label="label"
      v-hold="picked.join()"
      :value="picked.join()"
      @invalid="onInvalid"
    />
  </div>
</template>
