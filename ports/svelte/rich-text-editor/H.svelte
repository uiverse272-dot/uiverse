<script lang="ts">
  import "./rich-text-editor.css";

  let { n }: { n: string } = $props();
</script>

<span>H<sub>{n}</sub></span>
