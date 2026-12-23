"use client";

/**
 * Parcel tracking. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <ParcelTracking carrier="Northpost" number="NP 4821 7730 52 GB" status="Out for delivery" stages={stages} stage={3}
 *     scans={scans} to={address} map={<RouteMap path="M0 250 L412 40" progress={0.6} label="Route to Grove Lane" />} />
 *
 * Give it new props when a scan arrives: the stages fill, the van drives on and the scan drops into
 * the history. `path` is any SVG path in a 520 by 340 box, and the children of RouteMap are drawn under it.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";

const css = `
.uv-trk, .uv-trk *, .uv-trk *::before, .uv-trk *::after { box-sizing: border-box; }
.uv-trk { --_a: var(--uv-accent, #08694a); --_on: var(--uv-on, #fff); --_bg: var(--uv-surface, #fff); --_ink: var(--uv-ink, #14201a); --_onsoft: color-mix(in srgb, var(--_on) 80%, var(--_a)); --_soft: color-mix(in srgb, var(--_ink) 72%, var(--_bg)); --_line: color-mix(in srgb, var(--_ink) 14%, var(--_bg)); --_tint: color-mix(in srgb, var(--_a) 13%, var(--_bg)); --_ease: cubic-bezier(.2, .8, .2, 1); container-type: inline-size; overflow: hidden; border: 1px solid var(--_line); border-radius: var(--uv-radius, 18px); background: var(--_bg); color: var(--_ink); font: 14px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-variant-numeric: tabular-nums; }
.uv-trk :where(p, h2, h3, ol) { margin: 0; padding: 0; list-style: none; }
.uv-trk button { margin: 0; border: 0; color: inherit; font: inherit; cursor: pointer; }
.uv-trk :focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-trk svg.uv-trk-i { flex: none; width: 1.3em; height: 1.3em; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }

.uv-trk-top { padding: 16px 16px 20px; background: var(--_a); color: var(--_on); }
.uv-trk-top :focus-visible { outline-color: var(--_on); }
.uv-trk-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; }
.uv-trk-brand { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 700; }
.uv-trk-num { display: flex; align-items: center; gap: 8px; order: 1; width: 100%; }
.uv-trk-num b { font: 600 13.5px/1.2 ui-monospace, "SF Mono", Menlo, Consolas, monospace; }
.uv-trk-num button { display: inline-flex; align-items: center; gap: 6px; min-height: 30px; padding: 0 10px; border-radius: 8px; background: color-mix(in srgb, var(--_on) 13%, transparent); font-size: 12.5px; font-weight: 600; }
.uv-trk-num button:hover { background: color-mix(in srgb, var(--_on) 21%, transparent); }
.uv-trk-switch { display: flex; align-items: center; gap: 10px; min-height: 30px; color: var(--_onsoft); font-size: 13px; cursor: pointer; }
.uv-trk-switch input { appearance: none; position: relative; flex: none; width: 38px; height: 22px; margin: 0; border-radius: 11px; background: color-mix(in srgb, var(--_on) 32%, transparent); cursor: pointer; transition: background .2s; }
.uv-trk-switch input::after { content: ""; position: absolute; top: 3px; inset-inline-start: 3px; width: 16px; height: 16px; border-radius: 50%; background: var(--_on); transition: inset-inline-start .2s var(--_ease); }
.uv-trk-switch input:checked { background: var(--_on); }
.uv-trk-switch input:checked::after { inset-inline-start: 19px; background: var(--_a); }
.uv-trk-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 14px 24px; margin-top: 18px; color: var(--_onsoft); }
.uv-trk-head h2 { margin: 3px 0 5px; color: var(--_on); font-size: 25px; font-weight: 700; line-height: 1.14; letter-spacing: -.02em; }
.uv-trk-eta b { display: block; margin-top: 1px; color: var(--_on); font-size: 22px; font-weight: 650; letter-spacing: -.015em; }
.uv-trk-chip { display: inline-flex; align-items: center; gap: 6px; margin-top: 7px; padding: 4px 10px; border-radius: 13px; background: color-mix(in srgb, #000 20%, var(--_a)); color: var(--_on); font-size: 12.5px; font-weight: 600; }
.uv-trk ol.uv-trk-steps { margin-top: 22px; }
.uv-trk-steps { position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); }
.uv-trk-steps::before, .uv-trk-steps::after { content: ""; position: absolute; top: 9px; inset-inline-start: calc(50% / var(--_n)); width: calc(100% - 100% / var(--_n)); height: 2px; background: color-mix(in srgb, var(--_on) 26%, transparent); }
.uv-trk-steps::after { width: calc((100% - 100% / var(--_n)) * var(--_done)); background: var(--_on); transition: width .7s var(--_ease); }
.uv-trk-steps li { display: grid; justify-items: center; align-content: start; gap: 6px; margin: 0 -4px; color: var(--_onsoft); font-size: 11px; line-height: 1.3; text-align: center; overflow-wrap: anywhere; }
.uv-trk-steps li > i { position: relative; z-index: 1; display: grid; place-items: center; width: 20px; height: 20px; border: 2px solid color-mix(in srgb, var(--_on) 45%, var(--_a)); border-radius: 50%; background: var(--_a); color: var(--_a); transition: background .25s, transform .25s var(--_ease); }
.uv-trk-steps li > i svg.uv-trk-i { width: 12px; height: 12px; stroke-width: 3.2; }
.uv-trk-steps li[data-done] > i { border-color: var(--_on); background: var(--_on); }
.uv-trk-steps li[aria-current]:not([data-done]) > i { border-color: var(--_on); transform: scale(1.15); box-shadow: inset 0 0 0 4px var(--_a), inset 0 0 0 9px var(--_on); }
.uv-trk-steps li[data-done], .uv-trk-steps li[aria-current] { color: var(--_on); }
.uv-trk-steps li[aria-current] span { font-weight: 650; }
.uv-trk-steps small { display: none; color: var(--_onsoft); font-size: 12px; }

.uv-trk-body { display: grid; gap: 18px; padding: 16px; }
.uv-trk-map { position: relative; aspect-ratio: 520 / 340; overflow: hidden; border: 1px solid var(--_line); border-radius: 12px; background: #edf1ea; color: #14201a; }
.uv-trk-map > svg { position: absolute; inset: 0; display: block; width: 100%; height: 100%; direction: ltr; }
.uv-trk-map text { font: 600 11px system-ui, -apple-system, "Segoe UI", sans-serif; fill: #3f4b44; paint-order: stroke; stroke: #edf1ea; stroke-width: 3px; stroke-linejoin: round; }
.uv-trk-route { fill: none; stroke: var(--_a); stroke-linecap: round; stroke-linejoin: round; }
.uv-trk-gone { stroke-width: 4.5; stroke-dasharray: 1 2; transition: stroke-dashoffset 1.3s var(--_ease); }
.uv-trk-van { offset-rotate: 0deg; transition: offset-distance 1.3s var(--_ease); }
.uv-trk-van[data-flip] > g { transform: scaleX(-1); }
@starting-style { .uv-trk-gone { stroke-dashoffset: 1; } .uv-trk-van { offset-distance: 0%; } }
.uv-trk-driver { position: absolute; inset: auto 10px 10px; display: flex; align-items: center; gap: 10px; padding: 8px 10px; border: 1px solid #dfe4dc; border-radius: 10px; background: #fffffff5; font-size: 13px; animation: uv-trk-in .3s var(--_ease); }
.uv-trk-driver > i { flex: none; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: #e7d6c3; color: #5b3a1d; font-size: 12px; font-style: normal; font-weight: 700; }
.uv-trk-driver small { display: block; color: #5a665f; font-size: 12px; }
.uv-trk-driver strong { margin-inline-start: auto; font-weight: 650; text-align: end; }
.uv-trk-proof { position: absolute; top: 12px; right: 12px; width: 46%; max-width: 220px; margin: 0; padding: 6px 6px 8px; border-radius: 10px; background: #fff; box-shadow: 0 10px 24px -14px #0a1e1473, 0 0 0 1px #dfe4dc; transform: rotate(1.5deg); animation: uv-trk-in .35s var(--_ease); }
.uv-trk-proof svg, .uv-trk-proof img { display: block; width: 100%; height: auto; border-radius: 6px; }
.uv-trk-proof figcaption { padding: 6px 2px 0; font-size: 12px; line-height: 1.35; }

.uv-trk-to { display: grid; grid-template-columns: 36px minmax(0, 1fr) auto; gap: 12px; align-items: start; padding-bottom: 14px; border-bottom: 1px solid var(--_line); }
.uv-trk-to > i { display: grid; place-items: center; height: 36px; border-radius: 10px; background: var(--_tint); color: var(--_a); }
.uv-trk small { font-size: 12.5px; }
.uv-trk-to small, .uv-trk-list small, .uv-trk-opt small, .uv-trk-hist span, .uv-trk-dlg p { color: var(--_soft); }
.uv-trk b { font-weight: 650; }
.uv-trk-to b, .uv-trk-to small, .uv-trk-list b, .uv-trk-list small, .uv-trk-opt b, .uv-trk-opt small { display: block; }
.uv-trk-to span { font-size: 13px; }
.uv-trk .uv-trk-ghost { min-height: 36px; padding: 0 13px; border: 1px solid var(--_line); border-radius: 9px; background: var(--_bg); font-size: 13px; font-weight: 600; }
.uv-trk-ghost:hover:not(:disabled) { background: var(--_tint); }
.uv-trk-ghost:disabled { opacity: .5; cursor: default; }
.uv-trk-hist { display: flex; justify-content: space-between; align-items: baseline; margin: 14px 0 8px; font-size: 12.5px; }
.uv-trk-hist h3 { font-size: 14px; font-weight: 650; }
.uv-trk-list li { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; padding: 0 0 12px; padding-inline-start: 28px; font-size: 13.5px; line-height: 1.4; }
.uv-trk-list li::before { content: ""; position: absolute; z-index: 1; top: 5px; inset-inline-start: 4px; width: 9px; height: 9px; border: 2px solid color-mix(in srgb, var(--_ink) 35%, var(--_bg)); border-radius: 50%; background: var(--_bg); }
.uv-trk-list li:first-child::before { border-color: var(--_a); background: var(--_a); box-shadow: 0 0 0 3px var(--_tint); }
.uv-trk-list li:not(:last-child)::after { content: ""; position: absolute; top: 14px; bottom: -5px; inset-inline-start: 8px; width: 1px; background: var(--_line); }
.uv-trk-list li > div:last-child { text-align: end; }
.uv-trk-list li[data-new] { animation: uv-trk-in .32s var(--_ease); }
.uv-trk .uv-trk-more { display: inline-flex; align-items: center; gap: 4px; min-height: 28px; padding: 0; border-radius: 4px; background: none; color: var(--_a); font-size: 13px; font-weight: 600; }
.uv-trk-more svg { transition: transform .2s; }
.uv-trk-more[aria-expanded="true"] svg { transform: rotate(180deg); }
@keyframes uv-trk-in { from { opacity: 0; translate: 0 -7px; } }

.uv-trk-dlg { width: min(460px, calc(100vw - 32px)); max-width: none; max-height: calc(100dvh - 32px); margin: auto; padding: 20px; overflow-y: auto; border: 0; border-radius: 16px; background: var(--_bg); color: inherit; box-shadow: 0 24px 60px -24px #0a1e148c; }
.uv-trk-dlg[open] { animation: uv-trk-in .22s var(--_ease); }
.uv-trk-dlg::backdrop { background: #0e1a1461; }
.uv-trk-dlg h3 { font-size: 18px; font-weight: 700; }
.uv-trk-dlg fieldset { display: grid; gap: 8px; min-width: 0; margin: 14px 0 0; padding: 0; border: 0; }
.uv-trk-opt { border: 1px solid var(--_line); border-radius: 12px; }
.uv-trk-opt:has(> label > input:checked) { border-color: var(--_a); background: color-mix(in srgb, var(--_a) 4%, var(--_bg)); }
.uv-trk-opt:has(> label > input:disabled) { opacity: .6; }
.uv-trk-opt > label { display: grid; grid-template-columns: 18px 1fr; gap: 12px; padding: 12px 14px; cursor: pointer; }
.uv-trk-opt > label > input { width: 18px; height: 18px; margin: 1px 0 0; accent-color: var(--_a); }
.uv-trk-opt > div { display: none; gap: 6px; flex-wrap: wrap; padding: 0 14px 14px; }
.uv-trk-opt:has(> label > input:checked) > div { display: flex; }
.uv-trk-pick { position: relative; display: grid; place-items: center; min-height: 34px; padding: 4px 12px; border: 1px solid var(--_line); border-radius: 8px; background: var(--_bg); font-size: 13px; font-weight: 550; }
.uv-trk-pick input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.uv-trk-pick:has(:checked) { border-color: var(--_a); background: var(--_a); color: var(--_on); }
.uv-trk-pick:has(:focus-visible) { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-trk-note { width: 100%; margin-top: 4px; color: var(--_soft); font-size: 12.5px; }
.uv-trk-note textarea { display: block; width: 100%; height: 58px; margin-top: 4px; padding: 8px 10px; border: 1px solid color-mix(in srgb, var(--_ink) 45%, var(--_bg)); border-radius: 8px; background: var(--_bg); color: var(--_ink); font: inherit; font-size: 14px; resize: none; }
.uv-trk-foot { display: flex; align-items: center; justify-content: flex-end; gap: 10px; margin-top: 16px; }
.uv-trk .uv-trk-foot p { flex: 1; color: #a3361f; font-size: 13px; }
.uv-trk .uv-trk-foot button { min-height: 44px; }
.uv-trk .uv-trk-save { padding: 0 18px; border-radius: 10px; background: var(--_a); color: var(--_on); font-weight: 650; }
@container (min-width: 400px) { .uv-trk-steps li { font-size: 12.5px; } }
@container (min-width: 560px) { .uv-trk-steps li { font-size: 13px; } .uv-trk-steps small { display: block; } .uv-trk-head h2 { font-size: 30px; } .uv-trk-eta { text-align: end; } }
@container (min-width: 760px) {
  .uv-trk-top { padding: 16px 24px 20px; }
  .uv-trk-num { order: 0; width: auto; margin-inline-end: auto; padding-inline-start: 16px; border-inline-start: 1px solid color-mix(in srgb, var(--_on) 24%, transparent); }
  .uv-trk-body { grid-template-columns: minmax(0, 1.22fr) minmax(0, 1fr); gap: 20px; padding: 18px 24px 20px; }
  .uv-trk-map { aspect-ratio: auto; min-height: 330px; }
}
@media (prefers-reduced-motion: reduce) { .uv-trk *, .uv-trk *::before, .uv-trk *::after { transition: none !important; animation: none !important; } }
`;

export type Stage = { label: string; /** when it was reached */ time?: string };
export type Scan = { title: string; place?: string; time: string; day: string };
export type DeliveryOption = {
  value: string;
  label: string;
  hint?: string;
  disabled?: boolean;
  /** a second question, shown when this option is picked and needed before saving */
  choices?: { value: string; label: string }[];
  /** offers a note for the driver, under this label */
  note?: string;
};
export type Delivery = { option: string; choice?: string; note?: string };

