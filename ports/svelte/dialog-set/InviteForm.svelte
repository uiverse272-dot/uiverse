<script lang="ts">
  import DialogActions from "./DialogActions.svelte";
  import DialogButton from "./DialogButton.svelte";
  import "./dialog-set.css";

  let { onSent, onCancel }: { onSent: (email: string) => void; onCancel: () => void } = $props();

  let email = $state("");
  let error = $state("");
</script>

<form
  novalidate
  onsubmit={(e) => {
    e.preventDefault();
    if (/^\S+@\S+\.\S{2,}$/.test(email)) onSent(email);
    else error = email ? "That doesn't look like an email address." : "Enter an email address.";
  }}
>
  <label for="uv-invite">Email</label><input
    id="uv-invite"
    type="email"
    {@attach (el) => el.focus()}
    placeholder="name@company.com"
    value={email}
    aria-invalid={!!error}
    aria-describedby="uv-invite-error"
    oninput={(e) => {
      email = e.currentTarget.value;
      error = "";
    }}
  />
  <p id="uv-invite-error" role="alert" class="uv-dialog-error">{error}</p>
  <DialogActions>
    <DialogButton onclick={onCancel}>Cancel</DialogButton><DialogButton type="submit" tone="dark">Send invite</DialogButton>
  </DialogActions>
</form>
