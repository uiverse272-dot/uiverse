<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import { RichText, type Rich } from "./rich";
import type { ButtonProps } from "./types";
import Button from "./Button.vue";
import "./button-kit.css";

/** Runs `onAction`, shows `pending` until its promise settles, then `done` for a moment. */
defineOptions({ inheritAttrs: false });
const { onAction, pending, done } = defineProps<
  /* @vue-ignore */ Omit<ButtonProps, "onClick" | "icon"> & { onAction: () => Promise<unknown>; pending?: Rich; done?: Rich }
>();

const state = ref<"idle" | "busy" | "done">("idle");
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));

async function run() {
  if (state.value !== "idle") return;
  state.value = "busy";
  try {
    await onAction();
    state.value = "done";
    timer = setTimeout(() => (state.value = "idle"), 1600);
  } catch (error) {
    state.value = "idle";
    throw error;
  }
}
const at = (s: "idle" | "busy" | "done") => ({ "data-on": state.value === s || undefined, "aria-hidden": state.value !== s });
</script>

<template>
  <Button class="uv-btn-async" @click="run" :aria-busy="state === 'busy'" aria-live="polite" v-bind="$attrs"
    ><span v-bind="at('idle')"><slot /></span
    ><span v-bind="at('busy')"
      ><i class="uv-btn-spin"></i><slot name="pending"><RichText :of="pending" /></slot></span
    ><span v-bind="at('done')"
      ><svg viewBox="0 0 24 24"><path d="m5 13 4 4L19 7" /></svg><slot name="done"><RichText :of="done" /></slot></span
  ></Button>
</template>
