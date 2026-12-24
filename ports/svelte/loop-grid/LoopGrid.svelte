<script lang="ts">
  /**
   * Pocket rhythm sequencer. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <LoopGrid title="BEAT/08" defaultPattern={["x..xx...", "..x...x."]} onChange={(rows) => save(rows)} />
   *
   * An eight-step drum machine whose sounds are made in the browser, no files. Notes are booked ahead on the audio clock,
   * so the beat stays even while the page is busy. Arrow keys move between pads. It stops when the tab is hidden.
   */
  import { onMount, untrack } from "svelte";
  import { BEAT, KIT } from "./loop-grid";
  import type { LoopGridProps } from "./types";
  import "./loop-grid.css";

  let {
    title = "BEAT/08",
    tracks = KIT,
    defaultPattern = BEAT,
    defaultTempo = 112,
    onChange,
    class: className = "",
    ...rest
  }: LoopGridProps = $props();

  const steps = $derived(Math.max(1, ...defaultPattern.map((r) => r.length)));
  const id = $props.id();
  let pattern = $state.raw(untrack(() => tracks.map((_, i) => (defaultPattern[i] ?? "").padEnd(steps, "."))));
  let tempo = $state(untrack(() => defaultTempo));
  let playing = $state(false);
  let live = $state(-1);
  let cleared = $state.raw<string[]>();
  let spot = $state.raw([0, 0]);
  let grid = $state<HTMLDivElement>();
  let audio: AudioContext | undefined;
  const empty = $derived(!pattern.some((r) => r.includes("x")));
  onMount(() => () => {
    void audio?.close();
    audio = undefined;
  });

  $effect(() => {
    void steps;
    const ctx = audio;
    if (!playing || !ctx) return;
    let next = ctx.currentTime + 0.05,
      step = 0;
    const booked: { step: number; when: number }[] = [];
    const book = () => {
      while (next < ctx.currentTime + 0.12) {
        const { pattern: rows, tempo: bpm, tracks: kit } = { pattern, tempo, tracks };
        kit.forEach((t, i) => {
          if (rows[i]?.[step] === "x") t.hit(ctx, next);
        });
        booked.push({ step, when: next });
        step = (step + 1) % steps;
        next += 30 / bpm;
      }
      while (booked.length > 1 && booked[1].when <= ctx.currentTime) booked.shift();
      if (booked[0]?.when <= ctx.currentTime) live = booked[0].step;
    };
    const timer = setInterval(book, 25),
      hidden = () => {
        if (document.hidden) playing = false;
      };
    document.addEventListener("visibilitychange", hidden);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", hidden);
      live = -1;
    };
  });

  const change = (rows: string[]) => {
    pattern = rows;
    onChange?.(rows);
  };
  function toggle(row: number, step: number) {
    change(pattern.map((r, i) => (i === row ? r.slice(0, step) + (r[step] === "x" ? "." : "x") + r.slice(step + 1) : r)));
    cleared = undefined;
  }
  async function play() {
    if (playing) {
      playing = false;
      return;
    }
    audio ??= new AudioContext();
    await audio.resume();
    if (audio) playing = true;
  }
  function arrows(e: KeyboardEvent) {
    const rtl = getComputedStyle(e.currentTarget as Element).direction === "rtl" ? -1 : 1;
    const d = { ArrowLeft: [0, -rtl], ArrowRight: [0, rtl], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    if (!d) return;
    e.preventDefault();
    const row = Math.max(0, Math.min(tracks.length - 1, spot[0] + d[0])),
      step = Math.max(0, Math.min(steps - 1, spot[1] + d[1]));
    spot = [row, step];
    grid?.querySelector<HTMLElement>(`[data-at="${row}-${step}"]`)?.focus();
  }
</script>

<div role="group" aria-label={title} class={`uv-loop ${className}`} {...rest}>
  <div class="uv-loop-row">
    <b aria-hidden="true">{title}</b><button
      type="button"
      class="uv-loop-clear"
      onclick={() => {
        if (empty && cleared) {
          change(cleared);
          cleared = undefined;
        } else if (!empty) {
          cleared = pattern;
          change(pattern.map((r) => ".".repeat(r.length)));
        }
      }}
    >
      {empty && cleared ? "Restore" : "Clear"}
    </button>
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div bind:this={grid} role="group" aria-label="Pads" class="uv-loop-pads" style:--_n={steps} onkeydown={arrows}>
    {#each tracks as t, i (t.name)}<div style:--_c={t.color}>
        <small aria-hidden="true">{t.name}</small>{#each { length: steps } as _, s}<button
            type="button"
            data-at={`${i}-${s}`}
            data-live={s === live || undefined}
            aria-label={`${t.name} ${s + 1}`}
            aria-pressed={pattern[i]?.[s] === "x"}
            tabindex={spot[0] === i && spot[1] === s ? 0 : -1}
            onfocusin={() => (spot = [i, s])}
            onclick={() => toggle(i, s)}
          ></button>{/each}
      </div>{/each}
  </div>
  <div class="uv-loop-row">
    <button type="button" class="uv-loop-play" onclick={play}>{playing ? "Stop" : "Play"}</button>
    <div class="uv-loop-tempo">
      <label for={id}>{tempo} BPM</label><input
        {id}
        type="range"
        min={60}
        max={180}
        value={tempo}
        aria-valuetext={`${tempo} beats a minute`}
        oninput={(e) => (tempo = +e.currentTarget.value)}
      />
    </div>
  </div>
</div>
