<script lang="ts">
  /**
   * Testimonials as a pile of postcards. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <PostcardPile title="Mail from the road" cards={[{ text, name, place, art }]} />
   *
   * The top card slides off and goes to the back. The quotes in the example are samples: replace them
   * with things your customers really said.
   */
  import RichText from "./RichText.svelte";
  import type { Postcard } from "./types";
  import "./testimonials-postcards.css";

  let { title, intro, cards }: { title: string; intro: string; cards: Postcard[] } = $props();

  let top = $state(0);
  let off = $state(-1);
  const go = (by: number) => {
    off = by > 0 ? top : -1;
    top = (top + by + cards.length) % cards.length;
  };
</script>

<section class="uv-tpst">
  <div class="uv-tpst-in">
    <div>
      <h2>{title}</h2>
      <p>{intro}</p>
      <div class="uv-tpst-go">
        <button type="button" aria-label="Previous card" onclick={() => go(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button><button type="button" aria-label="Next card" onclick={() => go(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button><span role="status">{top + 1} of {cards.length}</span>
      </div>
    </div>
    <div class="uv-tpst-pile">
      {#each cards as c, i (c.name)}{const at = $derived((i - top + cards.length) % cards.length)}
        <figure class="uv-tpst-card" data-off={i === off ? "" : undefined} aria-hidden={at > 0} style:--_at={at}>
          <blockquote>{c.text}</blockquote>
          <figcaption>
            <div class="uv-tpst-stamp" aria-hidden="true"><RichText of={c.art} /></div>
            <span><b>{c.name}</b></span><span>{c.place}</span>
          </figcaption>
        </figure>{/each}
    </div>
  </div>
</section>
