"use client";

/**
 * Cube ripple. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <CubeRipple mode="word" word="HELLO" style={{ height: 520 }} />
 *
 * A tray of 289 cubes that behaves like water, in plain WebGL. Move across it to leave a wake, press to drop a stone.
 * `mode` is a slow swell, rain, or spelling a word one letter at a time. It has no background of its own,
 * and where WebGL is off the space stays empty.
 */
import { useEffect, useRef, useState, type ComponentProps } from "react";

export type CubeRippleMode = "calm" | "rain" | "word";

export type CubeRippleProps = Omit<ComponentProps<"div">, "children"> & {
  /** What a screen reader hears. */
  label?: string;
  mode?: CubeRippleMode;
  /** Spelled in `word` mode. Any letter or symbol your fonts have. */
  word?: string;
  /** From the bottom of a wave to its top. Any CSS colour except a `var()`. */
  colors?: [string, string, string];
  speed?: number;
};

const SUNSET: [string, string, string] = ["#4d0d33", "#f24a2e", "#ffd475"];
const N = 17, MID = (N - 1) / 2, TILT = Math.atan(1 / Math.SQRT2), LIFT = 1.1;

const VERTEX = `
attribute vec3 pos, nor; attribute vec2 cell; attribute float h;
uniform mat4 view; uniform vec2 half_; varying vec3 vN; varying float vH, vY; varying vec2 vUV;
void main() {
  vec3 p = vec3(cell.x + pos.x * .485, pos.y > 0. ? h : -2.6, cell.y + pos.z * .485);
  vN = nor; vH = h; vY = p.y;
  vUV = abs(nor.y) > .5 ? pos.xz : vec2(abs(nor.x) > .5 ? pos.z : pos.x, 0.);
  vec4 v = view * vec4(p, 1.);
  gl_Position = vec4(v.xy / half_, -v.z / 60., 1.);
}`;
const FRAGMENT = `
precision mediump float; varying vec3 vN; varying float vH, vY; varying vec2 vUV; uniform vec3 deep, mid, foam;
void main() {
  float k = clamp(vH * .42 + .42, 0., 1.);
  vec3 c = k < .5 ? mix(deep, mid, k * 2.) : mix(mid, foam, k * 2. - 1.);
  if (vN.y > .5) c = mix(c, vec3(1.), .1) * 1.05;
  else c *= (vN.x > .5 ? .8 : .56) * mix(1., .34, clamp((vH - vY) / 2.6, 0., 1.));
  float edge = vN.y > .5 ? max(abs(vUV.x), abs(vUV.y)) : abs(vUV.x);
  c = mix(c, deep * .5, smoothstep(.93, .97, edge) * .75);
  gl_FragColor = vec4(c, 1.);
}`;

/** The water: a height and a speed for every cube. */
function tray() {
  const H = new Float32Array(N * N), V = new Float32Array(N * N), T = new Float32Array(N * N);
  let time = 1.2, rain = 0, letter = 0, next = 0;
  const drop = (x: number, y: number, power: number) => {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const d = Math.hypot(i - x, j - y); if (d < 2.6) V[j * N + i] -= power * (1 - d / 2.6); }
  };
  /* the letter is drawn as small as the tray and read back, one cube a pixel */
  const spell = (ch: string) => {
    const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true })!;
    c.width = c.height = N;
    g.font = '900 18px "Arial Black", "Helvetica Neue", Arial, sans-serif';
    const m = g.measureText(ch), tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, wide = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
    const k = Math.min(15 / Math.max(1, tall), 15 / Math.max(1, wide));
    g.translate(N / 2, N / 2);
    g.scale(k, k);
    g.fillText(ch, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    const d = g.getImageData(0, 0, N, N).data;
    for (let i = 0; i < T.length; i++) T[i] = d[i * 4 + 3] > 120 ? 1.25 : -0.35;
  };
  return {
    H,
    drop,
    restart() { letter = next = 0; },
    step(dt: number, mode: CubeRippleMode, letters: string[]) {
      time += dt;
      const word = mode === "word" && letters.length > 0;
      if (word && time > next) { spell(letters[letter++ % letters.length]); next = time + 1.7; }
      if (mode === "rain" && (rain -= dt) < 0) { rain = 0.12 + Math.random() * 0.3; drop(Math.random() * N, Math.random() * N, 5); }
      const pull = word ? 60 : mode === "calm" ? 26 : 5, spread = word ? 10 : 70, d = dt / 2, drag = Math.exp(-d * (word ? 9 : mode === "calm" ? 5 : 1.5));
      for (let n = 0; n < 2; n++) {
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
          const k = j * N + i, h = H[k], r = Math.hypot(i - MID, j - MID);
          const near = (H[j * N + Math.max(0, i - 1)] + H[j * N + Math.min(N - 1, i + 1)] + H[Math.max(0, j - 1) * N + i] + H[Math.min(N - 1, j + 1) * N + i]) / 4 - h;
          const rest = word ? T[k] : mode === "calm" ? Math.sin(r * 0.72 - time * 2.1) * (0.35 + r * 0.1) : 0;
          V[k] = (V[k] + (near * spread + (rest - h) * pull) * d) * drag;
        }
        for (let k = 0; k < H.length; k++) H[k] = Math.max(-2, Math.min(2.6, H[k] + V[k] * d));
      }
    },
  };
}

