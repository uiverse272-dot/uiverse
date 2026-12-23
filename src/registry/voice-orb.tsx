"use client";

/**
 * Voice orb. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <VoiceOrb state="listen" level={volume} />
 *
 * A living orb for voice products that moves differently while it listens, thinks and speaks, so people know whose turn
 * it is. `level` is a ref holding the loudness, 0 to 1: set `volume.current` from your audio, no re-render needed. One
 * WebGL shader; where WebGL is off you get a plain sphere. Put it in a button if people talk to it by pressing it.
 */
import { useEffect, useRef, useState, type ComponentProps } from "react";

export type VoiceOrbState = "idle" | "listen" | "think" | "speak";

export type VoiceOrbProps = Omit<ComponentProps<"span">, "children"> & {
  state?: VoiceOrbState;
  level?: { readonly current: number };
  /** Largest width in pixels. It shrinks with its container. */
  size?: number;
  /** Dark, middle and light while idle or listening, then the same while speaking. Any CSS colour except a `var()`. */
  cool?: [string, string, string];
  warm?: [string, string, string];
};

const COOL: [string, string, string] = ["#17216b", "#1f78d1", "#b3e6fa"], WARM: [string, string, string] = ["#b82133", "#ff803d", "#ffe8bd"];

const ORB = `
uniform vec2 size; uniform float time, loud, think, warm, awake; uniform vec3 c0, c1, c2, h0, h1, h2;
float hash(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float cloud(vec3 p) { return noise(p) * .55 + noise(p * 2.1 + 3.) * .3 + noise(p * 4.3) * .15; }
void main() {
  vec2 p = (gl_FragCoord.xy * 2. - size) / size.y * 1.2; float r = length(p), a = atan(p.y, p.x), t = time;
  float edge = .76 + .035 * awake + loud * .1 + (noise(vec3(cos(a) * 1.4, sin(a) * 1.4, t * 1.3)) - .5) * (.05 + loud * .3);
  vec2 q = mat2(cos(think), -sin(think), sin(think), cos(think)) * p / edge;
  float z = sqrt(max(0., 1. - dot(q, q))); vec3 n = vec3(q, z);
  vec3 s = n * 1.5 + vec3(0., -t * .22, t * .16); float w = cloud(s + 1.2 * cloud(s * 1.2 + t * .1)), v = cloud(s * 1.7 - w * 1.3 + 5.);
  vec3 cool = mix(mix(c0, c1, smoothstep(.3, .55, w)), c2, smoothstep(.5, .74, v)), hot = mix(mix(h0, h1, smoothstep(.3, .55, w)), h2, smoothstep(.48, .72, v));
  vec3 c = mix(cool, hot, smoothstep(.0, 1., warm + (w - .5) * 3. * warm * (1. - warm) * 2.));
  c *= .72 + .42 * z; c += pow(max(0., dot(n, normalize(vec3(-.45, .65, .62)))), 22.) * .55; c += pow(1. - z, 3.) * .28 * mix(c2, h2, warm);
  float ball = smoothstep(edge + .008, edge - .008, r);
  float ring = 0.; for (int i = 0; i < 3; i++) { float k = fract(t * .45 + float(i) / 3.); ring += smoothstep(.014, 0., abs(r - edge - k * .28)) * (1. - k) * loud; }
  float glow = smoothstep(edge + .3, edge, r) * .16 * awake; vec3 halo = mix(c1, h1, warm); float al = max(ball, max(glow, ring * .6));
  gl_FragColor = vec4(mix(halo * al, c * ball, ball), al);
}`;

/** Sizes the canvas to its box and paints every frame, but only while it is on screen and motion is wanted.
    Otherwise it paints one still frame, and another each time `wake` is called. */
function stage(
  canvas: HTMLCanvasElement,
  clock: { current: number },
  speed: () => number,
  resize: (w: number, h: number, dpr: number) => void,
  paint: (time: number, dt: number, still: boolean) => void,
) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0, last = 0, seen = false, ready = false;
  const run = (now: number) => {
    const rate = speed(), still = calm.matches || !rate;
    const dt = last ? Math.min(0.05, Math.max(0, now - last) / 1000) : 0;
    if (!still) clock.current += dt * rate;
    if (ready) paint(clock.current, dt, still);
    last = still ? 0 : now;
    raf = !still && seen ? requestAnimationFrame(run) : 0;
  };
  const wake = () => {
    if (!raf && seen) { last = 0; raf = requestAnimationFrame(run); }
  };
  const box = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    ready = w > 0 && h > 0;
    if (!ready) return;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    resize(w, h, dpr);
    cancelAnimationFrame(raf);
    run(performance.now());
  });
  const view = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake(); });
  box.observe(canvas);
  view.observe(canvas);
  calm.addEventListener("change", wake);
  return {
    wake,
    stop() {
      cancelAnimationFrame(raf);
      box.disconnect();
      view.disconnect();
      calm.removeEventListener("change", wake);
    },
  };
}

