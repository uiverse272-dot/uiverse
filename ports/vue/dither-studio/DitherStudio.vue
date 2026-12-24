<script setup lang="ts">
import { computed, ref, shallowRef, useId, useTemplateRef } from "vue";
import { type DitherMethod, INKS, METHODS, pears } from "./dither-studio";
import type { DitherImageProps } from "./types";
import DitherImage from "./DitherImage.vue";
import "./dither-studio.css";

defineOptions({ inheritAttrs: false });
const {
  src = pears,
  alt = "Pears in a bowl",
  title = "Two inks",
  inks = INKS,
} = defineProps<{
  src?: DitherImageProps["src"];
  alt?: string;
  title?: string;
  inks?: Record<string, [string, string]>;
}>();

const id = useId();
const view = useTemplateRef<HTMLDivElement>("view");
const method = ref<DitherMethod>("scatter");
const size = ref(2);
const contrast = ref(108);
const name = ref(Object.keys(inks)[0]);
const photo = shallowRef<File>();
const note = ref("");
const ink = computed(() => inks[name.value] ?? Object.values(inks)[0]);

const save = () =>
  view.value?.querySelector("canvas")?.toBlob((blob) => {
    if (!blob) {
      note.value = "That didn't save";
      return;
    }
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: "two-inks.png" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    note.value = "Saved as two-inks.png";
  });

const onChange = (e: Event) => {
  const f = (e.target as HTMLInputElement).files?.[0];
  if (f) {
    photo.value = f;
    note.value = "";
  }
  (e.target as HTMLInputElement).value = "";
};
</script>

<template>
  <div class="uv-dith-studio" :style="{ '--_paper': ink[0], '--_ink': ink[1] }" v-bind="$attrs">
    <div class="uv-dith-body" ref="view">
      <DitherImage
        :src="photo ?? src"
        :alt="photo ? 'Your photo, redrawn in two inks' : `${alt}, redrawn in two inks`"
        :method="method"
        :size="size"
        :contrast="contrast"
        :colors="ink"
        @error="
          () => {
            photo = undefined;
            note = 'Can\'t read that one';
          }
        "
      />
      <div class="uv-dith-set">
        <h2>{{ title }}</h2>
        <fieldset class="uv-dith-how">
          <legend>Method</legend>
          <label v-for="m in Object.keys(METHODS) as DitherMethod[]" :key="m"
            ><input type="radio" :name="`${id}m`" :checked="m === method" @change="method = m" />{{ METHODS[m] }}</label
          >
        </fieldset>
        <fieldset class="uv-dith-dye">
          <legend>Inks</legend>
          <input
            v-for="[n, [p, i]] in Object.entries(inks)"
            :key="n"
            type="radio"
            :name="`${id}i`"
            :aria-label="n"
            :title="n"
            :checked="n === name"
            @change="name = n"
            :style="{ '--_p': p, '--_i': i }"
          />
        </fieldset>
        <label>Size<input type="range" :min="2" :max="14" :value="size" @input="(e) => (size = +(e.target as HTMLInputElement).value)" /></label
        ><label
          >Contrast<input type="range" :min="50" :max="220" :value="contrast" @input="(e) => (contrast = +(e.target as HTMLInputElement).value)"
        /></label>
        <div class="uv-dith-end">
          <label>Use a photo<input type="file" accept="image/*" @change="onChange" /></label><button type="button" @click="save">Save PNG</button>
          <p aria-live="polite">{{ note }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
