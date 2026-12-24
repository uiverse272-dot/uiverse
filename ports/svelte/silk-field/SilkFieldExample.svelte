<script lang="ts">
  import { IRIS } from "./silk-field";
  import SilkField from "./SilkField.svelte";
  import "./silk-field.css";

  const WAYS = { Iris: IRIS, Ember: ["#c32750", "#ff8a36", "#fff195"], Reef: ["#43ffe7", "#31aba9", "#b2ff78"] };

  let way = $state<keyof typeof WAYS>("Iris");
  let height = $state(65);
  const id = $props.id();
</script>

<SilkField colors={WAYS[way]} {height} style="min-height: 480px">
  <div class="uv-silk-bar">
    {#each Object.keys(WAYS) as (keyof typeof WAYS)[] as w (w)}<button type="button" aria-pressed={w === way} onclick={() => (way = w)}>
        {w}
      </button>{/each}<label class="uv-silk-sr" for={id}>Wave height</label><input
      {id}
      type="range"
      value={height}
      oninput={(e) => (height = +e.currentTarget.value)}
    />
  </div>
</SilkField>
