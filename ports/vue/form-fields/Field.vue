<script setup lang="ts">
/**
 * Form field set. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Field label="Work email" type="email" :check="(v) => (v.includes('@') ? '' : 'Add the @.')" />
 *
 * A field waits until you leave it before it complains, then clears as you fix it. `check` returns
 * an error, or "" when the value is fine, and may be async. The form uses the browser's own
 * validation, so an invalid field stops the submit and takes the focus.
 */
import { computed, onBeforeUnmount, ref, useId, useTemplateRef } from "vue";
import { type Check } from "./form-fields";
import { RichText, type Rich } from "./rich";
import "./form-fields.css";

defineOptions({ inheritAttrs: false });
const {
  label,
  hint,
  aside,
  prefix,
  check,
  onChange,
  multiline,
  defaultValue = "",
  type = "text",
  required = undefined,
  maxlength: maxLength,
} = defineProps<
  { defaultValue?: string | number | readonly string[]; required?: boolean; maxlength?: number } & {
    type?: string;
    label: string;
    hint?: Rich;
    /** a second word beside the label, such as "Optional" */
    aside?: Rich;
    /** text before the value, such as "@" or "https://" */
    prefix?: Rich;
    check?: Check;
    onChange?: (value: string) => void;
    /** draws a textarea that grows, with a counter when there is a maxLength */
    multiline?: boolean;
    /** drawn between the box and the message */
  }
>();

const id = useId();
const value = ref(String(defaultValue));
const state = ref<"idle" | "busy" | "ok" | "bad">("idle");
const error = ref("");
const shown = ref(false);
const input = useTemplateRef<HTMLInputElement | HTMLTextAreaElement>("input");
let run = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));

async function test(v: string) {
  const turn = ++run;
  clearTimeout(timer);
  const missing = required && !v.trim() ? `Enter ${label.toLowerCase()}.` : "";
  const answer = missing || (v && check ? check(v) : "");
  if (typeof answer !== "string") state.value = "busy";
  const text = await answer;
  if (turn !== run) return; /* a newer value is being checked */
  input.value?.setCustomValidity(text);
  error.value = text;
  state.value = text ? "bad" : v ? "ok" : "idle";
}
function change(v: string) {
  const wasState = state.value;

  value.value = v;
  onChange?.(v);
  run++;
  input.value?.setCustomValidity("");
  if (wasState !== "bad") state.value = "idle";
  /* once a field has complained it re-checks as you type, a beat after you pause */
  clearTimeout(timer);
  if (wasState === "bad") timer = setTimeout(() => test(v), 250);
}

const secret = computed(() => type === "password");
const leave = () => {
  if (value.value) void test(value.value);
};
/* our message replaces the browser's bubble, and with it the browser's focus on the first bad field */
function refuse(e: Event) {
  e.preventDefault();
  if (
    (e.currentTarget as HTMLInputElement | HTMLTextAreaElement).form?.querySelector("input:invalid, select:invalid, textarea:invalid") ===
    (e.currentTarget as HTMLInputElement | HTMLTextAreaElement)
  )
    (e.currentTarget as HTMLInputElement | HTMLTextAreaElement).focus();
  void test(value.value);
}
</script>

<template>
  <div class="uv-field" :data-state="state">
    <label :for="id"
      >{{ label
      }}<i
        ><template v-if="aside != null || $slots.aside"
          ><slot name="aside"><RichText :of="aside" /></slot></template
        ><template v-else
          ><template v-if="multiline && maxLength">{{ `${value.length} / ${maxLength}` }}</template></template
        ></i
      ></label
    >
    <div class="uv-field-box">
      <span v-if="prefix || $slots.prefix"
        ><slot name="prefix"><RichText :of="prefix" /></slot></span
      ><textarea
        v-if="multiline"
        v-bind="$attrs"
        :id="id"
        ref="input"
        :value="value"
        :maxlength="maxLength"
        :aria-invalid="state === 'bad'"
        :aria-describedby="`${id}-msg`"
        :required="required"
        :rows="2"
        @input="(e) => change((e.target as HTMLTextAreaElement).value)"
        @focusout="leave"
        @invalid="refuse"
      ></textarea
      ><input
        v-else
        v-bind="$attrs"
        :id="id"
        ref="input"
        :value="value"
        :maxlength="maxLength"
        :aria-invalid="state === 'bad'"
        :aria-describedby="`${id}-msg`"
        :required="required"
        :type="secret && shown ? 'text' : type"
        @input="(e) => change((e.target as HTMLInputElement).value)"
        @focusout="leave"
        @invalid="refuse"
      /><button v-if="secret" type="button" :aria-pressed="shown" @click="shown = !shown">{{ shown ? "Hide" : "Show" }}</button
      ><svg v-else-if="!multiline" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 4 4L19 7" /></svg>
    </div>
    <slot />
    <p class="uv-field-msg" :id="`${id}-msg`" aria-live="polite">
      <template v-if="state === 'bad'">{{ error }}</template
      ><template v-else
        ><template v-if="state === 'busy'">{{ "Checking…" }}</template
        ><template v-else
          ><slot name="hint"><RichText :of="hint" /></slot></template
      ></template>
    </p>
  </div>
</template>
