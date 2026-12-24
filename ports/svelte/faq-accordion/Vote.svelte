<script lang="ts">
  import { type VoteProps } from "./faq-accordion";
  import "./faq-accordion.css";

  let { onVote, id, reasons }: VoteProps = $props();

  let step = $state<"ask" | "why" | "thanks">("ask");
  let failed = $state("");
  let box = $state<HTMLDivElement>();
  async function send(helpful: boolean, reason?: string) {
    failed = "";
    box?.focus(); /* the button pressed is about to go */
    step = "thanks";
    try {
      await onVote(id, helpful, reason);
    } catch (e) {
      step = "ask";
      failed = e instanceof Error ? e.message : String(e);
    }
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div bind:this={box} role="group" aria-label="Was this helpful?" tabindex={-1}>
  <span aria-live="polite">
    {failed || (step === "ask" ? "Was this helpful?" : step === "why" ? "What was missing?" : "Thanks for telling us.")}
  </span>{#if step === "ask"}<button type="button" onclick={() => send(true)}>Yes</button><button
      type="button"
      onclick={() => {
        if (!reasons.length) return send(false);
        box?.focus();
        step = "why";
      }}
    >
      No
    </button>{/if}{#if step === "why"}{#each reasons as r (r)}<button type="button" onclick={() => send(false, r)}>{r}</button>{/each}{/if}
</div>
