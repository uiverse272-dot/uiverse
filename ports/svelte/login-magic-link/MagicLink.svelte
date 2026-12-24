<script lang="ts">
  /**
   * Sign-in by email link. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <MagicLink title="Sign in with your email" onSend={(email) => sendLink(email)} />
   *
   * No password. The address goes into an envelope, the envelope shuts, and the form says what to do
   * next: open the inbox, send it again after a wait, or fix a typo.
   */
  import "./login-magic-link.css";

  let {
    title,
    intro,
    onSend,
    wait = 30,
  }: {
    title: string;
    intro: string;
    onSend: (email: string) => void | Promise<void>;
    /** seconds before it can be sent again */ wait?: number;
  } = $props();

  const id = $props.id();
  let email = $state("");
  let sent = $state(false);
  let bad = $state("");
  let left = $state(0);
  let heading = $state<HTMLHeadingElement>();
  let input = $state<HTMLInputElement>();
  $effect(() => {
    if (!left) return;
    const t = setTimeout(() => (left = left - 1), 1000);
    return () => clearTimeout(t);
  });
  /* the field that had the focus is gone, so the new heading takes it and is read out */
  $effect(() => {
    if (sent) heading?.focus();
  });

  async function send(e?: SubmitEvent) {
    e?.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      bad = email.trim() ? "That address looks incomplete." : "Type your email address first.";
      return input?.focus();
    }
    bad = "";
    try {
      await onSend(email.trim());
      sent = true;
      left = wait;
    } catch {
      bad = "It didn't send. Try again in a moment.";
    }
  }
</script>

<section class="uv-lmag" data-sent={sent ? "" : undefined}>
  <div>
    <div class="uv-lmag-env" aria-hidden="true">
      <div class="uv-lmag-back"></div>
      <div class="uv-lmag-flap"></div>
      <div class="uv-lmag-letter">{email || "To: you"}</div>
      <div class="uv-lmag-pocket"></div>
    </div>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <h2 bind:this={heading} tabindex={-1}>{sent ? "Check your inbox" : title}</h2>
    <p>{sent ? `We sent a link to ${email.trim()}. It works once, for fifteen minutes.` : intro}</p>
    {#if sent}<div class="uv-lmag-next">
        <button type="button" disabled={left > 0} onclick={() => send()}>{left ? `Send again in ${left}s` : "Send it again"}</button><button
          type="button"
          onclick={() => {
            sent = false;
            left = 0;
            setTimeout(() => input?.focus());
          }}
        >
          Wrong address?
        </button>
      </div>{:else}<form novalidate onsubmit={send}>
        <label for={id}>Email</label><input
          {id}
          bind:this={input}
          type="email"
          autocomplete="email"
          value={email}
          aria-invalid={bad !== ""}
          aria-describedby={`${id}-bad`}
          oninput={(e) => {
            email = e.currentTarget.value;
            bad = "";
          }}
        /><button class="uv-lmag-go">Send the link</button>
        <p class="uv-lmag-err" id={`${id}-bad`} role="alert">{bad}</p>
      </form>{/if}
  </div>
</section>
