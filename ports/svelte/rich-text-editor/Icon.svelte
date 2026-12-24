<script lang="ts">
  import "./rich-text-editor.css";

  let { d }: { d: string } = $props();
</script>

<svg viewBox="0 0 24 24" aria-hidden="true"><path {d} /></svg>
