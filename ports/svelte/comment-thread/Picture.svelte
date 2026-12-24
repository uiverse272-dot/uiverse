<script lang="ts">
  import { inks } from "./comment-thread";
  import { toCss } from "./style";
  import "./comment-thread.css";

  let { name }: { name: string } = $props();
</script>

<span
  class="uv-cthr-pic"
  aria-hidden="true"
  style={toCss(name ? { background: inks[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % inks.length] } : undefined)}
>
  {[...name][0]}
</span>
