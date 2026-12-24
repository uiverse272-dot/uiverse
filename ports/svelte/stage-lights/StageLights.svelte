<script lang="ts">
  /**
   * Stage light background. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <StageLights colors={["#ffb347", "#ff5a36", "#ffe9c4"]} haze={55} beam={38}><h1>Opening night</h1></StageLights>
   *
   * Three spotlights cut through haze, sway a little and swing round to follow the pointer. One WebGL shader; where WebGL
   * is off you get a plain warm glow. `speed={0}` and reduced motion hold it still. Colours: any CSS colour except a `var()`.
   */
  import { untrack } from "svelte";
  import { AMBER, follow, glCanvas, LIGHTS, rgb, shader, stage } from "./stage-lights";
  import type { StageLightsProps } from "./types";
  import "./stage-lights.css";

  let { colors = AMBER, haze = 55, beam = 38, speed = 1, class: className = "", children, ...rest }: StageLightsProps = $props();

  let host = $state<HTMLDivElement>();
  const clock = { current: 6 };
  let nudge: (() => void) | undefined;
  const live = untrack(() => ({
    gels: [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ],
    haze,
    beam,
    speed,
  }));
  let life = $state(0);
  const palette = $derived(colors.join("|"));

  /* settings reach the running shader through a ref, so a slider never rebuilds it */
  $effect(() => {
    live.gels = palette.split("|").map((c) => rgb(c).map((v) => v ** 2.2));
    nudge?.();
  });
  $effect(() => {
    Object.assign(live, { haze, beam, speed });
    nudge?.();
  });

  $effect(() => {
    void life;
    if (!host) return;
    let halt = () => {};
    const { canvas, remove } = glCanvas(host, () => {
      halt();
      life = life + 1;
    });
    const paint = shader(canvas, LIGHTS);
    if (!paint) return remove();
    let dye = live.gels,
      aim = 0.5,
      to: number | null = null,
      owed = 1,
      width = 1;
    const { wake, stop } = stage(
      canvas,
      clock,
      () => live.speed,
      (w) => {
        width = w;
        owed = 1;
      },
      (t, dt, still) => {
        const now = live;
        owed += dt;
        /* smoke doesn't need more than forty frames a second */
        if (!still && owed < 0.024) return;
        const near = still ? 1 : 1 - Math.pow(0.95, owed * 60);
        aim += ((to ?? 0.5 + Math.sin(t * 0.28) * 0.14) - aim) * near;
        dye = dye.map((c, i) => c.map((v, j) => v + (now.gels[i][j] - v) * near));
        owed = 0;
        paint({ time: t, aim: [aim, 0], haze: now.haze / 100, wide: 0.06 + (now.beam / 100) * 0.3, a: dye[0], b: dye[1], c: dye[2] });
      },
      1.5,
      1500,
    );
    nudge = wake;
    halt = stop;
    const unfollow = follow(canvas, (at) => {
      to = at && at.x / width;
      wake();
    });
    return () => {
      nudge = undefined;
      stop();
      unfollow();
      remove();
    };
  });
</script>

<div class={`uv-stlt ${className}`} {...rest}>
  <div bind:this={host} class="uv-stlt-sky" aria-hidden="true"></div>
  <div class="uv-stlt-in">{@render children?.()}</div>
</div>
