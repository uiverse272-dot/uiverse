<script lang="ts">
  import type { PillActivity } from "./types";
  import Icon from "./Icon.svelte";
  import PillButton from "./PillButton.svelte";
  import PillRoad from "./PillRoad.svelte";
  import PillWave from "./PillWave.svelte";
  import StatusPill from "./StatusPill.svelte";
  import "./status-pill.css";

  /* everything here is invented: the caller, the song and the taxi */
  const PAUSE = "M4 3h4v14H4zM12 3h4v14h-4z",
    PLAY = "M5 3l12 7-12 7z",
    NO = "M5 3l5 5 5-5 2 2-5 5 5 5-2 2-5-5-5 5-2-2 5-5-5-5z",
    YES = "M4 3c1-1 3-1 4 1l1 3-2 2c1 2 2 3 4 4l2-2 3 1c2 1 2 3 1 4-2 3-6 2-9-1S1 5 4 3z";
  const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  let kind = $state("timer");
  let open = $state(true);
  let left = $state(272);
  let running = $state(true);
  let talk = $state<number | null>(null);
  let at = $state(38);
  let playing = $state(true);
  let away = $state(12);

  $effect(() => {
    void [running, playing];
    const t = setInterval(() => {
      if (running) left = Math.max(0, left - 1);
      if (playing) at = (at + 1) % 184;
      talk = talk === null ? talk : talk + 1;
      away = Math.max(0, away - 0.25);
    }, 1000);
    return () => clearInterval(t);
  });

  const show = (k: string) => {
    if (k === "timer") {
      left = left || 272;
      running = true;
    }
    if (k === "call") talk = null;
    if (k === "taxi") away = away || 12;
    kind = k;
    open = true;
  };
  const time = $derived(left ? clock(left) : "Done");
  const eta = $derived(away > 1 ? `${Math.round(away)} min away` : "It’s outside");
  const activities: Record<string, PillActivity> = $derived({
    timer: {
      id: "timer",
      label: "Pasta timer",
      small: small2,
      big: big,
    },
    call: {
      id: "call",
      label: talk === null ? "Yara is calling" : "On a call with Yara",
      small: small3,
      big: big2,
    },
    music: {
      id: "music",
      label: "Slow Orange by The Evening Buses",
      small: small4,
      big: big3,
    },
    taxi: {
      id: "taxi",
      label: "Taxi on its way",
      small: small5,
      big: big4,
    },
  });
</script>

{#snippet small2()}<span>Pasta</span><span class="uv-pill-num" style="color: #ffb45c">{time}</span>{/snippet}

{#snippet big()}{#if left}<PillButton label={running ? "Pause" : "Start"} color="#7a4a12" onClick={() => (running = !running)}>
      <Icon d={running ? PAUSE : PLAY} />
    </PillButton>{/if}<PillButton label={left ? "Cancel timer" : "Clear timer"} onClick={() => (kind = "none")}><Icon d={NO} /></PillButton><span
    class="uv-pill-text"
    style="text-align: end"
  >
    <small>Pasta</small><b class="uv-pill-num" style="color: #ffb45c; font-size: 34px; line-height: 1">{time}</b>
  </span>{/snippet}

{#snippet small3()}<span>Yara</span><span class="uv-pill-num" style="color: #7ddf8a">{talk === null ? "Calling" : clock(talk)}</span>{/snippet}

{#snippet big2()}<svg width="54" height="54" viewBox="0 0 54 54" style="flex: none; border-radius: 50%" aria-hidden="true">
    <path fill="#8fd0c4" d="M0 0h54v54H0z" /><path d="M8 54c0-14 8-19 19-19s19 5 19 19z" fill="#e2503a" /><circle
      cx="27"
      cy="24"
      r="12"
      fill="#c98a5e"
    /><path d="M14 25c-2-14 6-18 13-18s16 4 13 18c-3-7-7-9-13-9s-10 2-13 9z" fill="#2a1620" />
  </svg><span class="uv-pill-text"><small class="uv-pill-num">{talk === null ? "Calling you" : clock(talk)}</small><b>Yara</b></span><PillButton
    label={talk === null ? "Decline" : "Hang up"}
    color="#d93a29"
    onClick={() => (kind = "none")}
  >
    <Icon d={NO} />
  </PillButton>{#if talk === null}<PillButton
      label="Answer"
      color="#2b8a4b"
      onClick={() => {
        talk = 0;
        open = false;
      }}
    >
      <Icon d={YES} />
    </PillButton>{/if}{/snippet}

{#snippet small4()}<span style="width: 20px; height: 20px; border-radius: 5px; background: #ff8a5c"></span><PillWave {playing} />{/snippet}

{#snippet big3()}<div class="uv-pill-row">
    <svg width="54" height="54" viewBox="0 0 54 54" style="flex: none; border-radius: 12px" aria-hidden="true">
      <path fill="#ff8a5c" d="M0 0h54v54H0z" /><circle cx="27" cy="27" r="17" fill="#ffe2b0" /><path d="M10 27a17 17 0 0 1 34 0z" fill="#5c2548" />
    </svg><span class="uv-pill-text"><b>Slow Orange</b><small>The Evening Buses</small></span><PillWave {playing} />
  </div>
  <div class="uv-pill-row">
    <span class="uv-pill-num">{clock(at)}</span><input
      type="range"
      min={0}
      max={184}
      value={at}
      oninput={(e) => (at = Number(e.currentTarget.value))}
      aria-label="Position in song"
      aria-valuetext={clock(at)}
    /><PillButton label={playing ? "Pause" : "Play"} onClick={() => (playing = !playing)}><Icon d={playing ? PAUSE : PLAY} /></PillButton>
  </div>{/snippet}

{#snippet small5()}<span>Taxi</span><span style="color: #ffd257">{eta}</span>{/snippet}

{#snippet big4()}<span class="uv-pill-text"><small>White car, plate 4182</small><b>{eta}</b></span><PillRoad
    progress={1 - away / 12}
    label="Taxi’s way to you"
  >
    <svg viewBox="0 0 50 24">
      <path d="M3 18v-6l8-2 6-7h16l7 8 7 2v5z" fill="#ffd257" /><path d="M19 5h6v5H15zM27 5h5l5 5H27z" fill="#0d0a0f" /><path
        d="M8 18a5 5 0 1 0 10 0 5 5 0 0 0-10 0ZM32 18a5 5 0 1 0 10 0 5 5 0 0 0-10 0Z"
        fill="#fff"
      /><path d="M11 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM35 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z" fill="#0d0a0f" />
    </svg>
  </PillRoad>{/snippet}

<div
  style="display: flex; flex-direction: column; justify-content: space-between; min-height: 340px; padding: 22px 12px; border-radius: 20px; background: #f0a36b; color: #2a1620; font: 600 15px/1.25 'Avenir Next', 'Segoe UI', system-ui, sans-serif"
>
  <StatusPill activity={activities[kind] ?? null} {open} onOpenChange={(next) => (open = next)} />
  <div role="group" aria-label="Show" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 8px">
    {#each ["timer", "call", "music", "taxi", "none"] as k (k)}<button
        type="button"
        aria-pressed={k === kind}
        onclick={() => show(k)}
        style="min-height: 44px; padding: 0 18px; border: 0; border-radius: 99px; font: inherit; text-transform: capitalize; cursor: pointer"
        style:background={k === kind ? "#2a1620" : "#fff6ea"}
        style:color={k === kind ? "#fff6ea" : "#2a1620"}
      >
        {k === "none" ? "Nothing" : k}
      </button>{/each}
  </div>
</div>
