<script setup lang="ts">
/**
 * Date range picker. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <DateRangePicker label="Your stay" name="stay" today="2026-11-03" :min-nights="2" :unavailable="['2026-11-05']" :price="(day) => prices[day]" />
 *
 * Every date is a plain "YYYY-MM-DD" string, so no time zone can move it by a day. Pass `today` from
 * your server: the same markup then comes out on both sides. `unavailable` lists booked nights; a stay
 * may still end on the morning of one. `name="stay"` submits `stay-start` and `stay-end`.
 * `RangeCalendar` is the panel by itself, to show in the page.
 */
import { computed, ref, shallowRef, useId, useTemplateRef, type VNodeRef } from "vue";
import { type CalendarProps, type DateRange, formatter, nothing, shortDate, show, toDay, words } from "./date-range-picker";
import { vHold } from "./hold";
import { useEffect } from "./effect";
import RangeCalendar from "./RangeCalendar.vue";
import "./date-range-picker.css";

const {
  label,
  value,
  defaultValue = nothing,
  onChange,
  name,
  required,
  error,
  today,
  min,
  max,
  unavailable,
  minNights,
  price,
  currency,
  locale,
  weekStart,
  flexible,
  text,
} = defineProps<
  CalendarProps & {
    label: string;
    /** with `onChange`, keeps the dates in your own state; the end is null until it is picked */
    value?: DateRange;
    defaultValue?: DateRange;
    onChange?: (value: DateRange) => void;
    /** submits `name-start` and `name-end`, and `name-flex` with `flexible` */
    name?: string;
    required?: boolean;
    /** an error of your own */
    error?: string;
  }
>();

const id = useId();
const t = computed(() => ({ ...words, ...text }));
const root = useTemplateRef<HTMLDivElement>("root");
const initial = shallowRef(defaultValue);
const own = shallowRef(defaultValue);
const open = ref<"start" | "end" | null>(null);
const missing = ref(false);
const range = computed(() => value ?? own.value);
const whole = computed(() => Boolean(range.value.start && range.value.end));
const problem = computed(() => error ?? (missing.value && !whole.value ? t.value.required : ""));
const short = computed(() => formatter(locale ?? "en", shortDate));
const button = (side: string | null) => root.value?.querySelector<HTMLElement>(`[data-side="${side}"]`);
const shut = () => {
  const wasOpen = open.value;
  open.value = null;
  button(wasOpen)?.focus();
};

useEffect(() => {
  if (!open.value) return;
  const away = (e: Event) => {
    if (!root.value?.contains(e.target as Node)) open.value = null;
  };
  document.addEventListener("pointerdown", away);
  document.addEventListener("focusin", away);
  return () => {
    document.removeEventListener("pointerdown", away);
    document.removeEventListener("focusin", away);
  };
}, [open]);
useEffect(() => {
  const form = root.value?.closest("form");
  const reset = () => {
    own.value = initial.value;
    missing.value = false;
  };
  form?.addEventListener("reset", reset);
  return () => form?.removeEventListener("reset", reset);
}, [initial]);

const onInvalid = (e: Event) => {
  e.preventDefault();
  missing.value = true;
  if (
    (e.currentTarget as HTMLInputElement).form?.querySelector("input:invalid, select:invalid, textarea:invalid") ===
    (e.currentTarget as HTMLInputElement)
  )
    button(range.value.start ? "end" : "start")?.focus();
};
</script>

<template>
  <div class="uv-stay" ref="root">
    <div
      class="uv-stay-ends"
      role="group"
      :aria-label="label"
      :aria-describedby="`${id}-error`"
      :data-open="open ?? undefined"
      :data-bad="problem ? '' : undefined"
    >
      <button
        v-for="side in ['start', 'end'] as const"
        :key="side"
        type="button"
        :data-side="side"
        aria-haspopup="dialog"
        :aria-expanded="open === side"
        @click="open = open === side ? null : side"
      >
        <small>{{ t[side] }}</small><template v-if="range[side]"
          >{{ short(toDay(range[side])) }}<i v-if="range.flex">{{ " " }}±{{ range.flex }}</i></template
        ><span v-else data-empty="">{{ t.add }}</span>
      </button>
    </div>
    <div
      v-if="open"
      class="uv-stay-pop"
      popover="manual"
      :ref="show as VNodeRef"
      role="dialog"
      :aria-label="label"
      @keydown="
        (e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            shut();
          }
        }
      "
    >
      <RangeCalendar
        :key="open"
        :today="today"
        :min="min"
        :max="max"
        :unavailable="unavailable"
        :min-nights="minNights"
        :price="price"
        :currency="currency"
        :locale="locale"
        :week-start="weekStart"
        :flexible="flexible"
        :text="text"
        :focus-on="open"
        :value="range"
        @change="
          (v) => {
            own = v;
            onChange?.(v);
          }
        "
        @done="shut"
      />
    </div>
    <p class="uv-stay-error" :id="`${id}-error`" role="alert" :hidden="!problem">{{ problem }}</p>
    <template v-if="name && range.start && range.end"
      ><input type="hidden" :name="`${name}-start`" :value="range.start" /><input type="hidden" :name="`${name}-end`" :value="range.end" /><input
        v-if="flexible"
        type="hidden"
        :name="`${name}-flex`"
        :value="range.flex ?? 0" /></template
    ><input
      v-if="required"
      class="uv-stay-sr"
      required
      :tabindex="-1"
      aria-hidden="true"
      :aria-label="label"
      v-hold="whole ? 'ok' : ''"
      :value="whole ? 'ok' : ''"
      @invalid="onInvalid"
    />
  </div>
</template>
