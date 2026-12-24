<script setup lang="ts">
import { type Shared } from "./select-dropdown";
import Picker from "./Picker.vue";
import "./select-dropdown.css";

defineOptions({ inheritAttrs: false });
const {
  value,
  defaultValue = [],
  onChange,
} = defineProps</* @vue-ignore */ Shared & { value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void }>();
</script>

<template>
  <Picker v-bind="$attrs as Shared" multi :value="value" :initial="defaultValue" @change="(v) => onChange?.(v)" />
</template>
