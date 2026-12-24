<script setup lang="ts">
/**
 * Arabic address form. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <ArabicAddressForm @save="(address) => save(address)" />
 *
 * Always right to left. The fields, their rules, the cities and the phone format come from `countries`,
 * so another country is one more entry. Arabic, Persian and English digits all work; the phone is saved
 * as +9665…. If `onSave` rejects, its message is shown under the form.
 */
import { computed, h, ref, shallowRef, useId, useTemplateRef } from "vue";
import { type Address, bars, blank, countries, type Country, type Key, national, spaced, western } from "./arabic-address";
import { RichText, type Rich } from "./rich";
import "./arabic-address.css";

const {
  onSave,
  start,
  title = "إلى أين نوصّل الطلب؟",
  action = "احفظ العنوان",
  countries: lands = countries,
} = defineProps<{
  onSave: (address: Address) => unknown;
  /** what is already known about the customer */
  start?: Partial<Address>;
  title?: string;
  action?: string;
  countries?: Country[];
}>();

const id = useId();
const form = useTemplateRef<HTMLFormElement>("form");
const land = shallowRef(lands.find((l) => l.id === start?.country) ?? lands[0]);
const values = shallowRef({ ...blank, ...start, phone: spaced(national(start?.phone ?? "", land.value), land.value) });
const left = shallowRef<Partial<Record<Key, boolean>>>({});
const state = ref<"" | "busy" | "sent">("");
const failed = ref("");

const clean = (key: Key) => {
  const text = values.value[key].trim();
  if (key === "phone") return national(text, land.value);
  return land.value.fields.find((f) => f.part === key)?.rule ? western(text).toUpperCase() : text;
};
const problem = (key: Key) => {
  const value = clean(key),
    field = land.value.fields.find((f) => f.part === key);
  if (!value) return "نحتاج هذا الحقل";
  if (key === "name") return /\s/.test(value) ? "" : "اكتب الاسم الأول واسم العائلة";
  if (key === "phone") return land.value.phone.rule.test(value) ? "" : `مثال: ${spaced(land.value.phone.example, land.value)}`;
  return !field?.rule || field.rule.test(value) ? "" : (field.hint ?? "الصيغة غير صحيحة");
};
const change = (key: Key, value: string) => {
  values.value = { ...values.value, [key]: value };
  state.value = "";
  failed.value = "";
};
function choose(next: Country) {
  const digits = national(values.value.phone, land.value);
  land.value = next;
  values.value = { ...blank, name: values.value.name, phone: next.phone.rule.test(digits) ? spaced(digits, next) : "" };
  left.value = { name: left.value.name };
  state.value = "";
  failed.value = "";
}
async function save(e: SubmitEvent) {
  e.preventDefault();
  if (state.value === "busy") return;
  const keys: Key[] = ["name", "phone", "city", ...land.value.fields.map((f) => f.part)],
    first = keys.find(problem);
  left.value = Object.fromEntries(keys.map((k) => [k, true]));
  if (first) return form.value?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  state.value = "busy";
  failed.value = "";
  try {
    await onSave({
      country: land.value.id,
      name: clean("name"),
      phone: land.value.dial + clean("phone"),
      city: values.value.city,
      area: clean("area"),
      street: clean("street"),
      code: clean("code"),
    });
    state.value = "sent";
  } catch (e) {
    state.value = "";
    failed.value = e instanceof Error ? e.message : String(e);
  }
}

const props = (key: Key) => ({
  id: `${id}-${key}`,
  name: key,
  value: values.value[key],
  "aria-invalid": Boolean(left.value[key] && problem(key)),
  "aria-describedby": `${id}-${key}-say`,
  disabled: state.value === "busy",
  onInput: (e: Event) => change(key, (e.target as HTMLInputElement | HTMLSelectElement).value),
  onFocusout: () => (left.value = { ...left.value, [key]: true }),
});
const field = (key: Key, label: string, control: Rich) => {
  const wrong = left.value[key] ? problem(key) : "";
  return h("div", { key: key, class: "uv-aadr-f", "data-bad": wrong ? "" : undefined, "data-good": problem(key) ? undefined : "" }, [
    h("label", { for: `${id}-${key}` }, [label]),
    h(RichText, { of: control }),
    h("small", { id: `${id}-${key}-say`, "aria-live": "polite" }, [wrong]),
  ]);
};
const line = (key: Key, label: string, before = "", after = "") =>
  h("p", { "data-empty": values.value[key].trim() ? undefined : "" }, [values.value[key].trim() ? `${before} ${values.value[key]}` : label, after]);
