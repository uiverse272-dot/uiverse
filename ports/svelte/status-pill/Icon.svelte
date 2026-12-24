<script lang="ts">
  import "./status-pill.css";

  let { d }: { d: string } = $props();
</script>

<svg viewBox="0 0 20 20" aria-hidden="true"><path {d} /></svg>
