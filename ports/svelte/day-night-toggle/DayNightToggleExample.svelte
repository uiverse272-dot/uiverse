<script lang="ts">
  import DayNightToggle from "./DayNightToggle.svelte";
  import "./day-night-toggle.css";

  let night = $state(false);
</script>

<div
  style="display: grid; place-items: center; gap: 18px; padding: 56px; border-radius: 16px; transition: background .7s, color .7s; font: 500 13px ui-sans-serif, system-ui, sans-serif"
  style:background={night ? "#0d1326" : "#eaf3fb"}
  style:color={night ? "#8fa0c4" : "#3d5470"}
>
  <DayNightToggle {night} onChange={(next) => (night = next)} />{night ? "Night" : "Day"}
  <div style="--uv-size: 32px"><DayNightToggle {night} onChange={(next) => (night = next)} label="Dark mode, small" /></div>
</div>
