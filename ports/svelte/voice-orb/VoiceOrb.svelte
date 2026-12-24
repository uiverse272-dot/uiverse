<script lang="ts">
  /**
   * Voice orb. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <VoiceOrb state="listen" level={volume} />
   *
   * A living orb for voice products that moves differently while it listens, thinks and speaks, so people know whose turn
   * it is. `level` is `{ current: 0 }`, the loudness from 0 to 1: set `volume.current` from your audio, nothing redraws. One
   * WebGL shader; where WebGL is off you get a plain sphere. Put it in a button if people talk to it by pressing it.
   */
  import { untrack } from "svelte";
  import { COOL, glCanvas, HEAT, ORB, rgb, shader, stage, type VoiceOrbState, WARM } from "./voice-orb";
  import type { VoiceOrbProps } from "./types";
  import "./voice-orb.css";

  let { state: mode = "idle", level, size = 420, cool = COOL, warm = WARM, class: className = "", style, ...rest }: VoiceOrbProps = $props();

  let host = $state<HTMLSpanElement>();
  const clock = { current: 4 };
  let nudge: (() => void) | undefined;
  const live: { state: VoiceOrbState; level?: { readonly current: number }; inks: Record<string, number[]> } = untrack(() => ({
    state: mode,
    level,
    inks: {},
  }));
  let life = $state(0);
  const palette = $derived([...cool, ...warm].join("|"));

  $effect(() => {
    live.inks = Object.fromEntries(palette.split("|").map((c, i) => [["c0", "c1", "c2", "h0", "h1", "h2"][i], rgb(c)]));
    nudge?.();
  });
  $effect(() => {
    live.state = mode;
    live.level = level;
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
    const paint = shader(canvas, ORB);
    if (!paint) return remove();
    const now = { loud: 0, think: 0, warm: 0, awake: 0 };
    let t = 4,
      turned = 0;
    const { wake, stop } = stage(
      canvas,
      clock,
      () => 1,
      () => {},
      (_, dt, still) => {
        const { state: s, level: read, inks } = live;
        const heard = s === "listen" || s === "speak" ? Math.max(0, Math.min(1, read?.current ?? 0.3)) : 0;
        const near = (rate: number) => (still ? 1 : 1 - Math.pow(1 - rate, dt * 60));
        now.loud += ((still ? 0 : heard) - now.loud) * near(0.22);
        now.think += (+(s === "think") - now.think) * near(0.06);
        now.warm += (HEAT[s] - now.warm) * near(0.06);
        now.awake += (+(s !== "idle") - now.awake) * near(0.06);
        if (!still) {
          t += dt * (1 + now.loud * 1.3);
          turned += dt * now.think * 2.4;
        }
        paint({ time: t, loud: now.loud, think: turned, warm: now.warm, awake: now.awake, ...inks });
      },
    );
    nudge = wake;
    halt = stop;
    return () => {
      nudge = undefined;
      stop();
      remove();
    };
  });
</script>

<span class={`uv-orb ${className}`} style="inline-size: {`${size}px`}; {style ?? ''}" {...rest}>
  <span bind:this={host} aria-hidden="true"></span>
</span>
