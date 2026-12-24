<script setup lang="ts">
import { computed, ref, useId } from "vue";
import DialogActions from "./DialogActions.vue";
import DialogButton from "./DialogButton.vue";
import "./dialog-set.css";

const { phrase, action, cancel, onCancel, onConfirm } = defineProps<{
  phrase?: string;
  action: string;
  cancel: string;
  onCancel: () => void;
  onConfirm: () => void;
}>();
/* focuses when it appears, as autofocus does on a page's first load */
const vAutofocus = {
  mounted: (el: HTMLElement, { value = true }) => {
    if (value !== false) el.focus();
  },
};

const id = useId();
const typed = ref("");
const ready = computed(() => !phrase || typed.value === phrase);
</script>

<template>
  <form
    @submit="
      (e) => {
        e.preventDefault();
        if (ready) onConfirm();
      }
    "
  >
    <template v-if="phrase"
      ><label :for="id"
        >Type <code>{{ phrase }}</code> to confirm</label
      ><input
        :id="id"
        v-autofocus
        autocomplete="off"
        autocapitalize="none"
        :spellcheck="false"
        :value="typed"
        @input="(e) => (typed = (e.target as HTMLInputElement).value)" /></template
    ><DialogActions
      ><DialogButton @click="onCancel">{{ cancel }}</DialogButton
      ><DialogButton type="submit" :tone="phrase ? 'danger' : 'dark'" :disabled="!ready">{{ action }}</DialogButton></DialogActions
    >
  </form>
</template>
