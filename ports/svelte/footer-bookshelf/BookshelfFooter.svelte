<script lang="ts">
  /**
   * Bookshelf footer, right to left. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <BookshelfFooter name="دار الورّاق" shelves={[{ title: "اقرأ", books: [{ label: "كتب جديدة", href: "/new" }] }]} />
   *
   * Every link is a book. Spines take their colour, height and width from their place on the shelf,
   * so any list of links makes a believable shelf. Hovering or focusing one pulls it out.
   */
  import { type Link } from "./footer-bookshelf";
  import "./footer-bookshelf.css";

  let {
    name,
    line,
    shelves,
    contact,
    note,
  }: {
    name: string;
    line: string;
    /** up to five short links on each */
    shelves: { title: string; books: Link[] }[];
    contact: Link;
    note: string;
  } = $props();
</script>

<footer class="uv-fbks" dir="rtl" lang="ar">
  <div class="uv-fbks-in">
    <div class="uv-fbks-head">
      <h2>{name}</h2>
      <p>{line}</p>
    </div>
    <div class="uv-fbks-row">
      {#each shelves as s (s.title)}<nav aria-label={s.title}>
          <ul>
            {#each s.books as b (b.label)}<li><a href={b.href}>{b.label}</a></li>{/each}
          </ul>
          <!-- svelte-ignore a11y_hidden -->
          <h3 aria-hidden="true">{s.title}</h3>
        </nav>{/each}
    </div>
    <div class="uv-fbks-end"><span>{note}</span><a href={contact.href}>{contact.label}</a></div>
  </div>
</footer>
