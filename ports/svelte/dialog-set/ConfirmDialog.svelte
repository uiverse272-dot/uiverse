<script lang="ts">
  import type { DialogProps } from "./types";
  import ConfirmBody from "./ConfirmBody.svelte";
  import Dialog from "./Dialog.svelte";
  import "./dialog-set.css";

  /** For what can't be undone: the button unlocks once `phrase` is typed. Leave `phrase` out for a plain question. */
  let {
    open,
    onClose,
    title,
    sticky,
    onConfirm,
    phrase,
    action = "Delete",
    cancel = "Cancel",
    children,
  }: DialogProps & { onConfirm: () => void; phrase?: string; action?: string; cancel?: string } = $props();
</script>

<Dialog {open} {onClose} {title} sticky={sticky || Boolean(phrase)}>
  {@render children?.()}<ConfirmBody
    {phrase}
    {action}
    {cancel}
    onCancel={onClose}
    onConfirm={() => {
      onConfirm();
      onClose();
    }}
  />
</Dialog>