const made = computed(() => (["area", "street", "code"] as const).map((part) => land.value.fields.find((f) => f.part === part)));
const area = computed(() => made.value[0]);
const street = computed(() => made.value[1]);
const code = computed(() => made.value[2]);
</script>

<template>
  <div class="uv-aadr" dir="rtl" lang="ar">
    <div class="uv-aadr-in">
      <form ref="form" novalidate @submit="save">
        <h2>{{ title }}</h2>
        <fieldset aria-label="الدولة" :disabled="state === 'busy'">
          <label v-for="l in lands" :key="l.id"
            ><input type="radio" name="country" :value="l.id" :checked="l.id === land.id" @change="choose(l)" />{{ l.name }}</label
          >
        </fieldset>
        <RichText :of="() => field('name', 'الاسم الكامل', h('input', { ...props('name'), autocomplete: 'name' }))" /><RichText
          :of="
            () =>
              field(
                'phone',
                'رقم الجوّال',
                h('div', { class: 'uv-aadr-tel', dir: 'ltr' }, [
                  h('b', [land.dial]),
                  h('input', {
                    ...props('phone'),
                    value: values.phone,
                    type: 'tel',
                    autocomplete: 'tel-national',
                    placeholder: spaced(land.phone.example.replace(/0/g, 'X'), land),
                    onFocusout: () => {
                      change('phone', spaced(national(values.phone, land), land));
                      left = { ...left, phone: true };
                    },
                    onInput: (e: Event) =>
                      change(
                        'phone',
                        (e.target as HTMLInputElement).selectionStart === (e.target as HTMLInputElement).value.length
                          ? spaced(national((e.target as HTMLInputElement).value, land), land)
                          : (e.target as HTMLInputElement).value,
                      ),
                  }),
                ]),
              )
          "
        />
        <div class="uv-aadr-two">
          <RichText
            :of="
              () =>
                field(
                  'city',
                  'المدينة',
                  h('select', { ...props('city'), autocomplete: 'address-level2' }, [
                    h('option', { value: '' }, 'اختر المدينة'),
                    land.cities.map((c) => h('option', { key: c }, [c])),
                  ]),
                )
            "
          /><RichText
            v-for="f in land.fields"
            :of="
              () =>
                field(
                  f.part,
                  f.label,
                  h('input', {
                    ...props(f.part),
                    autocomplete: f.part === 'street' ? 'address-line1' : 'off',
                    inputmode: f.rule?.source.startsWith('^\\d') ? 'numeric' : undefined,
                  }),
                )
            "
          />
        </div>
        <button type="submit" :aria-busy="state === 'busy'">
          <span aria-live="polite">{{ state === "busy" ? "نحفظ العنوان…" : state === "sent" ? "حُفظ العنوان" : action }}</span>
        </button>
        <p v-if="failed" class="uv-aadr-fail" role="alert">{{ failed }}</p>
      </form>
      <div class="uv-aadr-box" aria-hidden="true" :data-sent="state === 'sent' ? '' : undefined">
        <div class="uv-aadr-tag">
          <RichText :of="() => line('name', 'الاسم')" /><RichText v-if="street" :of="() => line('street', street!.label)" /><RichText
            v-if="area"
            :of="() => line('area', area!.label, area!.prefix)"
          /><RichText :of="() => line('city', 'المدينة', '', `، ${land.name}`)" /><RichText
            v-if="code"
            :of="() => line('code', code!.label, code!.prefix)"
          />
          <p :data-empty="values.phone ? undefined : ''">
            <bdi dir="ltr">{{ land.dial }} {{ values.phone || spaced(land.phone.example.replace(/0/g, "X"), land) }}</bdi>
          </p>
          <span>تمّ الحفظ</span>
          <div>
            <svg viewBox="0 0 104 36"><path :d="bars(land.id + Object.values(values).join())" /></svg><strong>{{ land.id.toUpperCase() }}</strong>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