const TEXT = {
  copy: "Copy", copied: "Copied", selected: "Selected", texts: "Text me at each scan", progress: "Delivery progress", done: "Done",
  change: "Change", changeTitle: "Change delivery", changeHint: "The driver sees your choice straight away.", cancel: "Cancel", save: "Save", saving: "Saving…",
  pick: "Pick one of the choices.", history: "Tracking history", scans: "{n} scans", all: "Show all {n} scans", fewer: "Show fewer",
};
type Text = typeof TEXT;

const Icon = ({ d }: { d: string }) => <svg className="uv-trk-i" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const TICK = "m5 12.5 4.5 4.5L19 7.5";

/** 11999 is "in 3h 19m 59s". */
export function timeLeft(s: number) {
  const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
  if (s < 1) return "any moment now";
  return `in ${d ? `${d}d ${h}h ${m}m` : `${h ? `${h}h ` : ""}${m}m ${s % 60}s`}`;
}

export function ParcelTracking({
  carrier, logo, number, summary, status, detail, eta, stages, stage, scans, to, map, texts, onTextsChange, options, delivery, onDeliveryChange, formatLeft = timeLeft, text,
}: {
  carrier: string;
  logo?: ReactNode;
  number: string;
  /** who sent it, and what is inside */
  summary?: ReactNode;
  status: string;
  detail?: ReactNode;
  /** `startsIn` counts down from that many seconds; `note` is shown when there is nothing to count */
  eta?: { label: string; value: string; startsIn?: number; note?: string };
  stages: Stage[];
  /** which stage it is in, from 0; the last one means delivered */
  stage: number;
  /** newest first */
  scans: Scan[];
  to: { label: string; address: string; /** how it will be handed over */ how?: ReactNode };
  map?: ReactNode;
  /** the switch for text messages, shown when there is an onTextsChange */
  texts?: boolean;
  onTextsChange?: (on: boolean) => void;
  options?: DeliveryOption[];
  delivery?: Delivery;
  /** adds the Change button; reject with an Error to show its message */
  onDeliveryChange?: (delivery: Delivery) => Promise<unknown> | void;
  formatLeft?: (seconds: number) => string;
  /** any of the words, to translate or reword */
  text?: Partial<Text>;
}) {
  const t = { ...TEXT, ...text }, last = stages.length - 1;
  const id = useId();
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const [first] = useState(scans.length); /* scans after these are news, and drop in */
  return (
    <article className="uv-trk" aria-labelledby={`${id}-status`}>
      <style href="uv-order-tracking" precedence="medium">{css}</style>
      <section className="uv-trk-top">
        <div className="uv-trk-bar">
          <span className="uv-trk-brand">{logo}{carrier}</span>
          <CopyNumber number={number} text={t} />
          {onTextsChange ? <label className="uv-trk-switch">{t.texts}<input type="checkbox" role="switch" checked={!!texts} onChange={(e) => onTextsChange(e.target.checked)} /></label> : null}
        </div>
        <div className="uv-trk-head">
          <div>
            {summary ? <p>{summary}</p> : null}
            <div aria-live="polite"><h2 id={`${id}-status`}>{status}</h2>{detail ? <p>{detail}</p> : null}</div>
          </div>
          {eta ? (
            <div className="uv-trk-eta">
              {eta.label}<b><bdi>{eta.value}</bdi></b>
              {eta.startsIn !== undefined ? <span className="uv-trk-chip"><Icon d="M20 13a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM12 9v4l2.5 2M9.5 2.5h5" /><Countdown key={eta.startsIn} from={eta.startsIn} format={formatLeft} /></span>
                : eta.note ? <span className="uv-trk-chip"><Icon d={TICK} />{eta.note}</span> : null}
            </div>
          ) : null}
        </div>
        <ol className="uv-trk-steps" aria-label={t.progress} style={{ "--_n": stages.length, "--_done": last ? stage / last : 0 } as CSSProperties}>
          {stages.map((s, i) => {
            const done = i < stage || (i === stage && i === last);
            return (
              <li key={s.label} data-done={done || undefined} aria-current={i === stage ? "step" : undefined}>
                {done ? <i role="img" aria-label={t.done}><Icon d={TICK} /></i> : <i aria-hidden="true" />}
                <span>{s.label}</span><small>{s.time}</small>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="uv-trk-body" style={map ? undefined : { gridTemplateColumns: "minmax(0, 1fr)" }}>
        {map}
        <div>
          <div className="uv-trk-to">
            <i aria-hidden="true"><Icon d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" /></i>
            <div><small>{to.label}</small><b>{to.address}</b>{to.how ? <span>{to.how}</span> : null}</div>
            {onDeliveryChange && options ? <button type="button" className="uv-trk-ghost" aria-haspopup="dialog" disabled={stage === last} onClick={() => setOpen(true)}>{t.change}</button> : null}
          </div>
          <div className="uv-trk-hist"><h3 id={`${id}-hist`}>{t.history}</h3><span>{t.scans.replace("{n}", String(scans.length))}</span></div>
          <ol className="uv-trk-list" id={`${id}-list`} aria-labelledby={`${id}-hist`}>
            {scans.slice(0, all ? undefined : 3).map((s, i) => (
              <li key={scans.length - i} data-new={(i === 0 && scans.length > first) || undefined}>
                <div><b>{s.title}</b>{s.place ? <small>{s.place}</small> : null}</div>
                <div><b>{s.time}</b><small>{s.day}</small></div>
              </li>
            ))}
          </ol>
          {scans.length > 3 ? <button type="button" className="uv-trk-more" aria-expanded={all} aria-controls={`${id}-list`} onClick={() => setAll(!all)}>{all ? t.fewer : t.all.replace("{n}", String(scans.length))}<Icon d="m6 9 6 6 6-6" /></button> : null}
        </div>
      </section>
      {open ? <ChangeDelivery options={options!} delivery={delivery} text={t} onSave={onDeliveryChange!} onClose={() => setOpen(false)} /> : null}
    </article>
  );
}

function Countdown({ from, format }: { from: number; format: (seconds: number) => string }) {
  const [left, setLeft] = useState(from);
  useEffect(() => {
    const start = performance.now();
    const timer = setInterval(() => setLeft(Math.max(0, from - Math.floor((performance.now() - start) / 1000))), 1000);
    return () => clearInterval(timer);
  }, [from]);
  return <span>{format(left)}</span>;
}

function CopyNumber({ number, text }: { number: string; text: Text }) {
  const [said, setSaid] = useState("");
  const code = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!said) return;
    const timer = setTimeout(() => setSaid(""), 1800);
    return () => clearTimeout(timer);
  }, [said]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(number.replace(/\s/g, ""));
      setSaid(text.copied);
    } catch {
      /* no permission, or a page without https: select it, so it can be copied by hand */
      getSelection()?.selectAllChildren(code.current!);
      setSaid(text.selected);
    }
  }
  return (
    <div className="uv-trk-num">
      <b ref={code} dir="ltr">{number}</b>
      <button type="button" onClick={copy}>
        <Icon d={said ? TICK : "M10 8h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"} />
        <span aria-live="polite">{said || text.copy}</span>
      </button>
    </div>
  );
}

