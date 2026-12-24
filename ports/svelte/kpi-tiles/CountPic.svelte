<script lang="ts">
  import Pic from "./Pic.svelte";
  import "./kpi-tiles.css";

  let { count }: { count: number } = $props();
</script>

<Pic>
  {#each { length: 30 } as _, i}<circle
      cx={8 + (i % 10) * 18}
      cy={20 + Math.floor(i / 10) * 21}
      r="7"
      fill={i < count ? "#d99a5b" : "transparent"}
      stroke={i < count ? "#d99a5b" : "#4a4136"}
      stroke-width="1.5"
    />{/each}
</Pic>
