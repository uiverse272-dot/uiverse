<script lang="ts">
  import ConfirmDialog from "./ConfirmDialog.svelte";
  import Dialog from "./Dialog.svelte";
  import DialogButton from "./DialogButton.svelte";
  import InviteForm from "./InviteForm.svelte";
  import "./dialog-set.css";

  let open = $state<"" | "leave" | "wipe" | "invite">("");
  let log = $state("");
  const close = () => (open = "");
</script>

<div style="padding: 32px; background: #ffd43d; color: #141414; font: 16px/1.4 'Arial Narrow', 'Roboto Condensed', Arial, sans-serif">
  <h2 style="margin: 0 0 20px; font: 900 clamp(36px, 8vw, 60px)/.92 'Arial Black', Impact, sans-serif; letter-spacing: -.045em">
    Ask before<br />you leap.
  </h2>
  <div style="display: flex; flex-wrap: wrap; gap: 10px">
    <DialogButton onclick={() => (open = "leave")}>Question</DialogButton><DialogButton onclick={() => (open = "wipe")}>
      Delete
    </DialogButton><DialogButton onclick={() => (open = "invite")}>Short form</DialogButton>
  </div>
  <p role="status" style="min-height: 24px; margin: 18px 0 0; font-weight: 700">{log}</p>
  <ConfirmDialog
    open={open === "leave"}
    onClose={close}
    onConfirm={() => (log = "Draft saved. You left.")}
    title="Leave without publishing?"
    action="Leave"
    cancel="Keep writing"
  >
    <p>Your draft stays here. Nobody else can see it until you publish.</p>
  </ConfirmDialog><ConfirmDialog
    open={open === "wipe"}
    onClose={close}
    onConfirm={() => (log = "north-pier was deleted.")}
    title="Delete this project?"
    phrase="north-pier"
    action="Delete project"
  >
    <p>This removes 48 files and 6 people's access. You can't undo it.</p>
  </ConfirmDialog><Dialog open={open === "invite"} onClose={close} title="Invite someone">
    <p>They get an email with a link that works for 7 days.</p>
    <InviteForm
      onCancel={close}
      onSent={(email) => {
        log = `Invite sent to ${email}.`;
        close();
      }}
    />
  </Dialog>
</div>
