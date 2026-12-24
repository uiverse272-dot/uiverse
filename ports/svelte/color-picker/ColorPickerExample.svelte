<script lang="ts">
  import { contrast } from "./color-picker";
  import ColorPicker from "./ColorPicker.svelte";
  import "./color-picker.css";

  let color = $state("#e4572e");
  const solid = $derived(color.slice(0, 7));
  const white = $derived(contrast(solid, "#ffffff"));
  const black = $derived(contrast(solid, "#1b1b1a"));
  const text = $derived(white >= 4.5 || white > black ? "#fff" : "#1b1b1a");
</script>

<div
  style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr)); max-width: 620px; border-radius: 16px; overflow: hidden; background: #fafaf8; font: 14px/1.35 'Helvetica Neue', Arial, sans-serif"
>
  <div style="padding: 16px">
    <ColorPicker value={color} onChange={(next) => (color = next)} swatches={["#e4572e", "#f3a712", "#29335c", "#669bbc", "#a8c686", "#5b2a86"]} />
  </div>
  <div
    style="display: flex; flex-direction: column; justify-content: space-between; gap: 24px; padding: 20px"
    style:background={solid}
    style:color={text}
  >
    <b style="font-size: 34px; letter-spacing: -.03em">{color}</b>
    <div>
      {#each [["White", white, "#fff"], ["Black", black, "#1b1b1a"]] as const as [n, r, c] (n)}<div
          style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-top: 1px solid"
        >
          <b style="font-size: 20px" style:color={c}>{n}</b>{r.toFixed(1)}:1 {r >= 7
            ? "great"
            : r >= 4.5
              ? "good"
              : r >= 3
                ? "large only"
                : "too low"}
        </div>{/each}
    </div>
  </div>
</div>
