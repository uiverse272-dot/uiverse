<script lang="ts">
  /**
   * Photo gallery with lightbox. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <PhotoGallery photos={[{ src: "/dune.jpg", thumb: "/dune-400.jpg", width: 3000, height: 2000, title: "Dune", alt: "A tall dune at noon" }]} />
   *
   * `width` and `height` lay the rows out before anything has loaded. In the viewer: arrow keys or a
   * swipe change the photo, wheel, pinch, double tap, + and - zoom, dragging pans, I shows the details
   * and Escape or a pull down closes. The histogram is read from the pixels, so it needs pictures from
   * your own site or a CDN that sends CORS headers, and is left out otherwise.
   */
  import { calm, EASE, type Photo, ratio, type Text, TEXT } from "./gallery-lightbox";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import { toCss } from "./style";
  import Lightbox from "./Lightbox.svelte";
  import "./gallery-lightbox.css";

  let {
    photos,
    title,
    rowHeight = 248,
    linkFor,
    text,
  }: {
    photos: Photo[];
    title?: Rich;
    /** the height rows aim for on a wide page, in pixels */
    rowHeight?: number;
    /** adds a button that copies the address you return */
    linkFor?: (photo: Photo) => string;
    /** any of the words, to translate or reword */
    text?: Partial<Text>;
  } = $props();

  const t = $derived({ ...TEXT, ...text });
  let series = $state<string>();
  let open = $state.raw<{ at: number; from: HTMLElement }>();
  const cells = new Map<Photo, HTMLElement>();
  let before = null as Map<Photo, DOMRect> | null;
  const all = $derived([...new Set(photos.flatMap((p) => p.series ?? []))]);
  const shown = $derived(series ? photos.filter((p) => p.series === series) : photos);

  function filter(s?: string) {
    before = new Map([...cells].map(([p, el]) => [p, el.getBoundingClientRect()]));
    series = s;
  }
  /* each photo that stays slides from where it was to where it is now */
  $effect(() => {
    void series;
    const was = before;
    before = null;
    if (!was || calm()) return;
    for (const [p, el] of cells) {
      const a = was.get(p),
        b = el.getBoundingClientRect();
      if (a)
        el.animate(
          {
            transformOrigin: ["0 0", "0 0"],
            transform: [`translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${a.width / b.width}, ${a.height / b.height})`, "none"],
          },
          { duration: 320, easing: EASE },
        );
      else el.animate({ opacity: [0, 1], transform: ["translateY(8px)", "none"] }, { duration: 260, delay: 60, easing: EASE, fill: "backwards" });
    }
  });
</script>

<section class="uv-gal">
  {#if title || all.length}<div class="uv-gal-top">
      {#if title}<h2><RichText of={title} /></h2>{:else}<span></span>{/if}{#if all.length}<div
          class="uv-gal-chips"
          role="group"
          aria-label={t.filter}
        >
          {#each [undefined, ...all] as s (s ?? "")}<button type="button" aria-pressed={s === series} onclick={() => filter(s)}>
              {s ?? t.all}<sup>{s ? photos.filter((p) => p.series === s).length : photos.length}</sup>
            </button>{/each}
        </div>{/if}
    </div>{/if}
  <div class="uv-gal-rows" data-few={shown.length <= 6 || undefined} style:--_row={`${rowHeight}px`}>
    {#each shown as p, i (p.src)}<button
        type="button"
        class="uv-gal-cell"
        style={toCss(ratio(p))}
        aria-haspopup="dialog"
        onclick={(e) => (open = { at: i, from: e.currentTarget })}
        {@attach (el) => {
          cells.set(p, el!);
          return () => {
            cells.delete(p);
          };
        }}
      >
        <img src={p.thumb ?? p.src} alt={p.alt} loading="lazy" draggable={false} /><span>
          {p.title}{#if p.place}<small>{p.place}</small>{/if}
        </span>
      </button>{/each}
  </div>
  {#if open}<Lightbox
      photos={shown}
      start={open.at}
      from={open.from}
      thumbOf={(p) => cells.get(p)!}
      {linkFor}
      text={t}
      onClose={(p) => {
        open = undefined;
        cells.get(p)?.focus({ preventScroll: true });
      }}
    />{/if}
</section>
