<script lang="ts">
  /**
   * One-time code input. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <OtpInput label="6-digit code" onComplete={async (code) => (await verify(code)) || "That code didn't match."} />
   *
   * One real input drawn as boxes, so paste, autofill from a text message and screen readers just
   * work. `onComplete` returns true when the code is right, or the message to show; a wrong code
   * shakes and clears.
   */
  import { onMount, untrack } from "svelte";
  import { hold } from "./hold";
  import "./otp-input.css";

  let {
    onComplete,
    label,
    length = 6,
    hint = "",
    success = "Verified.",
    autoFocus,
  }: {
    onComplete: (code: string) => true | string | Promise<true | string>;
    label: string;
    length?: number;
    hint?: string;
    success?: string;
    autoFocus?: boolean;
  } = $props();

  const id = $props.id();
  let code = $state("");
  let mode = $state<"idle" | "busy" | "ok" | "bad">("idle");
  let error = $state("");
  let timer: ReturnType<typeof setTimeout> | undefined;
  onMount(() => () => clearTimeout(timer));

  async function change(raw: string) {
    if (mode !== "idle") return;
    const next = raw.replace(/\D/g, "").slice(0, length);
    code = next;
    if (next) error = "";
    if (next.length < length) return;
    mode = "busy";
    const answer = await onComplete(next);
    if (answer === true) {
      mode = "ok";
      return;
    }
    error = answer;
    mode = "bad";
    timer = setTimeout(() => {
      code = "";
      mode = "idle";
    }, 700);
  }
</script>

<div class="uv-otp" data-state={mode} data-error={error ? "" : undefined}>
  <div>
    <input
      inputmode="numeric"
      autocomplete="one-time-code"
      aria-label={label}
      aria-describedby={id}
      aria-invalid={error !== ""}
      {@attach (el) => {
        if (untrack(() => autoFocus)) el.focus();
      }}
      {@attach hold(() => code)}
      value={code}
      oninput={(e) => change(e.currentTarget.value)}
    />
    <div class="uv-otp-slots" aria-hidden="true">
      {#each { length } as _, i}<span
          data-at={i === Math.min(code.length, length - 1) || undefined}
          data-half={(length % 2 === 0 && i === length / 2) || undefined}
          style:--i={i}
        >
          {#if code[i]}<b>{code[i]}</b>{/if}
        </span>{/each}
    </div>
  </div>
  <p {id} role="status">{mode === "ok" ? success : error || hint}</p>
</div>