type Uniform = number | number[] | HTMLCanvasElement;
/** Runs a fragment shader over a whole canvas. Values left out of a call keep their last one. Null where WebGL is off. */
function shader(canvas: HTMLCanvasElement, code: string): ((values: Record<string, Uniform>) => void) | null {
  const gl = canvas.getContext("webgl", { antialias: false });
  const prog = gl?.createProgram();
  if (!gl || !prog) return null;
  for (const [type, src] of [[gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }"], [gl.FRAGMENT_SHADER, "precision highp float;\n" + code]] as const) {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const places = new Map<string, WebGLUniformLocation | null>(), units = new Map<string, number>();
  return (values) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    for (const [name, v] of Object.entries<Uniform>({ size: [canvas.width, canvas.height], ...values })) {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(prog, name));
      const at = places.get(name) ?? null;
      if (typeof v === "number") gl.uniform1f(at, v);
      else if (Array.isArray(v)) { if (v.length === 2) gl.uniform2fv(at, v); else gl.uniform3fv(at, v); }
      else {
        const known = units.get(name), unit = known ?? units.size;
        gl.activeTexture(gl.TEXTURE0 + unit);
        if (known === undefined) {
          units.set(name, unit);
          gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
          for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        }
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v);
        gl.uniform1i(at, unit);
      }
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/** Puts a fresh canvas in `host`. Its GPU context is given back on `remove`, so many mounts never run out of them. */
function glCanvas(host: HTMLElement, restored: () => void) {
  const canvas = document.createElement("canvas");
  const lost = (e: Event) => e.preventDefault();
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);
  host.append(canvas);
  return {
    canvas,
    remove() {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      canvas.getContext("webgl")?.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    },
  };
}

/** Any CSS colour as three numbers from 0 to 1. */
function rgb(color: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = color;
  g.fillRect(0, 0, 1, 1);
  return [...g.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v / 255);
}

const HEAT: Record<VoiceOrbState, number> = { idle: 0, listen: 0, think: 0.5, speak: 0.95 };

export function VoiceOrb({ state = "idle", level, size = 420, cool = COOL, warm = WARM, className = "", style, ...rest }: VoiceOrbProps) {
  const host = useRef<HTMLSpanElement>(null), clock = useRef(4), nudge = useRef<() => void>(undefined);
  const live = useRef<{ state: VoiceOrbState; level?: { readonly current: number }; inks: Record<string, number[]> }>({ state, level, inks: {} });
  const [life, setLife] = useState(0);
  const palette = [...cool, ...warm].join("|");

  useEffect(() => { live.current.inks = Object.fromEntries(palette.split("|").map((c, i) => [["c0", "c1", "c2", "h0", "h1", "h2"][i], rgb(c)])); nudge.current?.(); }, [palette]);
  useEffect(() => { live.current.state = state; live.current.level = level; nudge.current?.(); }, [state, level]);

  useEffect(() => {
    if (!host.current) return;
    let halt = () => {};
    const { canvas, remove } = glCanvas(host.current, () => { halt(); setLife((n) => n + 1); });
    const paint = shader(canvas, ORB);
    if (!paint) return remove();
    const now = { loud: 0, think: 0, warm: 0, awake: 0 };
    let t = 4, turned = 0;
    const { wake, stop } = stage(canvas, clock, () => 1, () => {}, (_, dt, still) => {
      const { state: s, level: read, inks } = live.current;
      const heard = s === "listen" || s === "speak" ? Math.max(0, Math.min(1, read?.current ?? 0.3)) : 0;
      const near = (rate: number) => (still ? 1 : 1 - Math.pow(1 - rate, dt * 60));
      now.loud += ((still ? 0 : heard) - now.loud) * near(0.22);
      now.think += (+(s === "think") - now.think) * near(0.06);
      now.warm += (HEAT[s] - now.warm) * near(0.06);
      now.awake += (+(s !== "idle") - now.awake) * near(0.06);
      if (!still) { t += dt * (1 + now.loud * 1.3); turned += dt * now.think * 2.4; }
      paint({ time: t, loud: now.loud, think: turned, warm: now.warm, awake: now.awake, ...inks });
    });
    nudge.current = wake;
    halt = stop;
    return () => { nudge.current = undefined; stop(); remove(); };
  }, [life]);

  return (
    <span className={`uv-orb ${className}`} style={{ inlineSize: size, ...style }} {...rest}>
      <style href="uv-voice-orb" precedence="medium">{css}</style>
      <span ref={host} aria-hidden="true" />
    </span>
  );
}

const css = `
.uv-orb { position: relative; display: block; max-inline-size: 100%; aspect-ratio: 1; }
.uv-orb > span { position: absolute; inset: 0; }
.uv-orb > span:empty { inset: 18%; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff, #2f7de1 45%, #1b2036); }
.uv-orb canvas { display: block; inline-size: 100%; block-size: 100%; }
.uv-orb-demo { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; padding: 8px 20px 28px; background: #f3efe6; color: #1b2036; font: 18px/1.4 "Avenir Next", "Segoe UI", system-ui, sans-serif; }
.uv-orb-demo * { box-sizing: border-box; }
.uv-orb-demo button { border: 0; font: inherit; cursor: pointer; }
.uv-orb-demo button:focus-visible { outline: 2px solid #1b2036; outline-offset: 2px; }
.uv-orb-hit { inline-size: min(340px, 100%); padding: 0; border-radius: 50%; background: none; }
.uv-orb-demo > p { inline-size: min(520px, 100%); min-block-size: 88px; margin: 0; text-align: center; font-size: 22px; line-height: 1.3; letter-spacing: -.01em; text-wrap: balance; }
.uv-orb-demo > p[data-you] { color: #565c72; }
.uv-orb-demo > p i { font-style: normal; opacity: 0; transition: opacity .3s; }
.uv-orb-demo > p i[data-in] { opacity: 1; }
.uv-orb-demo > div { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px; padding-block-start: 10px; }
.uv-orb-demo > div > span { text-align: end; color: #565c72; }
.uv-orb-demo > div > button { min-block-size: 48px; padding: 0 22px; border-radius: 99px; background: #1b2036; color: #fff8ea; font-weight: 600; }
.uv-orb-demo > div > button + button { justify-self: start; padding: 0 8px; background: none; color: inherit; }
.uv-orb-demo > div > button[aria-disabled="true"] { opacity: .5; cursor: default; }
.uv-orb-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .uv-orb-demo > p i { transition: none; } }
`;

/* a made-up conversation, so the demo needs no microphone and no server */
const TALKS = [["What's left today?", "Two things. The dentist at three, then dinner at Mona's. Leave by half six and you'll miss the traffic."], ["Do I need a coat?", "Not until later. It drops to nine degrees after dark, so take the light one."], ["Move the dentist to Thursday", "Done. Thursday at ten was free, and I've let them know."]];
const NAMES: Record<VoiceOrbState, string> = { idle: "Ready", listen: "Listening", think: "Thinking", speak: "Speaking" };

export default function VoiceOrbExample() {
  const [state, setState] = useState<VoiceOrbState>("idle"), [line, setLine] = useState({ text: "Tap the orb and ask about your day.", shown: 99, you: false });
  const loud = useRef(0), run = useRef(0), turn = useRef(0);
  useEffect(() => () => { run.current++; }, []);

  async function start() {
    const id = ++run.current, wait = (ms: number) => new Promise<boolean>((done) => setTimeout(() => done(id === run.current), ms));
    const [ask, reply] = TALKS[turn.current++ % TALKS.length];
    const say = async (text: string, you: boolean) => {
      for (const [i, word] of text.split(" ").entries()) {
        setLine({ text, shown: i + 1, you });
        loud.current = 0.45 + Math.random() * 0.55;
        if (!(await wait(90 + word.length * 26))) return false;
        const pause = /[.,?]$/.test(word);
        loud.current = pause ? 0.05 : 0.3;
        if (pause && !(await wait(200))) return false;
      }
      loud.current = 0;
      return true;
    };
    setState("listen");
    setLine({ text: "", shown: 0, you: true });
    if (!(await wait(700)) || !(await say(ask, true)) || !(await wait(500))) return;
    setState("think");
    if (!(await wait(1500))) return;
    setState("speak");
    if (!(await say(reply, false)) || !(await wait(900))) return;
    setState("idle");
  }
  function end() {
    if (state === "idle") return;
    run.current++;
    loud.current = 0;
    setState("idle");
    setLine({ text: "Tap the orb when you need me.", shown: 99, you: false });
  }

  return (
    <div className="uv-orb-demo">
      <button type="button" className="uv-orb-hit" aria-label="Talk to Otto" onClick={start}><VoiceOrb state={state} level={loud} size={340} /></button>
      <p data-you={line.you || undefined} aria-hidden="true">{line.text.split(" ").map((w, i) => <i key={line.text + i} data-in={i < line.shown || undefined}>{w} </i>)}</p>
      <span className="uv-orb-sr" aria-live="polite">{line.text}</span>
      <div>
        <span>{NAMES[state]}</span>
        <button type="button" onClick={start}>{state === "idle" ? "Talk" : state === "listen" ? "Start over" : "Interrupt"}</button>
        <button type="button" aria-disabled={state === "idle"} onClick={end}>End</button>
      </div>
    </div>
  );
}
