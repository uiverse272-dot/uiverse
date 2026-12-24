<script setup lang="ts">
/**
 * School sign-up, right to left. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <SchoolSignup title="…" intro="…" :roles="roles" :countries="countries" @join="(values) => save(values)" />
 *
 * Phone numbers may be typed in Arabic or Latin digits, with or without the leading zero: `onJoin`
 * always gets the same clean number. Errors name the problem and the focus goes to the first one.
 */
import { ref, shallowRef, useId, useTemplateRef } from "vue";
import { type Country, type Joined, toDigits } from "./signup-arabic-school";
import { RichText, type Rich } from "./rich";
import "./signup-arabic-school.css";

const { title, intro, roles, countries, onJoin } = defineProps<{
  title: string;
  intro: string;
  roles: { name: string; art?: Rich }[];
  countries: Country[];
  /** resolves to the message to show */
  onJoin: (values: Joined) => string | Promise<string>;
}>();

const id = useId();
const form = useTemplateRef<HTMLFormElement>("form");
const bad = shallowRef<{ name?: string; phone?: string }>({});
const said = ref("");
async function submit(e: SubmitEvent) {
  e.preventDefault();
  const data = new FormData(e.currentTarget as HTMLFormElement),
    name = String(data.get("name")).trim();
  const country = countries.find((c) => c.code === data.get("code"))!;
  const digits = toDigits(String(data.get("phone"))).replace(/^0/, "");
  const next: typeof bad.value = {};
  if (!name) next.name = "اكتب اسمك أولًا.";
  if (digits.length !== country.length) next.phone = digits ? `رقم ${country.name} من ${country.length} أرقام بعد الصفر.` : "اكتب رقم هاتفك.";
  bad.value = next;
  said.value = "";
  const first = next.name ? "name" : next.phone ? "phone" : "";
  if (first) return (form.value!.elements.namedItem(first) as HTMLElement).focus();
  said.value = await onJoin({ role: String(data.get("role")), name, phone: country.code + digits });
}
</script>

<template>
  <section class="uv-sgar" dir="rtl" lang="ar">
    <form ref="form" novalidate @submit="submit">
      <h2>{{ title }}</h2>
      <p>{{ intro }}</p>
      <fieldset>
        <legend>من أنت؟</legend>
        <div class="uv-sgar-roles">
          <label v-for="(r, i) in roles" :key="r.name"
            ><input type="radio" name="role" :value="r.name" :defaultChecked.prop="i === 0" /><RichText :of="r.art" />{{ r.name }}</label
          >
        </div>
      </fieldset>
      <div class="uv-sgar-f">
        <label :for="`${id}-n`">الاسم</label
        ><input :id="`${id}-n`" name="name" autocomplete="name" :aria-invalid="!!bad.name" :aria-describedby="`${id}-nb`" />
        <p class="uv-sgar-err" :id="`${id}-nb`">{{ bad.name }}</p>
      </div>
      <div class="uv-sgar-f">
        <label :for="`${id}-p`">رقم الهاتف</label>
        <div class="uv-sgar-tel">
          <select name="code" aria-label="الدولة">
            <option v-for="c in countries" :key="c.code" :value="c.code">{{ c.name }}</option></select
          ><input :id="`${id}-p`" name="phone" type="tel" autocomplete="tel-national" :aria-invalid="!!bad.phone" :aria-describedby="`${id}-pb`" />
        </div>
        <p class="uv-sgar-err" :id="`${id}-pb`">{{ bad.phone }}</p>
      </div>
      <button class="uv-sgar-go">أنشئ الحساب</button>
      <p class="uv-sgar-say" role="status">{{ said }}</p>
    </form>
  </section>
</template>
