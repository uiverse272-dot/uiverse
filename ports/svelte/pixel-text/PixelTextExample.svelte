<script lang="ts">
  import PixelText from "./PixelText.svelte";
  import "./pixel-text.css";

  let word = $state("PLAY");
</script>

<div class="uv-pxt-demo">
  <h2><PixelText text={word.toUpperCase()} /></h2>
  <label>Word <input value={word} oninput={(e) => (word = e.currentTarget.value)} maxlength={8} spellcheck={false} /></label>
</div>
