<script lang="ts">
  import RainWindow from "./RainWindow.svelte";
  import "./rain-window.css";

  let rain = $state(60);
  let breath = $state(0);
</script>

<RainWindow {rain} {breath} style="min-height: 480px">
  <div class="uv-rain-bar">
    <label>Rain<input type="range" value={rain} oninput={(e) => (rain = +e.currentTarget.value)} /></label><button
      type="button"
      onclick={() => (breath = breath + 1)}
    >
      Breathe on it
    </button>
  </div>
</RainWindow>
