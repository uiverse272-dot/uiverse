<script lang="ts">
  import { type Snippet } from "svelte";
  import "./login-shutters.css";

  let { x, y, room = "#ffd98a", children }: { x: number; y: number; room?: string; children?: Snippet } = $props();
</script>

<g transform={`translate(${x} ${y})`}>
  <path d="M-6-6h92v122H-6z" fill="#fff3dc" /><path d="M0 0h80v110H0z" fill={room} />{@render children?.()}<path
    class="uv-lshu-l"
    d="M0 0h40v110H0zM6 12h28M6 24h28M6 36h28M6 48h28M6 60h28M6 72h28M6 84h28M6 96h28"
    fill="#2f7d6b"
    stroke="#1f5c4e"
    stroke-width="3"
  /><path
    class="uv-lshu-r"
    d="M40 0h40v110H40zM46 12h28M46 24h28M46 36h28M46 48h28M46 60h28M46 72h28M46 84h28M46 96h28"
    fill="#2f7d6b"
    stroke="#1f5c4e"
    stroke-width="3"
  /><path d="M-12 112H92v10H-12z" fill="#fff3dc" />
</g>
