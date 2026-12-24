<script lang="ts">
  import { PLATES } from "./pricing-arabic-gym";
  import "./pricing-arabic-gym.css";

  let { plates }: { plates: number } = $props();
</script>

<svg class="uv-pgym-bar" viewBox="0 0 210 86" aria-hidden="true">
  <path d="M4 40h202v6H4z" fill="#8d929d" />{#each PLATES.slice(0, plates) as [color, r], i}{#each [152 + i * 13, 47 - i * 13] as x (x)}<path
        d={`M${x} ${43 - r}h11v${r * 2}h-11z`}
        fill={color}
      />{/each}{/each}
</svg>
