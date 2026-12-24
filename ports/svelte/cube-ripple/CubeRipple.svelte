<script lang="ts">
  /**
   * Cube ripple. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <CubeRipple mode="word" word="HELLO" style={{ height: 520 }} />
   *
   * A tray of 289 cubes that behaves like water, in plain WebGL. Move across it to leave a wake, press to drop a stone.
   * `mode` is a slow swell, rain, or spelling a word one letter at a time. It has no background of its own,
   * and where WebGL is off the space stays empty.
   */
  import { untrack } from "svelte";
  import { cubes, glCanvas, LIFT, MID, rgb, stage, SUNSET, TILT, tray } from "./cube-ripple";
  import type { CubeRippleProps } from "./types";
  import "./cube-ripple.css";

  let {
    label = "A square tray of cubes rippling like water",
    mode = "calm",
    word = "HELLO♥",
    colors = SUNSET,
    speed = 1,
    class: className = "",
    ...rest
  }: CubeRippleProps = $props();

  let host = $state<HTMLDivElement>();
  const clock = { current: 0 };
  let nudge: (() => void) | undefined;
  const live = untrack(() => ({
    mode,
    letters: [...word],
    speed,
    inks: [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ],
    fresh: true,
  }));
  let life = $state(0);
  const palette = $derived(colors.join("|"));

  /* settings reach the running tray through a ref, so changing one never rebuilds it */
  $effect(() => {
    live.inks = palette.split("|").map(rgb);
    nudge?.();
  });
  $effect(() => {
    Object.assign(live, { mode, letters: [...word].filter((c) => c.trim()), fresh: true });
    nudge?.();
  });
  $effect(() => {
    live.speed = speed;
    nudge?.();
  });

  $effect(() => {
    void life;
    const el = host;
    if (!el) return;
    let halt = () => {};
    const { canvas, remove } = glCanvas(el, () => {
      halt();
      life = life + 1;
    });
    const draw = cubes(canvas);
    if (!draw) return remove();
    const water = tray();
    let half: [number, number] = [12, 12],
      calm = false,
      before: number[] | null = null;
    const settle = (n: number) => {
      for (let i = 0; i < n; i++) water.step(0.016, live.mode, live.letters);
    };
    settle(90);
    const { wake, stop } = stage(
      canvas,
      clock,
      () => live.speed,
      (w, h) => {
        const tall = Math.max(10.4, 13 / (w / h));
        half = [(tall * w) / h, tall];
      },
      (_, dt, still) => {
        const now = live;
        calm = still;
        if (now.fresh) {
          water.restart();
          now.fresh = false;
          if (still) settle(100);
        }
        if (!still && dt) water.step(Math.min(0.033, dt * now.speed), now.mode, now.letters);
        draw(water.H, half, now.inks);
      },
    );
    nudge = wake;
    halt = stop;

    /* from the screen to the tray: undo the isometric view on the level where the water rests */
    const cell = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect(),
        x = (((e.clientX - r.left) / r.width) * 2 - 1) * half[0],
        y = (1 - ((e.clientY - r.top) / r.height) * 2) * half[1] - LIFT;
      const u = x * Math.SQRT1_2,
        v = (-y / Math.sin(TILT)) * Math.SQRT1_2;
      return [u + v + MID, v - u + MID];
    };
    const move = (e: PointerEvent) => {
      const at = cell(e);
      if (before && !calm) {
        const far = Math.min(Math.hypot(at[0] - before[0], at[1] - before[1]), 2);
        if (far > 0.05) water.drop(at[0], at[1], far * 2.6);
      }
      before = at;
    };
    const gone = () => {
      before = null;
    };
    const press = (e: PointerEvent) => {
      if (!calm && !e.button) {
        const at = cell(e);
        water.drop(at[0], at[1], 17);
      }
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", gone);
    el.addEventListener("pointerdown", press);
    return () => {
      nudge = undefined;
      stop();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", gone);
      el.removeEventListener("pointerdown", press);
      remove();
    };
  });
</script>

<div role="img" aria-label={label} class={`uv-cube ${className}`} {...rest}><div bind:this={host}></div></div>
