<script lang="ts">
  import { type CubeRippleMode } from "./cube-ripple";
  import CubeRipple from "./CubeRipple.svelte";
  import "./cube-ripple.css";

  const MODES: Record<CubeRippleMode, string> = { calm: "Swell", rain: "Rain", word: "Spell" };

  let mode = $state<CubeRippleMode>("calm");
</script>

<div class="uv-cube-demo">
  <div class="uv-cube-type" aria-hidden="true">
    <p>{"Make waves  ".repeat(6)}</p>
    <p>{"Drop a stone  ".repeat(6)}</p>
  </div>
  <CubeRipple {mode} />
  <div class="uv-cube-modes" role="group" aria-label="Water">
    {#each Object.keys(MODES) as CubeRippleMode[] as m (m)}<button type="button" aria-pressed={m === mode} onclick={() => (mode = m)}>
        {MODES[m]}
      </button>{/each}
  </div>
</div>
