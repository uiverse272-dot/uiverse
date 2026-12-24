<script lang="ts">
  import { calm, type Photo, ratio } from "./gallery-lightbox";
  import { toCss } from "./style";
  import "./gallery-lightbox.css";

  let { photos, index, label, onPick }: { photos: Photo[]; index: number; label: string; onPick: (k: number) => void } = $props();

  let strip = $state<HTMLDivElement>();
  let first = true;
  $effect(() => {
    const el = strip!,
      now = el.children[index] as HTMLElement;
    el.scrollTo({ left: now.offsetLeft - (el.clientWidth - now.offsetWidth) / 2, behavior: first || calm() ? "instant" : "smooth" });
    first = false;
    if (el.contains(document.activeElement)) now.focus({ preventScroll: true });
  });
</script>

<div class="uv-gal-strip" bind:this={strip} role="group" aria-label={label}>
  {#each photos as p, k (p.src)}<button
      type="button"
      aria-label={p.title}
      aria-current={k === index}
      tabindex={k === index ? 0 : -1}
      style={toCss(ratio(p))}
      onclick={() => onPick(k)}
    >
      <img src={p.thumb ?? p.src} alt="" loading="lazy" draggable={false} />
    </button>{/each}
</div>
