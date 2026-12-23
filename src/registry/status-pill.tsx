"use client";

/**
 * Status pill that changes shape. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <StatusPill activity={{ id: "timer", label: "Pasta timer", small: <span>4:32</span>, big: <TimerFace /> }} open={open} onOpenChange={setOpen} />
 *
 * One pill for whatever is happening now; `activity={null}` is the empty pill. It measures what you put in it,
 * so the spring always lands on the right size. A press opens it; Escape or a press outside folds it away. Wrap it in something
 * `position: fixed` to float it over the page. `label` is read out when the activity changes.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

const css = `
.uv-pill, .uv-pill * { box-sizing: border-box; }
.uv-pill { --_a: var(--uv-accent, #ff8a5c); --_soft: #b9aeb6; --_spring: linear(0, .009, .037 2.1%, .15 4.6%, .56 10.7%, .77 14.3%, .94 18.3%, 1.03 21.4%, 1.082 25%, 1.091 28.3%, 1.07 34%, 1.02 42%, .995 51%, .993 60%, 1); container-type: inline-size; display: grid; justify-items: center; font: 600 15px/1.25 "Avenir Next", "Segoe UI", system-ui, sans-serif; }
.uv-pill-body { position: relative; display: grid; place-content: center; place-items: center; max-width: 100%; overflow: hidden; border-radius: 24px; background: var(--uv-surface, #0d0a0f); color: var(--uv-ink, #fff); box-shadow: 0 14px 40px #3b102266; outline: 0; transition: width .75s var(--_spring), height .75s var(--_spring), border-radius .5s; }
.uv-pill-body[data-wide] { border-radius: var(--uv-radius, 38px); }
.uv-pill-body:focus-visible, .uv-pill-body:has(> button:focus-visible) { outline: 3px solid var(--uv-ink, #fff); outline-offset: 3px; }
.uv-pill button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-pill-body > button { position: absolute; inset: 0; width: 100%; border-radius: inherit; outline: 0; }
/* the press goes through the face to the button under it; only its controls catch their own */
.uv-pill-face { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px; width: max-content; min-width: min(150px, 100cqi); max-width: 100cqi; min-height: 38px; padding: 0 14px; white-space: nowrap; pointer-events: none; animation: uv-pill-in .45s .12s both; }
.uv-pill-face:empty { min-width: 126px; min-height: 36px; }
.uv-pill-face :is(button, input, a) { pointer-events: auto; }
[data-wide] > .uv-pill-face { flex-wrap: wrap; width: min(372px, 100cqi); min-height: 92px; padding: 18px 20px; white-space: normal; }
@keyframes uv-pill-in { from { opacity: 0; filter: blur(8px); transform: scale(.9); } }
.uv-pill-text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.uv-pill-text b { display: block; font-size: 19px; }
.uv-pill-text small { display: block; color: var(--_soft); font-size: 14px; font-weight: 500; }
.uv-pill-num { font-variant-numeric: tabular-nums; }
.uv-pill-row { display: flex; align-items: center; gap: 14px; width: 100%; }
.uv-pill-row input { flex: 1; min-width: 0; height: 24px; margin: 0; accent-color: var(--_a); }
.uv-pill .uv-pill-btn { flex: none; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; background: var(--_c, #2d2730); color: #fff; transition: transform .15s; }
.uv-pill-btn:active { transform: scale(.9); }
.uv-pill-btn:focus-visible, .uv-pill-row input:focus-visible { outline: 2px solid #ffd27a; outline-offset: 2px; }
.uv-pill-btn svg { display: block; width: 20px; height: 20px; fill: currentColor; }
.uv-pill-wave { flex: none; display: flex; align-items: center; gap: 3px; height: 22px; }
.uv-pill-wave i { width: 3px; height: 100%; border-radius: 3px; background: var(--_a); transform: scaleY(.25); animation: uv-pill-wave .7s ease-in-out infinite alternate; }
.uv-pill-wave[data-off] i { animation-play-state: paused; }
@keyframes uv-pill-wave { to { transform: scaleY(1); } }
.uv-pill-road { position: relative; width: 100%; height: 34px; }
.uv-pill-road::before, .uv-pill-road::after { content: ""; position: absolute; inset-inline-start: 0; bottom: 5px; width: 100%; height: 4px; border-radius: 2px; background: #3a333d; }
.uv-pill-road::after { width: calc(var(--_p) * 100%); background: #ffd257; transition: width 1s linear; }
.uv-pill-road > span { position: absolute; z-index: 1; bottom: 7px; inset-inline-start: calc(var(--_p) * (100% - 50px)); width: 50px; transition: inset-inline-start 1s linear; }
.uv-pill-road svg { display: block; width: 100%; }
.uv-pill-road svg:dir(rtl) { transform: scaleX(-1); }
.uv-pill-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@container (max-width: 340px) { [data-wide] > .uv-pill-face { padding: 14px 16px; } .uv-pill .uv-pill-btn { width: 44px; height: 44px; } }
@media (prefers-reduced-motion: reduce) { .uv-pill *, .uv-pill *::after { animation: none !important; transition: none !important; } }
`;

export type PillActivity = {
  /** a new id plays the entrance again */
  id: string;
  /** names the pill and is announced, for example "Yara is calling" */
  label: string;
  small: ReactNode;
  /** without it the pill stays small and cannot be pressed */
  big?: ReactNode;
};

export function StatusPill({ activity, open, onOpenChange }: { activity: PillActivity | null; open: boolean; onOpenChange: (open: boolean) => void }) {
  const body = useRef<HTMLDivElement>(null);
  const face = useRef<HTMLDivElement>(null);
  const inside = useRef(false);
  const wide = open && !!activity?.big;
  const shape = `${activity?.id}-${wide}`;

  useEffect(() => {
    const el = face.current!, pill = body.current!;
    const ro = new ResizeObserver(() => { pill.style.width = `${el.offsetWidth}px`; pill.style.height = `${el.offsetHeight}px`; });
    ro.observe(el);
    /* the button that was pressed may have left with the old face: keep the focus in the pill */
    if (inside.current && !pill.contains(document.activeElement)) (pill.querySelector<HTMLElement>(":scope > button") ?? pill).focus({ preventScroll: true });
    return () => ro.disconnect();
  }, [shape]);

  useEffect(() => {
    if (!wide) return;
    const press = (e: PointerEvent) => { if (!body.current?.contains(e.target as Node)) onOpenChange(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) onOpenChange(false); };
    document.addEventListener("pointerdown", press);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", press); document.removeEventListener("keydown", key); };
  }, [wide, onOpenChange]);

  return (
    <div className="uv-pill">
      <style href="uv-status-pill" precedence="medium">{css}</style>
      <span className="uv-pill-sr" role="status">{activity?.label}</span>
      <div
        ref={body} className="uv-pill-body" role="group" aria-label="Current activity" tabIndex={-1} data-wide={wide || undefined}
        onFocus={() => { inside.current = true; }} onBlur={(e) => { inside.current = e.currentTarget.contains(e.relatedTarget); }}
      >
        {activity?.big ? <button type="button" aria-expanded={wide} aria-label={activity.label} onClick={() => onOpenChange(!wide)} /> : null}
        <div key={shape} ref={face} className="uv-pill-face">{wide ? activity.big : activity?.small}</div>
      </div>
    </div>
  );
}

/** A round button for the open pill. The child is its icon. */
export function PillButton({ label, color, onClick, children }: { label: string; color?: string; onClick: () => void; children: ReactNode }) {
  return <button type="button" className="uv-pill-btn" aria-label={label} title={label} onClick={onClick} style={{ "--_c": color } as CSSProperties}>{children}</button>;
}

/** Sound bars, still while `playing` is false. */
export function PillWave({ playing }: { playing: boolean }) {
  return <span className="uv-pill-wave" data-off={!playing || undefined} aria-hidden="true">{[0, 1.7, 3.4, 5.1, 6.8].map((n) => <i key={n} style={{ animationDelay: `${n * -0.23}s` }} />)}</span>;
}

/** A road with `children` driving along it. `progress` goes from 0 to 1. */
export function PillRoad({ progress, label, children }: { progress: number; label: string; children: ReactNode }) {
  const p = Math.min(1, Math.max(0, progress));
  return <div className="uv-pill-road" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)} style={{ "--_p": p } as CSSProperties}><span aria-hidden="true">{children}</span></div>;
}

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 20 20" aria-hidden="true"><path d={d} /></svg>;
const PAUSE = "M4 3h4v14H4zM12 3h4v14h-4z", PLAY = "M5 3l12 7-12 7z", NO = "M5 3l5 5 5-5 2 2-5 5 5 5-2 2-5-5-5 5-2-2 5-5-5-5z", YES = "M4 3c1-1 3-1 4 1l1 3-2 2c1 2 2 3 4 4l2-2 3 1c2 1 2 3 1 4-2 3-6 2-9-1S1 5 4 3z";
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/* everything here is invented: the caller, the song and the taxi */
export default function StatusPillExample() {
  const [kind, setKind] = useState("timer");
  const [open, setOpen] = useState(true);
  const [left, setLeft] = useState(272);
  const [running, setRunning] = useState(true);
  const [talk, setTalk] = useState<number | null>(null);
  const [at, setAt] = useState(38);
  const [playing, setPlaying] = useState(true);
  const [away, setAway] = useState(12);

  useEffect(() => {
    const t = setInterval(() => {
      if (running) setLeft((n) => Math.max(0, n - 1));
      if (playing) setAt((n) => (n + 1) % 184);
      setTalk((n) => (n === null ? n : n + 1));
      setAway((n) => Math.max(0, n - 0.25));
    }, 1000);
    return () => clearInterval(t);
  }, [running, playing]);

  const show = (k: string) => {
    if (k === "timer") { setLeft((n) => n || 272); setRunning(true); }
    if (k === "call") setTalk(null);
    if (k === "taxi") setAway((n) => n || 12);
    setKind(k);
    setOpen(true);
  };
  const time = left ? clock(left) : "Done";
  const eta = away > 1 ? `${Math.round(away)} min away` : "It’s outside";
  const activities: Record<string, PillActivity> = {
    timer: {
      id: "timer", label: "Pasta timer",
      small: <><span>Pasta</span><span className="uv-pill-num" style={{ color: "#ffb45c" }}>{time}</span></>,
      big: (
        <>
          {left ? <PillButton label={running ? "Pause" : "Start"} color="#7a4a12" onClick={() => setRunning(!running)}><Icon d={running ? PAUSE : PLAY} /></PillButton> : null}
          <PillButton label={left ? "Cancel timer" : "Clear timer"} onClick={() => setKind("none")}><Icon d={NO} /></PillButton>
          <span className="uv-pill-text" style={{ textAlign: "end" }}><small>Pasta</small><b className="uv-pill-num" style={{ color: "#ffb45c", fontSize: 34, lineHeight: 1 }}>{time}</b></span>
        </>
      ),
    },
    call: {
      id: "call", label: talk === null ? "Yara is calling" : "On a call with Yara",
      small: <><span>Yara</span><span className="uv-pill-num" style={{ color: "#7ddf8a" }}>{talk === null ? "Calling" : clock(talk)}</span></>,
      big: (
        <>
          <svg width="54" height="54" viewBox="0 0 54 54" style={{ flex: "none", borderRadius: "50%" }} aria-hidden="true"><path fill="#8fd0c4" d="M0 0h54v54H0z" /><path d="M8 54c0-14 8-19 19-19s19 5 19 19z" fill="#e2503a" /><circle cx="27" cy="24" r="12" fill="#c98a5e" /><path d="M14 25c-2-14 6-18 13-18s16 4 13 18c-3-7-7-9-13-9s-10 2-13 9z" fill="#2a1620" /></svg>
          <span className="uv-pill-text"><small className="uv-pill-num">{talk === null ? "Calling you" : clock(talk)}</small><b>Yara</b></span>
          <PillButton label={talk === null ? "Decline" : "Hang up"} color="#d93a29" onClick={() => setKind("none")}><Icon d={NO} /></PillButton>
          {talk === null ? <PillButton label="Answer" color="#2b8a4b" onClick={() => { setTalk(0); setOpen(false); }}><Icon d={YES} /></PillButton> : null}
        </>
      ),
    },
    music: {
      id: "music", label: "Slow Orange by The Evening Buses",
      small: <><span style={{ width: 20, height: 20, borderRadius: 5, background: "#ff8a5c" }} /><PillWave playing={playing} /></>,
      big: (
        <>
          <div className="uv-pill-row">
            <svg width="54" height="54" viewBox="0 0 54 54" style={{ flex: "none", borderRadius: 12 }} aria-hidden="true"><path fill="#ff8a5c" d="M0 0h54v54H0z" /><circle cx="27" cy="27" r="17" fill="#ffe2b0" /><path d="M10 27a17 17 0 0 1 34 0z" fill="#5c2548" /></svg>
            <span className="uv-pill-text"><b>Slow Orange</b><small>The Evening Buses</small></span>
            <PillWave playing={playing} />
          </div>
          <div className="uv-pill-row">
            <span className="uv-pill-num">{clock(at)}</span>
            <input type="range" min={0} max={184} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-label="Position in song" aria-valuetext={clock(at)} />
            <PillButton label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)}><Icon d={playing ? PAUSE : PLAY} /></PillButton>
          </div>
        </>
      ),
    },
    taxi: {
      id: "taxi", label: "Taxi on its way",
      small: <><span>Taxi</span><span style={{ color: "#ffd257" }}>{eta}</span></>,
      big: (
        <>
          <span className="uv-pill-text"><small>White car, plate 4182</small><b>{eta}</b></span>
          <PillRoad progress={1 - away / 12} label="Taxi’s way to you"><svg viewBox="0 0 50 24"><path d="M3 18v-6l8-2 6-7h16l7 8 7 2v5z" fill="#ffd257" /><path d="M19 5h6v5H15zM27 5h5l5 5H27z" fill="#0d0a0f" /><path d="M8 18a5 5 0 1 0 10 0 5 5 0 0 0-10 0ZM32 18a5 5 0 1 0 10 0 5 5 0 0 0-10 0Z" fill="#fff" /><path d="M11 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM35 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z" fill="#0d0a0f" /></svg></PillRoad>
        </>
      ),
    },
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 340, padding: "22px 12px", borderRadius: 20, background: "#f0a36b", color: "#2a1620", font: '600 15px/1.25 "Avenir Next", "Segoe UI", system-ui, sans-serif' }}>
      <StatusPill activity={activities[kind] ?? null} open={open} onOpenChange={setOpen} />
      <div role="group" aria-label="Show" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
        {["timer", "call", "music", "taxi", "none"].map((k) => (
          <button key={k} type="button" aria-pressed={k === kind} onClick={() => show(k)} style={{ minHeight: 44, padding: "0 18px", border: 0, borderRadius: 99, background: k === kind ? "#2a1620" : "#fff6ea", color: k === kind ? "#fff6ea" : "#2a1620", font: "inherit", textTransform: "capitalize", cursor: "pointer" }}>{k === "none" ? "Nothing" : k}</button>
        ))}
      </div>
    </div>
  );
}
