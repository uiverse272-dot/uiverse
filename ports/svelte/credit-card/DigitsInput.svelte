<script lang="ts">
  import type { HTMLInputAttributes } from "svelte/elements";
  import { hold } from "./hold";
  import "./credit-card.css";

  /** Groups digits as you type, and keeps the caret beside the digit you are editing. */
  let {
    value,
    format,
    read,
    onDigits,
    ...props
  }: Omit<HTMLInputAttributes, "value" | "onChange"> & {
    value: string;
    format: (digits: string) => string;
    read: (digits: string, typed: string) => string;
    onDigits: (digits: string) => void;
  } = $props();

  let input = $state<HTMLInputElement>();
  let caret = null as number | null;
  let draws = $state(0);
  const shown = $derived(format(value));
  $effect(() => {
    void [value, draws]; /* after any change */
    if (caret === null) return;
    let at = 0;
    for (let n = 0; n < caret && at < shown.length; at++) if (/\d/.test(shown[at])) n++;
    input!.setSelectionRange(at, at);
    caret = null;
  });
</script>

<input
  {...props}
  data-n={undefined}
  bind:this={input}
  type="text"
  inputmode="numeric"
  dir="ltr"
  {@attach hold(() => shown)}
  value={shown}
  oninput={(e) => {
    const typed = e.currentTarget.value,
      only = (s: string) => s.replace(/\D/g, "");
    let before = only(typed.slice(0, e.currentTarget.selectionStart ?? typed.length)).length,
      digits = only(typed);
    /* deleting the space takes the digit next to it, or the key would seem to do nothing */
    if (digits === value && typed.length < shown.length) {
      if ((e as Event as InputEvent).inputType !== "deleteContentForward") before = Math.max(0, before - 1);
      digits = digits.slice(0, before) + digits.slice(before + 1);
    }
    const next = read(digits, typed);
    caret = before === digits.length ? next.length : before;
    onDigits(next);
    draws = draws + 1; /* also when nothing changed, to put the caret back */
  }}
/>
