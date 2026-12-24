<script lang="ts">
  import Pic from "./Pic.svelte";
  import "./kpi-tiles.css";

  /** `share` from 0 to 1, as 24 pills */
  let { share }: { share: number } = $props();
</script>

<Pic>
  {#each { length: 24 } as _, i}<rect
      x={(i % 12) * 15}
      y={i > 11 ? 48 : 18}
      width="11"
      height="22"
      rx="5.5"
      fill={i < Math.round(share * 24) ? "var(--_hot)" : "var(--_off)"}
    />{/each}
</Pic>
