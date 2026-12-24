<script setup lang="ts">
import { ref } from "vue";
import DialogActions from "./DialogActions.vue";
import DialogButton from "./DialogButton.vue";
import "./dialog-set.css";

const { onSent, onCancel } = defineProps<{ onSent: (email: string) => void; onCancel: () => void }>();
/* focuses when it appears, as autofocus does on a page's first load */
const vAutofocus = {
  mounted: (el: HTMLElement, { value = true }) => {
    if (value !== false) el.focus();
  },
};

const email = ref("");
const error = ref("");
</script>

<template>
  <form
    novalidate
    @submit="
      (e) => {
        e.preventDefault();
        if (/^\S+@\S+\.\S{2,}$/.test(email)) onSent(email);
        else error = email ? 'That doesn\'t look like an email address.' : 'Enter an email address.';
      }
    "
  >
    <label for="uv-invite">Email</label
    ><input
      id="uv-invite"
      type="email"
      v-autofocus
      placeholder="name@company.com"
      :value="email"
      :aria-invalid="!!error"
      aria-describedby="uv-invite-error"
      @input="
        (e) => {
          email = (e.target as HTMLInputElement).value;
          error = '';
        }
      "
    />
    <p id="uv-invite-error" role="alert" class="uv-dialog-error">{{ error }}</p>
    <DialogActions
      ><DialogButton @click="onCancel">Cancel</DialogButton><DialogButton type="submit" tone="dark">Send invite</DialogButton></DialogActions
    >
  </form>
</template>
