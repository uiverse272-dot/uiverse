<script lang="ts">
  import Icon from "./Icon.svelte";
  import "./sidebar-nav.css";

  /** Opens the drawer. Put it in your page header: it only shows in a window under 760px. */
  let { onClick, label = "Open sidebar" }: { onClick: () => void; label?: string } = $props();
</script>

<button type="button" class="uv-rail-open" aria-label={label} aria-haspopup="dialog" onclick={onClick}><Icon d="M4 7h16M4 12h16M4 17h16" /></button>
