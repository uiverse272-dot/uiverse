<script lang="ts">
  /**
   * Accordion. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <Accordion single items={[{ title: "Shipping", content: "Two days." }]} defaultOpen={0} />
   *
   * Built on the native details element, so the browser handles the keyboard, find-in-page and, with
   * `single`, closing the others. The height glides in CSS; where a browser can't, it just opens.
   */
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import "./accordion-set.css";

  let {
    items,
    single = false,
    defaultOpen,
  }: {
    items: { title: Rich; content: Rich }[];
    /** opening one closes the others */
    single?: boolean;
    /** the index of the section that starts open */
    defaultOpen?: number;
  } = $props();

  const name = $props.id();
</script>

<div class="uv-acc">
  {#each items as item, i}<details name={single ? name : undefined} open={i === defaultOpen}>
      <summary><RichText of={item.title} /><i aria-hidden="true"></i></summary>
      <div class="uv-acc-in"><RichText of={item.content} /></div>
    </details>{/each}
</div>
