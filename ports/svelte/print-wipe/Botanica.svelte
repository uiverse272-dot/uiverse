<script lang="ts">
  import "./print-wipe.css";

  /** A sample print: three flowers, as line work or in two inks on coloured paper. */
  let { inks }: { inks?: { paper: string; leaf: string; flower: string } } = $props();

  const { paper, leaf, flower } = $derived(inks ?? { paper: "#f5f0df", leaf: "none", flower: "none" });
</script>

<svg viewBox="0 0 560 366" aria-hidden="true">
  <rect width="560" height="366" fill={paper} /><g stroke={inks ? "#221d17" : "#544c37"}>
    {#each [[112, 130, 1], [291, 92, 0.75], [414, 190, 1.18]] as [x, y, s] (x)}<g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M0 0Q-20 160 62 390" stroke-width="5" fill="none" />{#each [0, 1, 2, 3, 4] as j (j)}<path
            transform={`translate(${j * 6} ${90 + j * 43}) scale(${j % 2 ? -1 : 1} 1)`}
            d="M0 0Q65 -65 112 -53Q80 22 0 0"
            fill={leaf}
          />{/each}{#each { length: 14 } as _, i}<ellipse
            cy="-49"
            rx="16"
            ry="45"
            transform={`rotate(${((i * 360) / 14).toFixed(2)})`}
            fill={flower}
          />{/each}<circle r="27" fill={leaf} />
      </g>{/each}
  </g>
</svg>
