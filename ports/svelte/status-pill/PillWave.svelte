<script lang="ts">
  import "./status-pill.css";

  /** Sound bars, still while `playing` is false. */
  let { playing }: { playing: boolean } = $props();
</script>

<span class="uv-pill-wave" data-off={!playing || undefined} aria-hidden="true">
  {#each [0, 1.7, 3.4, 5.1, 6.8] as n (n)}<i style:animation-delay={`${n * -0.23}s`}></i>{/each}
</span>
