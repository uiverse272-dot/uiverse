<script lang="ts">
  /**
   * Product footer. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <ProductFooter name="Plinth" line="Records for small museums." {columns} {legal} />
   *
   * The theme switch works in CSS alone, by setting color-scheme on the footer. Pass `onTheme` to
   * apply the choice to your whole page. It lays itself out by its own width, not the window's.
   */
  import { type Link, type Theme } from "./footer-product";
  import "./footer-product.css";

  let {
    name,
    line,
    columns,
    legal,
    status,
    note,
    onTheme,
  }: {
    name: string;
    line: string;
    columns: { title: string; links: Link[] }[];
    legal: Link[];
    status?: Link;
    note?: string;
    onTheme?: (theme: Theme) => void;
  } = $props();

  const id = $props.id();
</script>

<footer class="uv-fpro">
  <div class="uv-fpro-in">
    <div class="uv-fpro-top">
      <div class="uv-fpro-about">
        <a class="uv-fpro-name" href="#top">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h8v3H8zM9 6h6v11H9zM6 18h12v2H6zM3 21h18v2H3z" /></svg>{name}
        </a>
        <p>{line}</p>
        {#if status}<a class="uv-fpro-state" href={status.href}>{status.label}</a>{/if}
      </div>
      {#each columns as c, i (c.title)}<nav aria-labelledby={`${id}-${i}`}>
          <h2 id={`${id}-${i}`}>{c.title}</h2>
          <ul>
            {#each c.links as l (l.label)}<li><a href={l.href}>{l.label}</a></li>{/each}
          </ul>
        </nav>{/each}
    </div>
    <div class="uv-fpro-end">
      {#if note}<span>{note}</span>{/if}
      <ul>
        {#each legal as l (l.label)}<li><a href={l.href}>{l.label}</a></li>{/each}
      </ul>
      <fieldset>
        <legend>Theme</legend>{#each ["system", "light", "dark"] as const as t (t)}<label>
            <input type="radio" name={`${id}-theme`} value={t} defaultChecked={t === "system"} onchange={() => onTheme?.(t)} />{t[0].toUpperCase() +
              t.slice(1)}
          </label>{/each}
      </fieldset>
    </div>
  </div>
</footer>
