<script lang="ts">
  /**
   * Searchable FAQ. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <FaqSearch title="Questions about hiring a bike" {items} contact={{ label: "Ask us", href: "/contact" }} />
   *
   * Looks through questions and answers as you type, marks what matched, and counts it out loud for
   * screen readers. Answers are native details elements.
   */
  import { type FaqItem } from "./faq-search";
  import Marked from "./Marked.svelte";
  import "./faq-search.css";

  let { title, items, contact }: { title: string; items: FaqItem[]; contact: { label: string; href: string } } = $props();

  let query = $state("");
  let topic = $state("");
  const q = $derived(query.trim().toLowerCase());
  const found = $derived(items.filter((x) => (!topic || x.topic === topic) && `${x.question} ${x.answer}`.toLowerCase().includes(q)));
</script>

<section class="uv-fqse">
  <div class="uv-fqse-in">
    <div class="uv-fqse-side">
      <h2>{title}</h2>
      <div class="uv-fqse-find">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5" /></svg><input
          type="search"
          aria-label="Search the questions"
          placeholder="Try “rain”"
          value={query}
          oninput={(e) => (query = e.currentTarget.value)}
        />
      </div>
      <div class="uv-fqse-topics" role="group" aria-label="Topic">
        {#each ["", ...new Set(items.map((x) => x.topic))] as t (t)}<button type="button" aria-pressed={t === topic} onclick={() => (topic = t)}>
            {t || "All"}
          </button>{/each}
      </div>
    </div>
    <div>
      <p class="uv-fqse-count" role="status">{found.length} {found.length === 1 ? "answer" : "answers"}</p>
      {#each found as x (x.question)}<details>
          <summary><span><Marked text={x.question} {q} /></span></summary>
          <p><Marked text={x.answer} {q} /></p>
        </details>{/each}{#if !found.length}<p class="uv-fqse-none">
          We haven’t answered that one yet. <a href={contact.href}>{contact.label}</a>
        </p>{/if}
    </div>
  </div>
</section>