/** Compiles the cubes and returns a function that draws them at the given heights. Null where WebGL is off. */
function cubes(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: true });
  const prog = gl?.createProgram();
  if (!gl || !prog) return null;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.enable(gl.DEPTH_TEST);
  /* only the three sides you can see: place, direction, which cube */
  const corners: number[] = [], owner: number[] = [];
  for (let k = 0; k < N * N; k++)
    for (const [n, u, v] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]])
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
        const p = [0, 0, 0], m = [0, 0, 0];
        p[n] = m[n] = 1;
        p[u] = x;
        p[v] = y;
        corners.push(...p, ...m, (k % N) - MID, Math.floor(k / N) - MID);
        owner.push(k);
      }
  const point = (name: string, size: number, stride: number, from: number) => {
    const at = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, from);
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners), gl.STATIC_DRAW);
  point("pos", 3, 32, 0);
  point("nor", 3, 32, 12);
  point("cell", 2, 32, 24);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  point("h", 1, 0, 0);
  const s = Math.sin(TILT), c = Math.cos(TILT), q = Math.SQRT1_2;
  /* looked at from a corner, tilted: the isometric view */
  gl.uniformMatrix4fv(gl.getUniformLocation(prog, "view"), false, [q, -s * q, c * q, 0, 0, c, s, 0, -q, -s * q, c * q, 0, 0, LIFT, 0, 1]);
  const [half, deep, mid, foam] = ["half_", "deep", "mid", "foam"].map((n) => gl.getUniformLocation(prog, n)), tops = new Float32Array(owner.length);
  return (H: Float32Array, view: [number, number], colors: number[][]) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (let i = 0; i < owner.length; i++) tops[i] = H[owner[i]];
    gl.bufferData(gl.ARRAY_BUFFER, tops, gl.DYNAMIC_DRAW);
    gl.uniform2fv(half, view);
    gl.uniform3fv(deep, colors[0]);
    gl.uniform3fv(mid, colors[1]);
    gl.uniform3fv(foam, colors[2]);
    gl.drawArrays(gl.TRIANGLES, 0, owner.length);
  };
}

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

