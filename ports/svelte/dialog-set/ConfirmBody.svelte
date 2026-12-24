<script lang="ts">
  import DialogActions from "./DialogActions.svelte";
  import DialogButton from "./DialogButton.svelte";
  import "./dialog-set.css";

  let {
    phrase,
    action,
    cancel,
    onCancel,
    onConfirm,
  }: { phrase?: string; action: string; cancel: string; onCancel: () => void; onConfirm: () => void } = $props();

  const id = $props.id();
  let typed = $state("");
  const ready = $derived(!phrase || typed === phrase);
</script>

<form
  onsubmit={(e) => {
    e.preventDefault();
    if (ready) onConfirm();
  }}
>
  {#if phrase}<label for={id}>Type <code>{phrase}</code> to confirm</label><input
      {id}
      {@attach (el) => el.focus()}
      autocomplete="off"
      autocapitalize="none"
      spellcheck={false}
      value={typed}
      oninput={(e) => (typed = e.currentTarget.value)}
    />{/if}<DialogActions>
    <DialogButton onclick={onCancel}>{cancel}</DialogButton><DialogButton type="submit" tone={phrase ? "danger" : "dark"} disabled={!ready}>
      {action}
    </DialogButton>
  </DialogActions>
</form>
