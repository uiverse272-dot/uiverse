<script lang="ts">
  /**
   * Day and night toggle. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <DayNightToggle night={dark} onChange={(v) => (dark = v)} />
   *
   * A real switch: the sun sets into a moon and the clouds clear for stars. `--uv-size` is its height.
   */
  import "./day-night-toggle.css";

  let { night, onChange, label = "Dark mode" }: { night: boolean; onChange: (night: boolean) => void; label?: string } = $props();
</script>

<!-- every number is out of the 180 × 76 it was drawn at: left, top, size -->
{#snippet spots(list: number[][])}{#each list as [x, y, size], i}<i
      style:left={`calc(${x} * var(--_u))`}
      style:top={`calc(${y} * var(--_u))`}
      style:width={`calc(${size} * var(--_u))`}
      style:height={`calc(${size} * var(--_u))`}
      style:animation-delay={`${i * 0.45}s`}
    ></i>{/each}{/snippet}

<button type="button" class="uv-sky" role="switch" aria-checked={night} aria-label={label} onclick={() => onChange(!night)}>
  <span class="uv-sky-stars">
    {@render spots([
      [26, 16, 4],
      [52, 42, 4],
      [40, 58, 3],
      [78, 20, 3],
      [94, 50, 4],
    ])}
  </span><span class="uv-sky-clouds">
    {@render spots([
      [124, 34, 56],
      [94, 52, 44],
      [64, 64, 40],
    ])}
  </span><span class="uv-sky-knob">
    {@render spots([
      [14, 12, 16],
      [36, 30, 9],
      [20, 40, 7],
    ])}
  </span>
</button>
