<script lang="ts">
  import TextScramble from "./TextScramble.svelte";
  import "./text-scramble.css";
</script>

<div class="uv-scr-demo">
  <p>System online</p>
  <h2><TextScramble text="Design at the" delay={200} /> <TextScramble text="speed of thought." delay={550} /></h2>
  <p>Hover a line to decode it again</p>
</div>
