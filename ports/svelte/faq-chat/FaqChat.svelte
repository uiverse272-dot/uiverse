<script lang="ts">
  /**
   * FAQ as a chat. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <FaqChat title="Ask Biscuit" hello="Hi! What's wrong?" items={[{ question: "…", answer: "…" }]} />
   *
   * Tap a question and the answer comes back as a message. There's no bot behind it: every answer is
   * one you wrote. Answers are announced to screen readers as they arrive.
   */
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import "./faq-chat.css";

  let {
    title,
    intro,
    hello,
    items,
    picture,
    wait = 700,
  }: {
    title: string;
    intro: string;
    /** the first message */
    hello: string;
    items: { question: string; answer: string }[];
    picture?: Rich;
    /** how long the answer "types", in milliseconds */
    wait?: number;
  } = $props();

  let asked = $state.raw<number[]>([]);
  let typing = $state(false);
  let log = $state<HTMLDivElement>();
  $effect(() => {
    if (!typing) return;
    const id = setTimeout(() => (typing = false), wait);
    return () => clearTimeout(id);
  });
  $effect(() => {
    void [asked, typing];
    log!.scrollTop = log!.scrollHeight;
  });
</script>

<section class="uv-fqch">
  <div class="uv-fqch-in">
    <div class="uv-fqch-intro">
      <div>
        <h2>{title}</h2>
        <p>{intro}</p>
      </div>
      <RichText of={picture} />
    </div>
    <div class="uv-fqch-phone">
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div class="uv-fqch-log" role="log" aria-label="Answers" tabindex={0} bind:this={log}>
        <p data-from="us">{hello}</p>
        {#each asked as i, n (i)}<div style="display: contents">
            <p data-from="you">{items[i].question}</p>
            {#if typing && n === asked.length - 1}<div class="uv-fqch-dots" aria-hidden="true"><i></i><i></i><i></i></div>{:else}<p data-from="us">
                {items[i].answer}
              </p>{/if}
          </div>{/each}
      </div>
      <div class="uv-fqch-ask">
        <h3>Pick a question</h3>
        <div>
          {#each items as x, i (x.question)}<button
              type="button"
              disabled={asked.includes(i)}
              onclick={() => {
                if (typing) return;
                asked = [...asked, i];
                typing = true;
              }}
            >
              {x.question}
            </button>{/each}
        </div>
      </div>
    </div>
  </div>
</section>
