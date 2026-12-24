<script setup lang="ts">
/**
 * Install call to action. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <InstallCta title="One command, then lunch." :commands="{ npm: 'npm i tidewatch', bun: 'bun add tidewatch' }" />
 *
 * Tabs for each package manager, and one button that copies the command on show. The tabs are radio
 * buttons, so arrow keys work.
 */
import { computed, ref, useId } from "vue";
import "./cta-install.css";

const { title, commands, note, link } = defineProps<{
  title: string;
  /** by the name of its tab */
  commands: Record<string, string>;
  note: string;
  link: { label: string; href: string };
}>();

const id = useId();
const names = computed(() => Object.keys(commands));
const pick = ref(names.value[0]);
const said = ref("Copy");
async function copy() {
  /* the clipboard is refused on an insecure page: the command stays selectable */
  said.value = await navigator.clipboard.writeText(commands[pick.value]).then(
    () => "Copied",
    () => "Select it",
  );
  setTimeout(() => (said.value = "Copy"), 1800);
}
</script>

<template>
  <section class="uv-cins">
    <div class="uv-cins-in">
      <h2>{{ title }}</h2>
      <div class="uv-cins-box" dir="ltr">
        <fieldset>
          <legend>Package manager</legend>
          <label v-for="n in names" :key="n"
            ><input type="radio" :name="id" :value="commands[n]" :checked="n === pick" @change="pick = n" />{{ n }}</label
          >
        </fieldset>
        <div class="uv-cins-line">
          <code :tabindex="0">{{ commands[pick] }}</code
          ><button type="button" @click="copy">
            <span aria-live="polite">{{ said }}</span>
          </button>
        </div>
      </div>
      <p class="uv-cins-more">
        <span>{{ note }}</span
        ><a :href="link.href">{{ link.label }}</a>
      </p>
    </div>
  </section>
</template>
