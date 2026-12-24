<script lang="ts">
  import { EMBER } from "./flow-field";
  import FlowField from "./FlowField.svelte";
  import "./flow-field.css";

  const PALETTES: [string, string[]][] = [
    ["#0d0b14", EMBER],
    ["#06141b", ["#2ec4b6", "#cbf3f0", "#5eead4", "#a7f3d0"]],
    ["#120d1f", ["#a78bfa", "#f0abfc", "#818cf8", "#e0e7ff"]],
    ["#f4efe6", ["#1d3557", "#e63946", "#457b9d", "#2a2a2a"]],
  ];

  let n = $state(0);
  const [background, colors] = $derived(PALETTES[n % PALETTES.length]);
</script>

<FlowField {background} {colors} seed={7 + n * 11} style="min-height: 480px">
  <button type="button" class="uv-flow-next" onclick={() => (n = n + 1)}>New current</button>
</FlowField>
