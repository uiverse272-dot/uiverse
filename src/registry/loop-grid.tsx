"use client";

/**
 * Pocket rhythm sequencer. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <LoopGrid title="BEAT/08" defaultPattern={["x..xx...", "..x...x."]} onChange={(rows) => save(rows)} />
 *
 * An eight-step drum machine whose sounds are made in the browser, no files. Notes are booked ahead on the audio clock,
 * so the beat stays even while the page is busy. Arrow keys move between pads. It stops when the tab is hidden.
 */
import { useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent } from "react";

export type LoopTrack = {
  name: string;
  color: string;
  /** Plays one hit at `when` on the audio clock. */
  hit: (audio: AudioContext, when: number) => void;
};

export type LoopGridProps = Omit<ComponentProps<"div">, "children" | "onChange" | "title"> & {
  title?: string;
  tracks?: LoopTrack[];
  /** One text per track, `x` for a hit. Its length is the number of steps. */
  defaultPattern?: string[];
  defaultTempo?: number;
  onChange?: (pattern: string[]) => void;
};

/** A plain electronic hit. `slide` is where the pitch falls to. */
export const tone = (type: OscillatorType, pitch: number, loud: number, seconds: number, slide?: number): LoopTrack["hit"] => (audio, when) => {
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(pitch, when);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, when + 0.13);
  gain.gain.setValueAtTime(loud, when);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + seconds);
  osc.connect(gain).connect(audio.destination);
  osc.start(when);
  osc.stop(when + seconds + 0.02);
};

const KIT: LoopTrack[] = [
  { name: "Kick", color: "#ff643d", hit: tone("sine", 155, 0.2, 0.23, 45) },
  { name: "Rim", color: "#ffe451", hit: tone("triangle", 395, 0.09, 0.1) },
  { name: "Hat", color: "#94c5fc", hit: tone("square", 5900, 0.012, 0.034) },
  { name: "Bell", color: "#93e1a1", hit: tone("sine", 880, 0.06, 0.29) },
];
const BEAT = ["x..xx...", "..x...x.", "x.x.x.xx", ".x...x.."];

export function LoopGrid({ title = "BEAT/08", tracks = KIT, defaultPattern = BEAT, defaultTempo = 112, onChange, className = "", ...rest }: LoopGridProps) {
  const steps = Math.max(1, ...defaultPattern.map((r) => r.length)), id = useId();
  const [pattern, setPattern] = useState(() => tracks.map((_, i) => (defaultPattern[i] ?? "").padEnd(steps, ".")));
  const [tempo, setTempo] = useState(defaultTempo), [playing, setPlaying] = useState(false), [live, setLive] = useState(-1), [cleared, setCleared] = useState<string[]>(), [spot, setSpot] = useState([0, 0]);
  const grid = useRef<HTMLDivElement>(null), audio = useRef<AudioContext>(undefined), now = useRef({ pattern, tempo, tracks });
  const empty = !pattern.some((r) => r.includes("x"));

  useEffect(() => { now.current = { pattern, tempo, tracks }; });
  useEffect(() => () => { void audio.current?.close(); audio.current = undefined; }, []);

  useEffect(() => {
    const ctx = audio.current;
    if (!playing || !ctx) return;
    let next = ctx.currentTime + 0.05, step = 0;
    const booked: { step: number; when: number }[] = [];
    const book = () => {
      while (next < ctx.currentTime + 0.12) {
        const { pattern: rows, tempo: bpm, tracks: kit } = now.current;
        kit.forEach((t, i) => { if (rows[i]?.[step] === "x") t.hit(ctx, next); });
        booked.push({ step, when: next });
        step = (step + 1) % steps;
        next += 30 / bpm;
      }
      while (booked.length > 1 && booked[1].when <= ctx.currentTime) booked.shift();
      if (booked[0]?.when <= ctx.currentTime) setLive(booked[0].step);
    };
    const timer = setInterval(book, 25), hidden = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener("visibilitychange", hidden);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", hidden); setLive(-1); };
  }, [playing, steps]);

  const change = (rows: string[]) => { setPattern(rows); onChange?.(rows); };
  function toggle(row: number, step: number) {
    change(pattern.map((r, i) => (i === row ? r.slice(0, step) + (r[step] === "x" ? "." : "x") + r.slice(step + 1) : r)));
    setCleared(undefined);
  }
  async function play() {
    if (playing) return setPlaying(false);
    audio.current ??= new AudioContext();
    await audio.current.resume();
    if (audio.current) setPlaying(true);
  }
  function arrows(e: KeyboardEvent) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
    const d = { ArrowLeft: [0, -rtl], ArrowRight: [0, rtl], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    if (!d) return;
    e.preventDefault();
    const row = Math.max(0, Math.min(tracks.length - 1, spot[0] + d[0])), step = Math.max(0, Math.min(steps - 1, spot[1] + d[1]));
    setSpot([row, step]);
    grid.current?.querySelector<HTMLElement>(`[data-at="${row}-${step}"]`)?.focus();
  }

  return (
    <div role="group" aria-label={title} className={`uv-loop ${className}`} {...rest}>
      <style href="uv-loop-grid" precedence="medium">{css}</style>
      <div className="uv-loop-row">
        <b aria-hidden="true">{title}</b>
        <button type="button" className="uv-loop-clear" onClick={() => { if (empty && cleared) { change(cleared); setCleared(undefined); } else if (!empty) { setCleared(pattern); change(pattern.map((r) => ".".repeat(r.length))); } }}>{empty && cleared ? "Restore" : "Clear"}</button>
      </div>
      <div ref={grid} role="group" aria-label="Pads" className="uv-loop-pads" style={{ "--_n": steps } as CSSProperties} onKeyDown={arrows}>
        {tracks.map((t, i) => (
          <div key={t.name} style={{ "--_c": t.color } as CSSProperties}>
            <small aria-hidden="true">{t.name}</small>
            {Array.from({ length: steps }, (_, s) => (
              <button key={s} type="button" data-at={`${i}-${s}`} data-live={s === live || undefined} aria-label={`${t.name} ${s + 1}`} aria-pressed={pattern[i]?.[s] === "x"}
                tabIndex={spot[0] === i && spot[1] === s ? 0 : -1} onFocus={() => setSpot([i, s])} onClick={() => toggle(i, s)} />
            ))}
          </div>
        ))}
      </div>
      <div className="uv-loop-row">
        <button type="button" className="uv-loop-play" onClick={play}>{playing ? "Stop" : "Play"}</button>
        <div className="uv-loop-tempo"><label htmlFor={id}>{tempo} BPM</label><input id={id} type="range" min={60} max={180} value={tempo} aria-valuetext={`${tempo} beats a minute`} onChange={(e) => setTempo(+e.target.value)} /></div>
      </div>
    </div>
  );
}

