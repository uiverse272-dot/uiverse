<script lang="ts">
  import { loaderKinds } from "./loader-grid";
  import Loader from "./Loader.svelte";
  import "./loader-grid.css";

  let speed = $state(1);
  let size = $state(1);
</script>

{#snippet range(label: string, value: number, set: (v: number) => void, min: number, max: number)}<label
    style="display: flex; align-items: center; gap: 10px"
  >
    {label}<input
      type="range"
      {min}
      {max}
      step={0.1}
      {value}
      oninput={(e) => set(Number(e.currentTarget.value))}
      style="width: 120px; accent-color: #000"
    />
  </label>{/snippet}

<div style="background: #fff; color: #000; border: 1px solid; font: 14px/1.2 'Helvetica Neue', Arial, sans-serif">
  <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); overflow: hidden">
    {#each loaderKinds as kind (kind)}<div
        style="display: grid; grid-template-rows: 1fr auto; height: 132px; padding: 8px 9px; border-bottom: 1px solid; border-inline-end: 1px solid"
      >
        <div style="display: grid; place-items: center"><Loader {kind} {speed} {size} label={kind} /></div>
        {kind}
      </div>{/each}
  </div>
  <div style="display: flex; flex-wrap: wrap; gap: 8px 26px; padding: 12px 14px">
    {@render range("Speed", speed, (next) => (speed = next), 0.4, 2.4)}{@render range("Size", size, (next) => (size = next), 0.6, 1.4)}
  </div>
</div>
