<script lang="ts">
  import CopyButton from "./CopyButton.svelte";
  import "./copy-button.css";

  const command = "npm create vite";
</script>

<div
  style="display: inline-flex; align-items: center; gap: 10px; padding: 7px 7px 7px 20px; border: 1px solid #e7e5e0; border-radius: 16px; background: #fff; color: #18181b"
>
  <code style="font: 15px ui-monospace, Menlo, monospace">{command}</code><CopyButton text={command} />
</div>
