<script lang="ts">
  import Botanica from "./Botanica.svelte";
  import PrintWipe from "./PrintWipe.svelte";
  import "./print-wipe.css";

  const INKS = [
    { paper: "#faac78", leaf: "#163d33", flower: "#e5381e" },
    { paper: "#b8dbe6", leaf: "#252576", flower: "#ff8739" },
  ];

  let n = $state(0);
</script>

<div class="uv-wipe-demo">
  <div>
    <h2>Botanica</h2>
    <button type="button" onclick={() => (n = 1 - n)}>Switch inks</button>
  </div>
  <PrintWipe label="Reveal the ink">{#snippet before()}<Botanica />{/snippet}{#snippet after()}<Botanica inks={INKS[n]} />{/snippet}</PrintWipe>
  <div><span>Ink layers</span><span>Line drawing</span></div>
</div>
