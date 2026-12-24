<script lang="ts">
  import { AMBER } from "./stage-lights";
  import StageLights from "./StageLights.svelte";
  import "./stage-lights.css";

  const GELS: Record<string, [string, string, string]> = {
    Amber: AMBER,
    Aquarium: ["#3fd0c0", "#ffd98a", "#4a8cff"],
    Carnival: ["#ff4f7d", "#ffc53d", "#5fd36a"],
  };

  let gel = $state("Amber");
  let haze = $state(55);
  let beam = $state(38);
  const name = $props.id();
</script>

<StageLights colors={GELS[gel]} {haze} {beam} style="min-height: 560px">
  <div class="uv-stlt-demo">
    <h2>The curtain goes up at eight</h2>
    <p>Six weeks of new plays in an old tram shed. Bring a jumper.</p>
    <div class="uv-stlt-set">
      <fieldset>
        <legend>Gels</legend>{#each Object.entries(GELS) as [g, [a, b, c]] (g)}<input
            type="radio"
            {name}
            aria-label={g}
            title={g}
            checked={g === gel}
            onchange={() => (gel = g)}
            style:--_a={a}
            style:--_b={b}
            style:--_c={c}
          />{/each}
      </fieldset>
      <label>Haze<input type="range" value={haze} oninput={(e) => (haze = +e.currentTarget.value)} /></label><label>
        Beam<input type="range" value={beam} oninput={(e) => (beam = +e.currentTarget.value)} />
      </label>
    </div>
  </div>
</StageLights>
