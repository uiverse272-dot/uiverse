<script lang="ts">
  /**
   * Logo reveal. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <LogoReveal name="Sixfold" tag="Studio" shapes={["M60 60 C…Z", "…"]} />
   *
   * A mark draws itself stroke by stroke, fills, and the name rises in letter by letter. Pass your own `shapes` (SVG path
   * data) and their `viewBox`. Wrap it in {#key} to play it again. It is only CSS, so it plays before any script has loaded.
   */
  import { JOINED, PETALS } from "./logo-reveal";
  import type { LogoRevealProps } from "./types";
  import { toCss } from "./style";
  import "./logo-reveal.css";

  let { name, tag, shapes = PETALS, viewBox = "0 0 120 120", color = "#d7ff3a", class: className = "", style, ...rest }: LogoRevealProps = $props();

  const letters = $derived(JOINED.test(name) ? [name] : [...name]);
  const n = (i: number) => ({ "--_i": i }) as Record<string, string | number>;
</script>

<span class={`uv-logo ${className}`} style="--_c: {color}; --_after: {`${0.7 + shapes.length * 0.1}s`}; {style ?? ''}" {...rest}>
  <svg {viewBox} aria-hidden="true">
    <g>
      {#each shapes as s, i}{const { d, transform, opacity = 1 } = $derived(typeof s === "string" ? { d: s } : s)}<path
          {d}
          {transform}
          pathLength={1}
          fill-opacity={opacity}
          style={toCss(n(i))}
        />{/each}
    </g>
  </svg><span class="uv-logo-text">
    <span class="uv-logo-sr">{name}</span><span class="uv-logo-name" dir={letters.length > 1 ? "ltr" : undefined} aria-hidden="true">
      {#each letters as c, i}<span style={toCss(n(i))}>{c}</span>{/each}
    </span>{#if tag}<span class="uv-logo-tag">{tag}</span>{/if}
  </span>
</span>
