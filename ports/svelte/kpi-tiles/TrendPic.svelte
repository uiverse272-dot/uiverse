<script lang="ts">
  import Pic from "./Pic.svelte";
  import "./kpi-tiles.css";

  let { values }: { values: number[] } = $props();

  const top = $derived(Math.max(1, ...values));
  const at = (v: number, i: number) => `${(i * 180) / (values.length - 1)} ${72 - (v / top) * 62}`;
  const line = $derived(values.map(at).join("L"));
</script>

<Pic>
  <path d={`M${line}L180 78L0 78Z`} fill="var(--_hot)" opacity=".14" /><path
    d={`M${line}`}
    fill="none"
    stroke="var(--_hot)"
    stroke-width="2.5"
    stroke-linejoin="round"
  /><circle cx="180" cy={72 - (values[values.length - 1] / top) * 62} r="4" fill="var(--_hot)" />
</Pic>
