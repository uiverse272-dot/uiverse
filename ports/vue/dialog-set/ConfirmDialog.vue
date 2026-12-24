<script setup lang="ts">
import type { DialogProps } from "./types";
import ConfirmBody from "./ConfirmBody.vue";
import Dialog from "./Dialog.vue";
import "./dialog-set.css";

/** For what can't be undone: the button unlocks once `phrase` is typed. Leave `phrase` out for a plain question. */
const {
  open,
  onClose,
  title,
  sticky,
  onConfirm,
  phrase,
  action = "Delete",
  cancel = "Cancel",
} = defineProps<DialogProps & { onConfirm: () => void; phrase?: string; action?: string; cancel?: string }>();
</script>

<template>
  <Dialog :open="open" @close="onClose" :title="title" :sticky="sticky || Boolean(phrase)"
    ><slot /><ConfirmBody
      :phrase="phrase"
      :action="action"
      :cancel="cancel"
      @cancel="onClose"
      @confirm="
        () => {
          onConfirm();
          onClose();
        }
      "
  /></Dialog>
</template>