function ChangeDelivery({ options, delivery, text, onSave, onClose }: { options: DeliveryOption[]; delivery?: Delivery; text: Text; onSave: (d: Delivery) => Promise<unknown> | void; onClose: () => void }) {
  const id = useId(), dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const el = dialog.current!;
    if (!el.open) el.showModal();
    (el.querySelector<HTMLElement>("input:checked") ?? el.querySelector<HTMLElement>("input"))?.focus();
  }, []);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget), option = options.find((o) => o.value === data.get("option"));
    const choice = data.get(`choice-${option?.value}`)?.toString(), note = data.get(`note-${option?.value}`)?.toString().trim();
    if (!option || (option.choices && !choice)) return setError(text.pick);
    setBusy(true);
    try {
      await onSave({ option: option.value, choice, note: note || undefined });
      dialog.current?.close();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  }
  return (
    <dialog ref={dialog} className="uv-trk-dlg" aria-labelledby={`${id}-title`} onClose={onClose} onMouseDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); e.currentTarget.close(); } }}>
      <form onSubmit={save} onChange={() => setError("")}>
        <h3 id={`${id}-title`}>{text.changeTitle}</h3>
        <p>{text.changeHint}</p>
        <fieldset aria-labelledby={`${id}-title`}>
          {options.map((o) => (
            <div className="uv-trk-opt" key={o.value}>
              <label><input type="radio" name="option" value={o.value} disabled={o.disabled} defaultChecked={o.value === delivery?.option} /><span><b>{o.label}</b>{o.hint ? <small>{o.hint}</small> : null}</span></label>
              {o.choices || o.note ? (
                <div role="group" aria-label={o.label}>
                  {o.choices?.map((c) => <label key={c.value} className="uv-trk-pick"><input type="radio" name={`choice-${o.value}`} value={c.value} defaultChecked={o.value === delivery?.option && c.value === delivery.choice} />{c.label}</label>)}
                  {o.note ? <label className="uv-trk-note">{o.note}<textarea name={`note-${o.value}`} maxLength={80} defaultValue={o.value === delivery?.option ? delivery.note : ""} /></label> : null}
                </div>
              ) : null}
            </div>
          ))}
        </fieldset>
        <div className="uv-trk-foot">
          <p role="alert">{error}</p>
          <button type="button" className="uv-trk-ghost" onClick={() => dialog.current!.close()}>{text.cancel}</button>
          <button type="submit" className="uv-trk-save" aria-disabled={busy}>{busy ? text.saving : text.save}</button>
        </div>
      </form>
    </dialog>
  );
}

