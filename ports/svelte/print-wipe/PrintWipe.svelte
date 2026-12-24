<script lang="ts">
  /**
   * Screen print comparison. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <PrintWipe label="Reveal the colour">{#snippet before()}<img src="/drawing.png" alt="" />{/snippet}{#snippet after()}<img src="/print.png" alt="" />{/snippet}</PrintWipe>
   *
   * Drag across to wipe from one picture to another. It is a real range input underneath, so arrow keys, Home and End work
   * and a screen reader hears a slider. Both sides can be anything; make them the same shape.
   */
  import { untrack } from "svelte";
  import RichText from "./RichText.svelte";
  import type { PrintWipeProps } from "./types";
  import "./print-wipe.css";

  let { label, before, after, value, defaultValue = 50, onChange, class: className = "", style, ...rest }: PrintWipeProps = $props();

  let own = $state.raw(untrack(() => defaultValue));
  const at = $derived(Math.max(0, Math.min(100, value ?? own)));
</script>

<div class={`uv-wipe ${className}`} style="--_at: {`${at}%`}; {style ?? ''}" {...rest}>
  <div><RichText of={before} /></div>
  <div class="uv-wipe-top"><RichText of={after} /></div>
  <input
    type="range"
    aria-label={label}
    min={0}
    max={100}
    value={at}
    aria-valuetext={`${Math.round(at)}%`}
    oninput={(e) => {
      own = +e.currentTarget.value;
      onChange?.(+e.currentTarget.value);
    }}
  /><span class="uv-wipe-bar" aria-hidden="true"><i>↔</i></span>
</div>