export function CubeRipple({ label = "A square tray of cubes rippling like water", mode = "calm", word = "HELLO♥", colors = SUNSET, speed = 1, className = "", ...rest }: CubeRippleProps) {
  const host = useRef<HTMLDivElement>(null), clock = useRef(0), nudge = useRef<() => void>(undefined);
  const live = useRef({ mode, letters: [...word], speed, inks: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], fresh: true });
  const [life, setLife] = useState(0);
  const palette = colors.join("|");

  /* settings reach the running tray through a ref, so changing one never rebuilds it */
  useEffect(() => { live.current.inks = palette.split("|").map(rgb); nudge.current?.(); }, [palette]);
  useEffect(() => { Object.assign(live.current, { mode, letters: [...word].filter((c) => c.trim()), fresh: true }); nudge.current?.(); }, [mode, word]);
  useEffect(() => { live.current.speed = speed; nudge.current?.(); }, [speed]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let halt = () => {};
    const { canvas, remove } = glCanvas(el, () => { halt(); setLife((n) => n + 1); });
    const draw = cubes(canvas);
    if (!draw) return remove();
    const water = tray();
    let half: [number, number] = [12, 12], calm = false, before: number[] | null = null;
    const settle = (n: number) => { for (let i = 0; i < n; i++) water.step(0.016, live.current.mode, live.current.letters); };
    settle(90);
    const { wake, stop } = stage(canvas, clock, () => live.current.speed, (w, h) => {
      const tall = Math.max(10.4, 13 / (w / h));
      half = [(tall * w) / h, tall];
    }, (_, dt, still) => {
      const now = live.current;
      calm = still;
      if (now.fresh) { water.restart(); now.fresh = false; if (still) settle(100); }
      if (!still && dt) water.step(Math.min(0.033, dt * now.speed), now.mode, now.letters);
      draw(water.H, half, now.inks);
    });
    nudge.current = wake;
    halt = stop;

    /* from the screen to the tray: undo the isometric view on the level where the water rests */
    const cell = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect(), x = (((e.clientX - r.left) / r.width) * 2 - 1) * half[0], y = (1 - ((e.clientY - r.top) / r.height) * 2) * half[1] - LIFT;
      const u = x * Math.SQRT1_2, v = (-y / Math.sin(TILT)) * Math.SQRT1_2;
      return [u + v + MID, v - u + MID];
    };
    const move = (e: PointerEvent) => {
      const at = cell(e);
      if (before && !calm) { const far = Math.min(Math.hypot(at[0] - before[0], at[1] - before[1]), 2); if (far > 0.05) water.drop(at[0], at[1], far * 2.6); }
      before = at;
    };
    const gone = () => { before = null; };
    const press = (e: PointerEvent) => { if (!calm && !e.button) { const at = cell(e); water.drop(at[0], at[1], 17); } };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", gone);
    el.addEventListener("pointerdown", press);
    return () => {
      nudge.current = undefined;
      stop();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", gone);
      el.removeEventListener("pointerdown", press);
      remove();
    };
  }, [life]);

  return (
    <div role="img" aria-label={label} className={`uv-cube ${className}`} {...rest}>
      <style href="uv-cube-ripple" precedence="medium">{css}</style>
      <div ref={host} />
    </div>
  );
}

const css = `
.uv-cube { position: relative; block-size: 520px; cursor: crosshair; touch-action: pan-y; }
.uv-cube > div { position: absolute; inset: 0; touch-action: inherit; }
.uv-cube canvas { display: block; inline-size: 100%; block-size: 100%; }
.uv-cube-demo { position: relative; padding-block-end: 44px; overflow: hidden; background: #0f3d33; color: #fff3dc; font: 500 14px/1.4 "Avenir Next", Avenir, "Segoe UI", system-ui, sans-serif; container-type: inline-size; }
.uv-cube-type { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; direction: ltr; pointer-events: none; }
.uv-cube-type p { inline-size: max-content; margin: 0; color: #1b5648; font: 800 min(230px, 34cqi)/.95 "Avenir Next Condensed", "Arial Narrow", "Helvetica Neue", Arial, sans-serif; letter-spacing: -.03em; white-space: pre; animation: uv-cube-run 26s linear infinite; }
.uv-cube-type p + p { animation-direction: reverse; }
@keyframes uv-cube-run { to { transform: translateX(-50%); } }
.uv-cube-modes { position: absolute; inset-inline: 0; inset-block-end: 20px; display: flex; gap: 4px; inline-size: fit-content; margin: 0 auto; padding: 5px; border-radius: 12px; background: #082a23; box-shadow: 0 14px 30px -14px #000b; }
.uv-cube-modes button { min-block-size: 40px; padding: 0 16px; border: 0; border-radius: 8px; background: none; color: #b9d2c8; font: inherit; cursor: pointer; transition: background-color .2s, color .2s; }
.uv-cube-modes button:hover { color: #fff; }
.uv-cube-modes button[aria-pressed="true"] { background: #ffcf6b; color: #2a0f1c; }
.uv-cube-modes button:focus-visible { outline: 2px solid #ffcf6b; outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .uv-cube-type p { animation: none; } .uv-cube-modes button { transition: none; } }
`;

const MODES: Record<CubeRippleMode, string> = { calm: "Swell", rain: "Rain", word: "Spell" };

export default function CubeRippleExample() {
  const [mode, setMode] = useState<CubeRippleMode>("calm");
  return (
    <div className="uv-cube-demo">
      <div className="uv-cube-type" aria-hidden="true"><p>{"Make waves  ".repeat(6)}</p><p>{"Drop a stone  ".repeat(6)}</p></div>
      <CubeRipple mode={mode} />
      <div className="uv-cube-modes" role="group" aria-label="Water">
        {(Object.keys(MODES) as CubeRippleMode[]).map((m) => <button key={m} type="button" aria-pressed={m === mode} onClick={() => setMode(m)}>{MODES[m]}</button>)}
      </div>
    </div>
  );
}
