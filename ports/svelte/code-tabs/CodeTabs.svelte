<script lang="ts">
  /**
   * Code block with languages. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <CodeTabs label="Language" samples={[{ name: "Python", code: "print(1)", lit: [1] }]} />
   *
   * The language someone picks is remembered, and every CodeTabs on the page follows it. `lit` lights
   * up line numbers and dims the rest. The colouring is a small matcher meant for short samples: pass
   * `highlight` to use a real highlighter.
   */
  import { onMount, untrack, type Snippet } from "svelte";
  import { colour, follow, KEY, type Sample, saved } from "./code-tabs";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import "./code-tabs.css";

  let {
    samples,
    label = "Language",
    highlight,
    children,
  }: {
    samples: Sample[];
    label?: string;
    highlight?: (line: string) => Rich;
    /** drawn under the code, such as a Run button */
    children?: Snippet;
  } = $props();

  const id = $props.id();
  let stored = $state<string | null>(null);
  onMount(() => {
    const read = () => (stored = saved());
    read();
    return follow(read);
  });
  let mine = $state(untrack(() => samples[0].name));
  let wrap = $state(false);
  let copied = $state(false);
  const at = $derived(
    Math.max(
      0,
      samples.findIndex((s) => s.name === (stored ?? mine)),
    ),
  );
  const { code, lit = [] } = $derived(samples[at]);

  function pick(name: string) {
    mine = name;
    try {
      localStorage.setItem(KEY, name);
    } catch {}
    dispatchEvent(new Event(KEY));
  }
  async function copy() {
    await navigator.clipboard.writeText(code);
    copied = true;
    setTimeout(() => (copied = false), 1400);
  }
</script>

<div class="uv-code" dir="ltr">
  <div class="uv-code-bar">
    <div role="tablist" aria-label={label}>
      {#each samples as s, i (s.name)}<button
          id={`${id}-${i}`}
          type="button"
          role="tab"
          aria-selected={i === at}
          aria-controls={`${id}-code`}
          tabindex={i === at ? 0 : -1}
          onclick={() => pick(s.name)}
          onkeydown={(e) => {
            const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
            if (!d) return;
            e.preventDefault();
            const n = (i + d + samples.length) % samples.length;
            pick(samples[n].name);
            (e.currentTarget.parentElement!.children[n] as HTMLElement).focus();
          }}
        >
          {s.name}
        </button>{/each}
    </div>
    <button type="button" class="uv-code-tool" aria-pressed={wrap} aria-label="Wrap long lines" onclick={() => (wrap = !wrap)}>
      <svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h13a3 3 0 0 1 0 6h-4m2-2-2 2 2 2M4 18h5" /></svg>
    </button><button type="button" class="uv-code-tool" aria-label={copied ? "Copied" : "Copy code"} onclick={copy}>
      <svg viewBox="0 0 24 24">
        <path
          d={copied
            ? "m5 13 4 4 10-11"
            : "M11 9h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"}
        />
      </svg>
    </button>
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
  <pre
    id={`${id}-code`}
    role="tabpanel"
    aria-labelledby={`${id}-${at}`}
    tabindex={0}
    data-wrap={wrap || undefined}
    data-dim={lit.length > 0 || undefined}>{#each code.split("\n") as line, i}<span data-lit={lit.includes(i + 1) || undefined}
        >{#if highlight}<RichText of={highlight(line)} />{:else}{#each colour(line) as [kind, text], k}{#if kind}<span class={`uv-code-${kind}`}
                >{text}</span
              >{:else}{text}{/if}{/each}{/if}</span
      >{/each}</pre>
  {@render children?.()}
</div>
