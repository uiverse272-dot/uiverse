<script lang="ts">
  import { page, size } from "./support-chat";
  import Icon from "./Icon.svelte";
  import "./support-chat.css";

  let { name, bytes }: { name: string; bytes: number } = $props();
</script>

<span class="uv-sup-file"><Icon d={page} /><b>{name}</b>{size(bytes)}</span>
