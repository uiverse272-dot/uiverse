<script lang="ts">
  import "./sidebar-nav.css";

  let { d, class: className }: { d: string; class?: string } = $props();
</script>

<svg class={className} viewBox="0 0 24 24" aria-hidden="true"><path {d} /></svg>
