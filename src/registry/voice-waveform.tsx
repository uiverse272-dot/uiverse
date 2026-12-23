"use client";

/**
 * Voice waveform. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <VoiceWaveform source={microphone((clip) => upload(clip))} />
 *
 * A recorder bar: press to record, bars scroll in as you speak and the timer runs. `microphone` asks for permission and
 * hands you the recording as a Blob when you stop. Any other sound works too: a source is a function that starts it and
 * returns its loudness, 0 to 1.
 */
import { useEffect, useRef, useState, type ComponentProps } from "react";

export type VoiceSource = () => Promise<{ level: () => number; stop: () => void }>;

/** The real microphone. Pass a function to get the recording. */
export const microphone = (onClip?: (clip: Blob) => void): VoiceSource => async () => {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const audio = new AudioContext(), ear = audio.createAnalyser(), wave = new Uint8Array(1024);
  ear.fftSize = 1024;
  audio.createMediaStreamSource(stream).connect(ear);
  const parts: Blob[] = [], tape = onClip && new MediaRecorder(stream);
  if (tape) {
    tape.ondataavailable = (e) => parts.push(e.data);
    tape.onstop = () => onClip?.(new Blob(parts, { type: tape.mimeType }));
    tape.start();
  }
  return {
    level() {
      ear.getByteTimeDomainData(wave);
      return Math.min(1, Math.sqrt(wave.reduce((sum, v) => sum + (v / 128 - 1) ** 2, 0) / wave.length) * 4);
    },
    stop() {
      if (tape?.state === "recording") tape.stop();
      stream.getTracks().forEach((t) => t.stop());
      void audio.close();
    },
  };
};

export type VoiceWaveformProps = Omit<ComponentProps<"div">, "children" | "onError"> & {
  source?: VoiceSource;
  onStart?: () => void;
  /** Called with the length in seconds. */
  onStop?: (seconds: number) => void;
  /** What to say when the source can't start, for example when permission is refused. */
  problem?: (error: unknown) => string;
};

const BAR = 3, GAP = 3, EVERY = 55;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const cantHear = (e: unknown) => (e instanceof DOMException && e.name === "NotAllowedError" ? "Allow the microphone to record" : "No microphone found");

export function VoiceWaveform({ source, onStart, onStop, problem = cantHear, className = "", ...rest }: VoiceWaveformProps) {
  const canvas = useRef<HTMLCanvasElement>(null), bars = useRef<number[]>([]), paint = useRef<() => void>(undefined);
  const [on, setOn] = useState(false), [starting, setStarting] = useState(false), [seconds, setSeconds] = useState(0), [error, setError] = useState("");
  const tape = useRef<{ level: () => number; stop: () => void } | null>(null), began = useRef(0), alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; tape.current?.stop(); tape.current = null; };
  }, []);

  useEffect(() => {
    const cv = canvas.current, ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const draw = () => {
      const w = cv.clientWidth, h = cv.clientHeight, ink = getComputedStyle(cv).color;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = ink;
      bars.current.forEach((v, i) => {
        const tall = Math.max(3, v * h * 0.95), fade = Math.min(1, i / 8);
        ctx.globalAlpha = on ? 0.25 + 0.75 * fade : 0.18 + 0.32 * fade;
        ctx.beginPath();
        ctx.roundRect(i * (BAR + GAP), (h - tall) / 2, BAR, tall, BAR / 2);
        ctx.fill();
      });
    };
    paint.current = draw;
    const box = new ResizeObserver(() => {
      const dpr = Math.min(devicePixelRatio || 1, 2), n = Math.max(1, Math.floor(cv.clientWidth / (BAR + GAP))), old = bars.current;
      cv.width = cv.clientWidth * dpr;
      cv.height = cv.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      /* before anything is recorded: a quiet line that already looks like speech */
      if (old.length !== n) bars.current = Array.from({ length: n }, (_, i) => old[old.length - n + i] ?? 0.12 + 0.5 * Math.abs(Math.sin(i * 0.37) * Math.sin(i * 0.11)));
      draw();
    });
    box.observe(cv);
    draw();
    return () => box.disconnect();
  }, [on]);

  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => {
      bars.current = [...bars.current.slice(1), Math.max(0, Math.min(1, tape.current?.level() ?? 0))];
      paint.current?.();
      setSeconds(Math.floor((performance.now() - began.current) / 1000));
    }, EVERY);
    return () => clearInterval(t);
  }, [on]);

  async function press() {
    if (starting) return;
    if (on) {
      tape.current?.stop();
      tape.current = null;
      setOn(false);
      onStop?.((performance.now() - began.current) / 1000);
      return;
    }
    setError("");
    setStarting(true);
    try {
      const heard = await (source ?? microphone())();
      /* gone while the permission question was open: don't leave the microphone on */
      if (!alive.current) return heard.stop();
      tape.current = heard;
      began.current = performance.now();
      setSeconds(0);
      setOn(true);
      onStart?.();
    } catch (e) {
      if (alive.current) setError(problem(e));
    } finally {
      if (alive.current) setStarting(false);
    }
  }

  return (
    <div className={`uv-vwav ${className}`} data-on={on || undefined} {...rest}>
      <style href="uv-voice-waveform" precedence="medium">{css}</style>
      <button type="button" aria-label={on ? "Stop recording" : "Record"} aria-busy={starting} onClick={press}><i /></button>
      {error ? <span className="uv-vwav-no" aria-hidden="true">{error}</span> : null}
      <canvas ref={canvas} aria-hidden="true" hidden={!!error} />
      <span className="uv-vwav-time" role="timer">{clock(seconds)}</span>
      <span className="uv-vwav-sr" aria-live="polite">{error}</span>
    </div>
  );
}

