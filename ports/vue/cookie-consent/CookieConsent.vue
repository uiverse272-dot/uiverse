<script setup lang="ts">
/**
 * Cookie consent. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <CookieConsent :value="consent" @change="save" :categories="categories" />
 *
 * `null` means not asked yet and shows the banner. `undefined` means not known yet and shows nothing. It stores nothing itself; save the choices in `onChange`:
 *
 *   const consent = ref<CookieChoices | null>();
 *   onMounted(() => (consent.value = JSON.parse(localStorage.getItem("consent") ?? "null")));
 *   const save = (c: CookieChoices) => { localStorage.setItem("consent", JSON.stringify(c)); consent.value = c; };
 *
 * Load a script only once its category is true (`consent?.analytics`). Everything optional is off until chosen, and
 * Reject weighs the same as Accept: keep it that way, the law in many places asks for it. Render it first in the page, so the keyboard reaches it first.
 */
import { computed, ref, shallowRef, useId, useTemplateRef } from "vue";
import { type CookieCategory, type CookieChoices, TEXT } from "./cookie-consent";
import { useEffect } from "./effect";
import Icon from "./Icon.vue";
import "./cookie-consent.css";

const { value, onChange, categories, text } = defineProps<{
  /** null: not asked yet. undefined: still being read, so nothing shows */
  value: CookieChoices | null | undefined;
  /** called with every optional category, when the visitor rejects, accepts or saves */
  onChange: (choices: CookieChoices) => void;
  categories: CookieCategory[];
  /** your own words, or another language */
  text?: Partial<typeof TEXT>;
}>();

const id = useId();
const t = computed(() => ({ ...TEXT, ...text }));
const dialog = useTemplateRef<HTMLDialogElement>("dialog");
const privacy = useTemplateRef<HTMLButtonElement>("privacy");
let decided = false;
const draft = shallowRef<CookieChoices>({});
const note = ref("");
const optional = computed(() => categories.filter((c) => !c.required));
const summary = (choices: CookieChoices) =>
  t.value.summary(
    optional.value.filter((c) => choices[c.id]).map((c) => c.name),
    optional.value.length,
  );

/* the banner leaves with the button that was pressed: move on to the one that reopens it */
useEffect(() => {
  if (value && decided) privacy.value?.focus({ preventScroll: true });
  decided = false;
}, [() => value]);
useEffect(() => {
  if (!note.value) return;
  const timer = setTimeout(() => (note.value = ""), 5000);
  return () => clearTimeout(timer);
}, [note]);

const open = () => {
  draft.value = value ?? {};
  note.value = "";
  const el = dialog.value!;
  el.showModal();
  el.querySelector("h2")!.focus();
  el.querySelector(".uv-cook-body")!.scrollTop = 0;
};
const decide = (choose: (id: string) => boolean) => {
  const choices = Object.fromEntries(optional.value.map((c) => [c.id, choose(c.id)]));
  decided = true;
  dialog.value!.close();
  note.value = `${t.value.saved} ${summary(choices)}`;
  onChange(choices);
};
const reject = () => decide(() => false);
const accept = () => decide(() => true);
</script>

<template>
  <div class="uv-cook">
    <section v-if="value === null" class="uv-cook-banner" :aria-labelledby="`${id}-banner`">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M12 36C16 26 21 15 30 5" fill="none" stroke="#4c6848" stroke-width="1.5" stroke-linecap="round" />
        <path
          fill="#7f9673"
          d="M15.5 28c-4.5-.2-7.8-3-9-7 4.3-.3 8 2.5 9 7ZM19.8 20.3c-4.4-.5-7.3-3.3-8.3-7.3 4.2 0 7.5 3 8.3 7.3ZM24.3 13.3c-3.5-1-5.8-3.7-6.3-7.1 3.5.5 6 3.3 6.3 7.1Z"
        />
        <path fill="#4c6848" d="M16.7 26c.8-4.5 4.1-7.3 8.2-7.7 0 4.3-3.5 7.3-8.2 7.7ZM21.3 18c1-4.3 4.2-6.7 8.1-6.8-.3 4.1-3.7 6.8-8.1 6.8Z" />
      </svg>
      <div>
        <h2 :id="`${id}-banner`">{{ t.title }}</h2>
        <p>{{ t.intro }}</p>
        <div class="uv-cook-acts">
          <button type="button" class="uv-cook-btn" data-solid="true" @click="reject">{{ t.reject }}</button
          ><button type="button" class="uv-cook-btn" data-solid="true" @click="accept">{{ t.accept }}</button
          ><button type="button" class="uv-cook-text" aria-haspopup="dialog" @click="open">{{ t.choose }}</button>
        </div>
      </div>
    </section>
    <div class="uv-cook-corner">
      <button v-if="value" type="button" ref="privacy" aria-haspopup="dialog" @click="open">
        <Icon d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6zM9 12l2 2 4-4" />{{ t.privacy }}</button
      ><span role="status">{{ note }}</span>
    </div>
    <dialog
      ref="dialog"
      :aria-labelledby="`${id}-title`"
      :aria-describedby="`${id}-intro`"
      @click="(e) => e.target === (e.currentTarget as HTMLDialogElement) && (e.currentTarget as HTMLDialogElement).close()"
    >
      <div class="uv-cook-head">
        <div>
          <h2 :id="`${id}-title`" :tabindex="-1">{{ t.dialogTitle }}</h2>
          <p :id="`${id}-intro`">{{ value ? summary(value) : t.dialogIntro }}</p>
        </div>
        <button type="button" class="uv-cook-x" :aria-label="t.close" @click="dialog!.close()"><Icon d="M6 6l12 12M18 6 6 18" /></button>
      </div>
      <div class="uv-cook-body">
        <section v-for="c in categories" :key="c.id" class="uv-cook-cat" :aria-labelledby="`${id}-${c.id}`">
          <div>
            <div>
              <h3 :id="`${id}-${c.id}`">{{ c.name }}</h3>
              <p :id="`${id}-${c.id}-about`">{{ c.description }}</p>
            </div>
            <span v-if="c.required" class="uv-cook-always"><Icon d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3" />{{ t.always }}</span
            ><label v-else class="uv-cook-sw"
              ><span aria-hidden="true">{{ draft[c.id] ? t.on : t.off }}</span
              ><input
                type="checkbox"
                role="switch"
                :aria-labelledby="`${id}-${c.id}`"
                :aria-describedby="`${id}-${c.id}-about`"
                :checked="!!draft[c.id]"
                @change="(e) => (draft = { ...draft, [c.id]: (e.target as HTMLInputElement).checked })"
            /></label>
          </div>
          <details v-if="c.cookies?.length">
            <summary>{{ t.cookies(c.cookies.length) }}<Icon d="m6 9 6 6 6-6" /></summary>
            <ul role="list">
              <li v-for="k in c.cookies" :key="k.name">
                <code>{{ k.name }}</code
                >{{ k.purpose }}<span>{{ t.keptFor(k.keptFor) }}</span>
              </li>
            </ul>
          </details>
        </section>
      </div>
      <div class="uv-cook-foot">
        <button type="button" class="uv-cook-btn" @click="reject">{{ t.reject }}</button
        ><button type="button" class="uv-cook-btn" @click="accept">{{ t.accept }}</button
        ><button type="button" class="uv-cook-btn" data-solid="true" @click="decide((c) => !!draft[c])">{{ t.save }}</button>
      </div>
    </dialog>
  </div>
</template>
