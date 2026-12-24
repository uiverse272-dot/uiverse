<script lang="ts">
  /**
   * One quote at a time, picked by face. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <FaceQuotes quotes={[{ text, name, role, face }]} />
   *
   * The faces are radio buttons, so arrow keys work, and CSS alone shows the right quote. The quotes
   * in the example are samples: replace them with things your customers really said.
   */
  import RichText from "./RichText.svelte";
  import type { FaceQuote } from "./types";
  import "./testimonials-faces.css";

  let { title, quotes }: { title: string; quotes: FaceQuote[] } = $props();

  const name = $props.id();
</script>

<section class="uv-tfac">
  <div class="uv-tfac-in">
    <h2>{title}</h2>
    <div class="uv-tfac-say" aria-live="polite">
      {#each quotes as q (q.name)}<figure>
          <blockquote>{q.text}</blockquote>
          <figcaption><b>{q.name}</b>, {q.role}</figcaption>
        </figure>{/each}
    </div>
    <fieldset>
      <legend>Whose words</legend>{#each quotes as q, i (q.name)}<label>
          <input type="radio" {name} defaultChecked={i === 0} aria-label={q.name} /><RichText of={q.face} />
        </label>{/each}
    </fieldset>
  </div>
</section>
