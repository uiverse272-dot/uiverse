<script lang="ts">
  /**
   * Tear-off ticket. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <TicketCta title="Build a boat in a weekend" {facts} action="Save my place" done="See you Saturday." onClaim={claim} />
   *
   * Pressing the button tears the stub off. `onClaim` may return a promise: the stub tears when it
   * resolves, and stays if it fails.
   */
  import "./cta-ticket.css";

  let {
    title,
    facts,
    offer,
    note,
    action,
    done,
    onClaim,
  }: {
    title: string;
    facts: [label: string, value: string][];
    offer: string;
    note: string;
    action: string;
    /** what the button says once it's torn */
    done: string;
    onClaim?: () => void | Promise<void>;
  } = $props();

  let mode = $state<"idle" | "busy" | "done">("idle");
  async function claim() {
    mode = "busy";
    try {
      await onClaim?.();
      mode = "done";
    } catch {
      mode = "idle";
    }
  }
</script>

<section class="uv-ctik" data-state={mode}>
  <div class="uv-ctik-in">
    <div class="uv-ctik-main">
      <h2>{title}</h2>
      <dl>
        {#each facts as [k, v] (k)}<div>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>{/each}
      </dl>
    </div>
    <div class="uv-ctik-stub">
      <p>{offer}<small>{note}</small></p>
      <button type="button" disabled={mode !== "idle"} onclick={claim}><span aria-live="polite">{mode === "done" ? done : action}</span></button>
    </div>
  </div>
</section>