const css = `
.uv-loop, .uv-loop * { box-sizing: border-box; }
.uv-loop { inline-size: 100%; max-inline-size: 580px; padding: clamp(14px, 4%, 32px); border-radius: var(--uv-radius, 20px); background: var(--uv-surface, #24231f); color: var(--uv-ink, #faf5df); font: 16px/1.45 -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; box-shadow: 0 9px #0a0a09, 0 26px 36px #4d3c1355; }
.uv-loop button { border: 0; color: inherit; font: inherit; cursor: pointer; }
.uv-loop :focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
.uv-loop-row { display: flex; align-items: center; justify-content: space-between; gap: 12px 20px; flex-wrap: wrap; }
.uv-loop-row b { font-size: 32px; letter-spacing: -.07em; }
.uv-loop-clear { min-block-size: 32px; padding: 0 2px; background: none; font-size: 14px !important; text-decoration: underline; text-underline-offset: 4px; }
.uv-loop-pads { display: grid; gap: clamp(4px, 1.4%, 9px); margin-block: 24px; }
.uv-loop-pads > div { display: grid; grid-template-columns: 34px repeat(var(--_n), minmax(0, 1fr)); gap: clamp(3px, 1.4%, 9px); align-items: center; }
.uv-loop-pads small { font: 11px ui-monospace, "SF Mono", Menlo, monospace; }
.uv-loop-pads button { min-inline-size: 0; min-block-size: 36px; aspect-ratio: .9; inline-size: 100%; padding: 0; border-radius: 5px; background: #41403b; box-shadow: 0 3px #141311, inset 0 2px #ffffff14; transition: background-color .2s, transform .2s; }
.uv-loop-pads button:hover { filter: brightness(1.12); }
.uv-loop-pads button:active { transform: scale(.95); }
.uv-loop-pads button[aria-pressed="true"] { background: var(--_c); box-shadow: 0 3px #111, 0 0 12px color-mix(in srgb, var(--_c) 25%, transparent); }
.uv-loop-pads button[data-live]:not(:focus-visible) { outline: 2px solid #fff; outline-offset: 1px; }
.uv-loop-play { min-inline-size: 105px; min-block-size: 48px; padding: 0 24px; border-radius: 12px; background: var(--uv-accent, #f76439); color: var(--uv-on, #000) !important; font-weight: 650 !important; }
.uv-loop-play:focus-visible { outline-color: var(--uv-ink, #faf5df); }
.uv-loop-tempo { flex: 0 1 200px; }
.uv-loop-tempo label { font: 13px ui-monospace, "SF Mono", Menlo, monospace; font-variant-numeric: tabular-nums; }
.uv-loop-tempo input { display: block; inline-size: 100%; block-size: 28px; margin: 0; accent-color: var(--uv-accent, #f76439); }
.uv-loop-demo { display: grid; justify-items: center; padding: 40px 16px 56px; background: #efd839; }
@media (prefers-reduced-motion: reduce) { .uv-loop-pads button { transition: none; } .uv-loop-pads button[data-live]:not(:focus-visible) { outline: 0; } }
`;

export default function LoopGridExample() {
  return <div className="uv-loop-demo"><LoopGrid /></div>;
}
