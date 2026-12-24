<script lang="ts">
  import { drift } from "./snap-carousel";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import { toCss } from "./style";
  import "./snap-carousel.css";

  let { name, note, sky, far, mid, near }: { name: string; note: string; sky: string; far: Rich; mid: Rich; near: Rich } = $props();
</script>

<figure style="position: relative; height: 380px; margin: 0; overflow: hidden; border-radius: 6px">
  <svg viewBox="0 0 600 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%">
    <path d="M-80 0h760v440H-80z" fill={sky} /><g style={toCss(drift(70))}><RichText of={far} /></g><g style={toCss(drift(36))}>
      <RichText of={mid} />
    </g><RichText of={near} />
  </svg>
  <figcaption style={toCss({ ...drift(-60), position: "absolute", insetInline: "24px", bottom: "22px", color: "#fff" })}>
    <span style="display: block; font: 400 clamp(28px, 5vw, 46px)/1 Didot, 'Bodoni MT', Georgia, serif">{name}</span>{note}
  </figcaption>
</figure>
