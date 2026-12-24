<script setup lang="ts">
/**
 * Select and menu family. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Select label="Site lead" name="lead" required :options="[{ value: '4', label: 'Emeka Obi', note: 'Foreman' }]" />
 *
 * `Select` holds one value, `MultiSelect` a list; both take `value` + `onChange` or `defaultValue`,
 * and `name` submits them with the form around them. `load` fetches options page by page, `onCreate`
 * offers to add what was typed. `ActionMenu` is a button with nested menus. All of them open in the
 * browser's top layer, so nothing clips them, and flip at the window's edges.
 */
import { type Shared } from "./select-dropdown";
import Picker from "./Picker.vue";
import "./select-dropdown.css";

defineOptions({ inheritAttrs: false });
const { value, defaultValue, onChange } = defineProps<
  /* @vue-ignore */ Shared & { value?: string | null; defaultValue?: string; onChange?: (value: string | null) => void }
>();

const list = (v?: string | null) => (v ? [v] : []);
</script>

<template>
  <Picker
    v-bind="$attrs as Shared"
    :multi="false"
    :value="value === undefined ? undefined : list(value)"
    :initial="list(defaultValue)"
    @change="(v) => onChange?.(v[0] ?? null)"
  />
</template>
