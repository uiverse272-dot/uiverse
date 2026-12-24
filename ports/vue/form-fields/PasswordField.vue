<script setup lang="ts">
import { computed, ref } from "vue";
import { passwordStrength } from "./form-fields";
import Field from "./Field.vue";
import "./form-fields.css";

/** A password field with a four-step strength meter. */
defineOptions({ inheritAttrs: false });
const { label, min = 10, onChange } = defineProps<{ label: string; min?: number; onChange?: (value: string) => void }>();

const score = ref(0);
const colour = computed(() => ["", "#b3261e", "#b86a00", "#4c8a2c", "#17704a"][score.value]);
</script>

<template>
  <Field
    type="password"
    :label="label"
    autocomplete="new-password"
    :hint="score ? `${['', 'Weak', 'Fair', 'Good', 'Strong'][score]} password.` : `At least ${min} characters.`"
    :check="(v) => (v.length < min ? `${min - v.length} more character${min - v.length === 1 ? '' : 's'} to go.` : '')"
    @change="
      (v) => {
        score = passwordStrength(v);
        onChange?.(v);
      }
    "
    v-bind="$attrs"
    ><div class="uv-field-meter" aria-hidden="true">
      <i v-for="n in [1, 2, 3, 4]" :key="n" :style="n <= score ? { background: colour } : undefined"></i></div
  ></Field>
</template>
