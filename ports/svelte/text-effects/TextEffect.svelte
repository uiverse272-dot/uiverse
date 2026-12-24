<script lang="ts">
  /**
   * Ten text effects. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <TextEffect as="h1" effect="rise" text="Good things take time" />
   *
   * Ten ways for a headline to arrive. It plays when it comes into view, and again when `text` or `effect` changes; wrap
   * it in {#key} to replay it. Font, size and colour are yours. Everyone else (screen readers, reduced motion, search
   * engines) gets the plain sentence. `--uv-accent` colours the marker and the neon.
   */
  import { JOINED, RTL } from "./text-effects";
  import type { TextEffectProps } from "./types";
  import "./text-effects.css";

  let { text, effect: look = "rise", as: Tag = "span", class: className = "", ...rest }: TextEffectProps = $props();

  let root = $state<HTMLElement>();
  const words = $derived(
    text
      .trim()
      .split(/\s+/)
      .map((w) => (JOINED.test(w) ? [w] : [...w])),
  );
  const before = $derived(words.map((_, n) => words.slice(0, n).reduce((sum, w) => sum + w.length, 0)));

  /* out of sight: hold it at the start until it scrolls into view */
  $effect(() => {
    void [text, look];
    const el = root;
    if (!el) return;
    let held: Animation[] = [];
    const view = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        held.forEach((a) => a.play());
        view.disconnect();
      } else if (!held.length) {
        held = el.getAnimations({ subtree: true });
        held.forEach((a) => {
          a.pause();
          a.currentTime = 0;
        });
      }
    });
    view.observe(el);
    return () => {
      view.disconnect();
      held.forEach((a) => a.play());
    };
  });
</script>

<svelte:element this={Tag} bind:this={root} class={`uv-tfx ${className}`} {...rest}>
  <span class="uv-tfx-sr">{text}</span>{#key look + text}<span
      class={`uv-tfx-${look}`}
      data-text={text}
      dir={RTL.test(text) ? "rtl" : "ltr"}
      aria-hidden="true"
    >
      {#if look === "wash"}{text}{:else}{#each words as w, n}<span>
            {#if n > 0}{" "}{/if}<span class="uv-tfx-w" dir={w.length > 1 ? "ltr" : undefined} style:--_n={n}>
              {#each w as c, i}<span class="uv-tfx-c" style:--_i={before[n] + i}>{c}</span>{/each}
            </span>
          </span>{/each}{/if}
    </span>{/key}
</svelte:element>
