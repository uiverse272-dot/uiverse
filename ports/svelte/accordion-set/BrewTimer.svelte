<script lang="ts">
  import { FULL, stages } from "./accordion-set";
  import "./accordion-set.css";

  /* counts ten times too fast, so you can watch it work */
  let start = $state(0);
  let secs = $state(0);
  const running = $derived(start > 0 && secs < FULL);
  $effect(() => {
    void start;
    if (!running) return;
    const id = setInterval(() => (secs = Math.min(FULL, (Date.now() - start) / 100)), 100);
    return () => clearInterval(id);
  });
  const left = $derived(Math.ceil(FULL - secs));
</script>

<div style="display: flex; gap: 16px; align-items: center; margin-top: 12px">
  <div
    style="display: grid; place-items: center; width: 92px; height: 92px; flex: none; border-radius: 50%"
    style:background={`radial-gradient(#f6eddc 36px, transparent 37px), conic-gradient(#b0451c ${(secs / FULL) * 360}deg, #d9c8ab 0)`}
  >
    <b style="font-size: 20px; font-variant-numeric: tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</b>
  </div>
  <div>
    <b role="status">{start ? stages.filter(([s]) => secs >= s).at(-1)![1] : "Ready when you are"}</b><br /><button
      type="button"
      onclick={() => {
        const wasRunning = running;
        secs = 0;
        start = wasRunning ? 0 : Date.now();
      }}
      style="margin-top: 8px; padding: 9px 18px; border: 0; background: #2b1a10; color: #f6eddc; font: inherit; font-weight: 700; cursor: pointer"
    >
      {running ? "Stop" : "Start timer"}
    </button>
  </div>
</div>
