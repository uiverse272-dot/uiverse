<script setup lang="ts">
import { computed, h, ref, shallowRef, useId, useTemplateRef } from "vue";
import { type CardDetails, type Field, groupNumber, isAmex, luhn, readExpiry, slash, TEXT } from "./credit-card";
import { RichText, type Rich } from "./rich";
import CreditCard from "./CreditCard.vue";
import DigitsInput from "./DigitsInput.vue";
import "./credit-card.css";

const { onSubmit, text, brand, mark, note } = defineProps<{
  /** reject with an Error to show its message */
  onSubmit: (card: CardDetails) => Promise<unknown>;
  /** any of the words in the form, to translate or reword */
  text?: Partial<typeof TEXT>;
  /** the name or logo at the top of the card */
  brand?: Rich;
  /** the network's logo at the bottom */
  mark?: Rich;
  /** small print on the back */
  note?: Rich;
}>();

const id = useId();
const t = computed(() => ({ ...TEXT, ...text }));
const card = shallowRef({ number: "", name: "", expiry: "", cvc: "" });
const errors = shallowRef<Partial<Record<Field, string>>>({});
const state = ref<"idle" | "busy" | "done">("idle");
const failed = ref("");
const back = ref(false);
const form = useTemplateRef<HTMLFormElement>("form");
const codeLength = computed(() => (isAmex(card.value.number) ? 4 : 3));

function check(field: Field, v = card.value[field]) {
  if (field === "number") return luhn(v) ? "" : t.value.badNumber;
  if (field === "name") return v.trim() ? "" : t.value.badName;
  if (field === "cvc") return v.length === codeLength.value ? "" : t.value.badCvc.replace("{n}", String(codeLength.value));
  const month = Number(v.slice(0, 2)),
    now = new Date();
  if (v.length !== 4 || month < 1 || month > 12) return t.value.badExpiry;
  return new Date(2000 + Number(v.slice(2)), month, 1) > now ? "" : t.value.expired; /* good until its month ends */
}
function change(field: Field, v: string) {
  if (state.value === "busy") return;
  card.value = { ...card.value, [field]: v };
  state.value = "idle";
  failed.value = "";
  if (errors.value[field]) errors.value = { ...errors.value, [field]: check(field, v) };
}
async function submit(e: SubmitEvent) {
  e.preventDefault();
  if (state.value !== "idle") return;
  const found = { number: check("number"), name: check("name"), expiry: check("expiry"), cvc: check("cvc") };
  errors.value = found;
  const first = (Object.keys(found) as Field[]).find((f) => found[f]);
  if (first) return (form.value!.elements.namedItem(first) as HTMLInputElement).focus();
  state.value = "busy";
  failed.value = "";
  try {
    await onSubmit({
      number: card.value.number,
      name: card.value.name.trim(),
      month: Number(card.value.expiry.slice(0, 2)),
      year: 2000 + Number(card.value.expiry.slice(2)),
      cvc: card.value.cvc,
    });
    state.value = "done";
  } catch (err) {
    failed.value = err instanceof Error ? err.message : String(err);
    state.value = "idle";
  }
}

const field = (name: Field) => ({
  id: `${id}-${name}`,
  name,
  "aria-invalid": !!errors.value[name],
  "aria-describedby": `${id}-${name}-err`,
});
const leave = (name: Field) => {
  if (card.value[name]) errors.value = { ...errors.value, [name]: check(name) };
};
const wrap = (name: Field, input: Rich, half?: boolean) =>
  h("div", { class: "uv-ccard-field", "data-half": half || undefined }, [
    h("label", { for: `${id}-${name}` }, [t.value[name]]),
    h(RichText, { of: input }),
    h("p", { id: `${id}-${name}-err` }, [errors.value[name]]),
  ]);
</script>

<template>
  <div class="uv-ccard-form">
    <form ref="form" novalidate @submit="submit">
      <CreditCard
        :number="card.number"
        :name="card.name"
        :expiry="slash(card.expiry)"
        :cvc="card.cvc"
        :brand="brand"
        :mark="mark"
        :note="note"
        :flipped="back"
        @flipped-change="(next) => (back = next)"
      />
      <div class="uv-ccard-fields">
        <RichText
          :of="
            () =>
              wrap(
                'number',
                h(DigitsInput, {
                  ...field('number'),
                  autoComplete: 'cc-number',
                  value: card.number,
                  format: groupNumber,
                  read: (d) => d.slice(0, isAmex(d) ? 15 : 19),
                  onDigits: (v) => change('number', v),
                  onBlur: () => leave('number'),
                }),
              )
          "
        /><RichText
          :of="
            () =>
              wrap(
                'name',
                h('input', {
                  ...field('name'),
                  autocomplete: 'cc-name',
                  dir: 'auto',
                  value: card.name,
                  onInput: (e: Event) => change('name', (e.target as HTMLInputElement).value),
                  onFocusout: () => leave('name'),
                }),
              )
          "
        /><RichText
          :of="
            () =>
              wrap(
                'expiry',
                h(DigitsInput, {
                  ...field('expiry'),
                  autoComplete: 'cc-exp',
                  placeholder: t.expiryHint,
                  value: card.expiry,
                  format: slash,
                  read: readExpiry,
                  onDigits: (v) => change('expiry', v),
                  onBlur: () => leave('expiry'),
                }),
                true,
              )
          "
        /><RichText
          :of="
            () =>
              wrap(
                'cvc',
                h(DigitsInput, {
                  ...field('cvc'),
                  autoComplete: 'cc-csc',
                  value: card.cvc,
                  format: String,
                  read: (d) => d.slice(0, codeLength),
                  onDigits: (v) => change('cvc', v),
                  onFocus: () => (back = true),
                  onBlur: () => {
                    back = false;
                    leave('cvc');
                  },
                }),
                true,
              )
          "
        /><button type="submit" class="uv-ccard-go" :aria-disabled="state !== 'idle'">
          <span aria-live="polite">{{ state === "busy" ? t.busy : state === "done" ? t.done : t.submit }}</span>
        </button>
        <p role="alert">{{ failed }}</p>
      </div>
    </form>
  </div>
</template>
