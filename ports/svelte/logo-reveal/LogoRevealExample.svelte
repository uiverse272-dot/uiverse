<script lang="ts">
  import LogoReveal from "./LogoReveal.svelte";
  import "./logo-reveal.css";

  let n = $state(0);
</script>

<div class="uv-logo-demo">
  {#key n}<LogoReveal name="Sixfold" tag="Studio" />{/key}<button type="button" onclick={() => (n = n + 1)}>Play again</button>
</div>
