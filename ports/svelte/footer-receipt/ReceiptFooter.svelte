<script lang="ts">
  /**
   * Receipt footer. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <ReceiptFooter shop="Halfpast" title="Thank you. Come again." {groups} total={…} />
   *
   * The site's links, printed as a till receipt. It feeds out of the slot once, the first time it
   * is drawn, and with reduced motion it is simply there.
   */
  import { type Line } from "./footer-receipt";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import "./footer-receipt.css";

  let {
    shop,
    address,
    title,
    actions,
    groups,
    total,
    note,
  }: {
    shop: string;
    address: Rich;
    /** a line break in it is kept */
    title: string;
    /** the first is drawn as a button */
    actions: { label: string; href: string }[];
    groups: { title: string; lines: Line[] }[];
    total: [label: string, value: string];
    note: string;
  } = $props();
</script>

<footer class="uv-frec">
  <div class="uv-frec-in">
    <div class="uv-frec-say">
      <h2>{title}</h2>
      <div class="uv-frec-act">
        {#each actions as a (a.label)}<a href={a.href}>{a.label}</a>{/each}
      </div>
    </div>
    <div class="uv-frec-slot">
      <div class="uv-frec-paper">
        <header><b>{shop}</b><RichText of={address} /></header>
        {#each groups as g (g.title)}<section>
            <h3>{g.title}</h3>
            <ul>
              {#each g.lines as l (l.label)}<li><a href={l.href}><span>{l.label}</span><span>{l.note}</span></a></li>{/each}
            </ul>
          </section>{/each}
        <p class="uv-frec-total"><span>{total[0]}</span><span>{total[1]}</span></p>
        <div class="uv-frec-bars" aria-hidden="true"></div>
        <small>{note}</small>
      </div>
    </div>
  </div>
</footer>