const css = `
.uv-vwav, .uv-vwav * { box-sizing: border-box; }
.uv-vwav { position: relative; display: flex; align-items: center; gap: 14px; inline-size: 100%; max-inline-size: 400px; block-size: 72px; padding-inline: 12px 22px; border-radius: var(--uv-radius, 99px);
  background: var(--uv-surface, #1a1814); color: var(--uv-ink, #f2efe9); font: 500 14px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; box-shadow: 0 24px 40px -22px #1a181499; --_hot: var(--uv-accent, #ff4d3d); }
.uv-vwav button { position: relative; flex: none; display: grid; place-items: center; inline-size: 48px; block-size: 48px; padding: 0; border: 0; border-radius: 50%; background: var(--_hot); cursor: pointer; transition: transform .15s, opacity .15s; }
.uv-vwav button:active { transform: scale(.94); }
.uv-vwav button[aria-busy="true"] { opacity: .6; }
.uv-vwav button:focus-visible { outline: 2px solid #ffb4ab; outline-offset: 3px; }
.uv-vwav button i { inline-size: 16px; block-size: 16px; border-radius: 50%; background: var(--uv-on, #fff); transition: border-radius .25s, inline-size .25s, block-size .25s; }
.uv-vwav[data-on] button i { inline-size: 15px; block-size: 15px; border-radius: 3px; }
.uv-vwav[data-on] button::before { content: ""; position: absolute; inset: -5px; border: 2px solid var(--_hot); border-radius: 50%; animation: uv-vwav-pulse 1.4s ease-out infinite; }
@keyframes uv-vwav-pulse { from { opacity: .8; transform: scale(.9); } to { opacity: 0; transform: scale(1.35); } }
.uv-vwav canvas { flex: 1; min-inline-size: 0; inline-size: 100%; block-size: 44px; }
.uv-vwav canvas[hidden] { display: none; }
.uv-vwav[data-on] canvas { color: #ff7864; }
.uv-vwav:dir(rtl) canvas { scale: -1 1; }
.uv-vwav-no { flex: 1; }
.uv-vwav-time { flex: none; min-inline-size: 42px; text-align: end; color: #a8a29a; font: 500 14px ui-monospace, "SF Mono", Menlo, monospace; font-variant-numeric: tabular-nums; }
.uv-vwav[data-on] .uv-vwav-time { color: inherit; }
.uv-vwav-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }
.uv-vwav-demo { display: grid; justify-items: center; gap: 28px; padding: 64px 16px 32px; background: #f2efe9; }
.uv-vwav-demo p { margin: 0; color: #6b655c; font: 13px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; text-align: center; }
@media (prefers-reduced-motion: reduce) { .uv-vwav button, .uv-vwav button i { transition: none; } .uv-vwav[data-on] button::before { animation: none; } }
`;

/** Made-up speech for the demo: bursts of energy with pauses between words. */
const pretend: VoiceSource = async () => {
  let n = 0;
  return {
    level() {
      const t = n++ * EVERY, word = Math.max(0, Math.sin(t / 380) + Math.sin(t / 170) * 0.5);
      return Math.min(1, 0.06 + word * (0.45 + 0.4 * Math.abs(Math.sin(n * 0.34))) * (0.7 + Math.random() * 0.5));
    },
    stop() {},
  };
};

export default function VoiceWaveformExample() {
  return <div className="uv-vwav-demo"><VoiceWaveform source={pretend} /><p>Press the red button to record. This demo makes up its sound.</p></div>;
}
