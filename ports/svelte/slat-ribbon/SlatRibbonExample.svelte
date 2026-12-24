<script lang="ts">
  import { BRASS, MOST } from "./slat-ribbon";
  import SlatRibbon from "./SlatRibbon.svelte";
  import "./slat-ribbon.css";

  const METALS: { name: string; colors: [string, string] }[] = [
    { name: "Brass and bottle green", colors: BRASS },
    { name: "Copper and cobalt", colors: ["#f0905a", "#2f3fc4"] },
    { name: "Rose and ink", colors: ["#f57f98", "#1d2440"] },
    { name: "Steel", colors: ["#eef3f6", "#55646e"] },
  ];

  let metal = $state(0);
  let twists = $state(3);
  let slats = $state(220);
</script>

<div class="uv-slat-demo">
  <SlatRibbon colors={METALS[metal].colors} {twists} {slats} />
  <div class="uv-slat-bar">
    <div role="group" aria-label="Twists">
      Twists<button type="button" aria-label="Fewer twists" aria-disabled={twists === 0} onclick={() => (twists = Math.max(0, twists - 1))}>
        −
      </button><output>{twists}</output><button
        type="button"
        aria-label="More twists"
        aria-disabled={twists === 8}
        onclick={() => (twists = Math.min(8, twists + 1))}
      >
        +
      </button>
    </div>
    <label>Slats <input type="range" min={60} max={MOST} value={slats} oninput={(e) => (slats = +e.currentTarget.value)} /></label>
    <div role="group" aria-label="Metal">
      {#each METALS as m, i (m.name)}<button
          type="button"
          class="uv-slat-metal"
          aria-label={m.name}
          title={m.name}
          aria-pressed={i === metal}
          onclick={() => (metal = i)}
          style:--_a={m.colors[0]}
          style:--_b={m.colors[1]}
        ></button>{/each}
    </div>
  </div>
</div>
