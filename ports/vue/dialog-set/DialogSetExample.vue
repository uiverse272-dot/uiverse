<script setup lang="ts">
import { ref } from "vue";
import ConfirmDialog from "./ConfirmDialog.vue";
import Dialog from "./Dialog.vue";
import DialogButton from "./DialogButton.vue";
import InviteForm from "./InviteForm.vue";
import "./dialog-set.css";

const open = ref<"" | "leave" | "wipe" | "invite">("");
const log = ref("");
const close = () => (open.value = "");
</script>

<template>
  <div
    style="
      padding: 32px;
      background: #ffd43d;
      color: #141414;
      font:
        16px/1.4 &quot;Arial Narrow&quot;,
        &quot;Roboto Condensed&quot;,
        Arial,
        sans-serif;
    "
  >
    <h2
      style="
        margin: 0 0 20px;
        font:
          900 clamp(36px, 8vw, 60px)/0.92 &quot;Arial Black&quot;,
          Impact,
          sans-serif;
        letter-spacing: -0.045em;
      "
    >
      Ask before<br />you leap.
    </h2>
    <div style="display: flex; flex-wrap: wrap; gap: 10px">
      <DialogButton @click="open = 'leave'">Question</DialogButton><DialogButton @click="open = 'wipe'">Delete</DialogButton
      ><DialogButton @click="open = 'invite'">Short form</DialogButton>
    </div>
    <p role="status" style="min-height: 24px; margin: 18px 0 0; font-weight: 700">{{ log }}</p>
    <ConfirmDialog
      :open="open === 'leave'"
      @close="close"
      @confirm="log = 'Draft saved. You left.'"
      title="Leave without publishing?"
      action="Leave"
      cancel="Keep writing"
      ><p>Your draft stays here. Nobody else can see it until you publish.</p></ConfirmDialog
    ><ConfirmDialog
      :open="open === 'wipe'"
      @close="close"
      @confirm="log = 'north-pier was deleted.'"
      title="Delete this project?"
      phrase="north-pier"
      action="Delete project"
      ><p>This removes 48 files and 6 people's access. You can't undo it.</p></ConfirmDialog
    ><Dialog :open="open === 'invite'" @close="close" title="Invite someone"
      ><p>They get an email with a link that works for 7 days.</p>
      <InviteForm
        @cancel="close"
        @sent="
          (email) => {
            log = `Invite sent to ${email}.`;
            close();
          }
        "
    /></Dialog>
  </div>
</template>