export function RouteMap({ path, progress, label, driver, proof, children }: {
  /** the whole route, as an SVG path in a 520 by 340 box */
  path: string;
  /** how far along it the van is, 0 to 1 */
  progress: number;
  /** what the map shows, for people who can't see it */
  label: string;
  driver?: { name: string; note?: string; /** such as "3 stops away" */ away?: string };
  /** a photo of the parcel at the door */
  proof?: { picture: ReactNode; caption: ReactNode };
  /** streets, places and labels, drawn under the route */
  children?: ReactNode;
}) {
  const route = useRef<SVGPathElement>(null), van = useRef<SVGGElement>(null);
  /* the van faces the way the road goes from here */
  useLayoutEffect(() => {
    const el = route.current!, all = el.getTotalLength(), at = Math.min(progress, 0.99) * all;
    van.current!.toggleAttribute("data-flip", el.getPointAtLength(at + all * 0.01).x < el.getPointAtLength(at).x - 0.3);
  }, [path, progress]);
  return (
    <div className="uv-trk-map">
      <svg viewBox="0 0 520 340" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
        {children}
        <path ref={route} className="uv-trk-route" d={path} strokeWidth="4" strokeDasharray="1 7" opacity=".45" />
        <path className="uv-trk-route uv-trk-gone" d={path} pathLength={1} style={{ strokeDashoffset: 1 - progress }} />
        <g ref={van} className="uv-trk-van" style={{ offsetPath: `path("${path}")`, offsetDistance: `${progress * 100}%` }}>
          <circle r="15" fill="#fff" stroke="var(--_a)" strokeWidth="2" />
          <g>
            <path d="M-8-5h9.6v8.8H-8zM1.6-1.8H5l2.6 2.9v2.7h-6z" fill="var(--_a)" stroke="var(--_a)" strokeLinejoin="round" />
            <g fill="#fff" stroke="var(--_a)" strokeWidth="1.4"><circle cx="-4.3" cy="4.6" r="2" /><circle cx="4.5" cy="4.6" r="2" /></g>
          </g>
        </g>
      </svg>
      {proof ? <figure className="uv-trk-proof">{proof.picture}<figcaption>{proof.caption}</figcaption></figure> : null}
      {driver ? (
        <div className="uv-trk-driver">
          <i aria-hidden="true">{driver.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</i>
          <div><b>{driver.name}</b>{driver.note ? <small>{driver.note}</small> : null}</div>
          {driver.away ? <strong>{driver.away}</strong> : null}
        </div>
      ) : null}
    </div>
  );
}

/* From here on it is a sample: the carrier, the people, the address and the scans are all invented. */
const ROUTE = "M-12 252C70 248 150 206 214 170L214 112L318 112L318 70L412 70L412 40";
const Streets = () => (
  <>
    <g fill="#e1e6dc">{[[-10, 118], [128, 76], [224, 84], [328, 74], [424, 106]].flatMap(([x, w]) => [[-10, 68], [80, 21], [123, 36], [181, 36], [310, 40]].map(([y, h]) => <rect key={`${x} ${y}`} x={x} y={y} width={w} height={h} rx="3" />))}</g>
    <g fill="#dbe9d5"><rect x="332" y="124" width="68" height="36" rx="8" /><rect x="-10" y="16" width="112" height="42" rx="8" /></g>
    <path d="M-10 286c90-26 160 14 250-8s170-36 290-8" fill="none" stroke="#cfe0ea" strokeWidth="22" />
    <path d="M118 0v340M214 0v340M318 0v262M412 0v340M0 70h520M0 112h520M0 170h520M0 228h520M0 300c120-8 300 6 520-14" fill="none" stroke="#fff" strokeWidth="9" />
    <path d="M-20 252C80 248 150 206 214 170C262 146 300 196 340 206S460 200 540 236" fill="none" stroke="#f3e6c4" strokeWidth="12" />
    <text x="58" y="273">Daventry hub · 98 mi</text>
    <g transform="translate(214 170)"><rect x="-10" y="-10" width="20" height="20" rx="5" fill="#fff" stroke="var(--_a)" strokeWidth="2" /><path d="M-4.5-2.5h9v6h-9zM-4.5-2.5l4.5-3 4.5 3" fill="none" stroke="var(--_a)" strokeWidth="1.6" /><text x="16" y="-10">Leeds delivery office</text></g>
    <g transform="translate(412 40)"><circle r="15" fill="var(--_a)" /><path d="M-6 1 0-5l6 6v6h-4V3h-4v4h-4z" fill="#fff" /><text x="-22" y="4" textAnchor="end">27 Grove Lane</text></g>
  </>
);
const DoorPhoto = () => (
  <svg viewBox="0 0 200 140" role="img" aria-label="Photo of the parcel at a green front door">
    <path d="M0 0h200v140H0z" fill="#b9a993" /><path d="M70 16h62v92H70z" fill="#ece6da" /><path d="M76 22h50v86H76z" fill="#2f5a4c" />
    <path d="M83 30h36v28H83zM83 64h36v34H83z" fill="none" stroke="#24493d" strokeWidth="2" /><circle cx="116" cy="66" r="2.6" fill="#d6b56a" />
    <path d="M0 104h200v36H0z" fill="#8d8a84" /><path d="M80 96h40l6 6v22H86l-6-6z" fill="#c98c4f" /><path d="M80 96v22l6 6v-22z" fill="#a8703a" /><path d="M98 102h10v22H98z" fill="#d9b48a" />
  </svg>
);
const DAYS = [{ value: "fri", label: "Fri 6 Nov" }, { value: "sat", label: "Sat 7 Nov" }, { value: "mon", label: "Mon 9 Nov" }];
const OPTIONS: DeliveryOption[] = [
  { value: "me", label: "Hand it to me", hint: "We'll knock. If no one's in, we try a neighbour." },
  { value: "neighbour", label: "Leave with a neighbour", hint: "Pick the door you'd like us to try.", choices: ["No. 25", "No. 29"].map((v) => ({ value: v, label: v })) },
  { value: "safe", label: "Leave in a safe place", hint: "We'll take a photo where we leave it.", choices: ["Porch", "Garden shed", "Recycling bin"].map((v) => ({ value: v, label: v })), note: "Note for the driver (optional)" },
  { value: "later", label: "Deliver on another day", hint: "We'll keep it at the delivery office until then.", choices: DAYS },
];
const LABELS = ["Ordered", "Packed", "Shipped", "Out for delivery", "Delivered"];
const PAST: Scan[] = [
  { title: "Left the sorting centre", place: "Midlands hub, Daventry", time: "05:12", day: "Thu 5 Nov" },
  { title: "Arrived at the sorting centre", place: "Midlands hub, Daventry", time: "22:47", day: "Wed 4 Nov" },
  { title: "Collected from the sender", place: "Bristol", time: "18:05", day: "Wed 4 Nov" },
  { title: "Packed and labelled", place: "Kiln & Crate, Bristol", time: "16:30", day: "Wed 4 Nov" },
  { title: "Order placed", place: "Order 30418", time: "11:02", day: "Wed 4 Nov" },
];
/* each step is what your server would send with a new scan */
const STEPS = [
  { stage: 2, at: 0.18, status: "On its way to Leeds", detail: "Left the Midlands sorting centre at 05:12", time: "05:12", startsIn: 11999, away: "" },
  { stage: 2, at: 0.46, status: "At your local delivery office", detail: "Sorted onto Van 14 for its next round", time: "07:48", startsIn: 10320, away: "" },
  { stage: 3, at: 0.6, status: "Out for delivery", detail: "Van 14, with 14 stops before you", time: "08:55", startsIn: 6300, away: "14 stops away" },
  { stage: 3, at: 0.86, status: "3 stops away", detail: "On Grove Lane, about 15 minutes out", time: "10:31", startsIn: 540, away: "3 stops away" },
  { stage: 4, at: 1, status: "Delivered", detail: "Thu 5 Nov at 10:47", time: "10:47", startsIn: undefined, away: "" },
];

export default function OrderTrackingExample() {
  const [step, setStep] = useState(0);
  const [texts, setTexts] = useState(true);
  const [delivery, setDelivery] = useState<Delivery>({ option: "me" });
  const now = STEPS[step], times = ["Wed 11:02", "Wed 16:30", "Wed 18:05", "Thu 08:55", "Thu 10:47"];
  const option = OPTIONS.find((o) => o.value === delivery.option)!;
  const how = [option.label, option.choices?.find((c) => c.value === delivery.choice)?.label].filter(Boolean).join(": ");
  const save = async (d: Delivery) => {
    await new Promise((done) => setTimeout(done, 500));
    if (d.choice === "Recycling bin") throw new Error("Bins are emptied today. Pick another place.");
    setDelivery(d);
  };
  return (
    <div style={{ maxWidth: 952, margin: "0 auto" }}>
      <ParcelTracking
        carrier="Northpost" number="NP 4821 7730 52 GB" summary="From Kiln & Crate, Bristol · 2 items · 2.4 kg" status={now.status} detail={now.detail}
        logo={<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6" fill="#fff" /><path d="M7 17V7l10 10V7" fill="none" stroke="#08694a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>}
        eta={now.stage === 4 ? { label: "Delivered Thursday 5 Nov", value: "10:47", note: "Inside your window" } : { label: "Expected Thursday 5 Nov", value: "10:40 – 11:40", startsIn: now.startsIn }}
        stages={LABELS.map((label, i) => ({ label, time: i <= now.stage ? times[i] : undefined }))} stage={now.stage}
        scans={[...STEPS.slice(1, step + 1).reverse().map((s) => ({ title: s.status, place: "Leeds", time: s.time, day: "Thu 5 Nov" })), ...PAST]}
        to={{ label: "Delivering to Amara Okafor", address: "27 Grove Lane, Leeds LS6 3AZ", how }}
        texts={texts} onTextsChange={setTexts}
        options={OPTIONS.map((o) => (o.value === "later" && now.stage > 2 ? { ...o, disabled: true, hint: "Too late: the van has already left." } : o))} delivery={delivery} onDeliveryChange={save}
        map={
          <RouteMap
            path={ROUTE} progress={now.at} label={`Map of the route from Daventry to 27 Grove Lane. ${now.status}.`}
            driver={now.away ? { name: "Tomasz W", note: "Van 14 · Leeds North round", away: now.away } : undefined}
            proof={now.stage === 4 ? { picture: <DoorPhoto />, caption: <><b>Proof of delivery</b><br />{how}</> } : undefined}
          >
            <Streets />
          </RouteMap>
        }
      />
      <button type="button" onClick={() => setStep((step + 1) % STEPS.length)} style={{ marginTop: 12, padding: "10px 16px", border: "1px solid #b9c4bc", borderRadius: 10, background: "#fff", color: "#14201a", font: "600 14px system-ui, sans-serif", cursor: "pointer" }}>
        {step === STEPS.length - 1 ? "Start the sample again" : "Sample: next scan"}
      </button>
    </div>
  );
}
