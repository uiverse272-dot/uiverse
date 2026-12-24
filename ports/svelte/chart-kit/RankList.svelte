<script lang="ts">
  import "./chart-kit.css";

  let { items, max }: { items: { name: string; value: number }[]; /** the value of a full bar */ max?: number } = $props();

  const top = $derived(max ?? Math.max(1, ...items.map((i) => i.value)));
</script>

<ul class="uv-chart uv-chart-rank">
  {#each items as i (i.name)}<li><span>{i.name}</span><i style:width={`${(i.value / top) * 100}%`}></i><span>{i.value}</span></li>{/each}
</ul>
