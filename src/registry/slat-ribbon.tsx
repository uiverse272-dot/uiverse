"use client";

/**
 * Slat ribbon. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <SlatRibbon colors={["#eec04f", "#0d6b57"]} twists={3} slats={220} style={{ height: 480 }} />
 *
 * A ribbon of metal slats that twists around itself forever, in plain WebGL. Drag to turn it; it keeps its momentum.
 * New twists and colours glide in. It has no background of its own,
 * and where WebGL is off the space stays empty. Colours can be any CSS colour except a `var()`.
 */
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";

export type SlatRibbonProps = Omit<ComponentProps<"div">, "children"> & {
  /** What a screen reader hears. */
  label?: string;
  /** The metal on one edge and on the other. */
  colors?: [string, string];
  /** Half turns round the loop, 0 to 8. */
  twists?: number;
  /** 24 to 320. */
  slats?: number;
  speed?: number;
};

const BRASS: [string, string] = ["#eec04f", "#0d6b57"];
const MOST = 320;

/* every slat is the same box; the vertex shader hangs it on the loop at its own angle */
const VERTEX = `
attribute vec3 pos, nor; attribute float id;
uniform mat4 view, proj; uniform float count, twist, time;
varying vec3 vN, vP; varying float vSide, vT;
const float TAU = 6.2831853;
vec3 loop(float a) {
  float r = 1.16 + .2 * cos(3. * a + time * .35);
  return vec3(r * cos(a), r * sin(a), .3 * sin(2. * a + time * .5));
}
void main() {
  float a = id / count * TAU;
  if (id >= count) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec3 c = loop(a), t = normalize(loop(a + .01) - loop(a - .01));
  vec3 b = normalize(cross(t, normalize(c))), n = cross(b, t);
  float w = a * twist * .5 + time * .45;
  vec3 across = cos(w) * n + sin(w) * b, up = cos(w) * b - sin(w) * n;
  float len = .47 + .1 * sin(a * 2. - time * .6);
  vec3 p = c + across * pos.x * len + up * pos.y * .016 + t * pos.z * (2.1 / count);
  vec4 v = view * vec4(p, 1.);
  vP = v.xyz; vN = mat3(view[0].xyz, view[1].xyz, view[2].xyz) * (across * nor.x + up * nor.y + t * nor.z);
  vSide = pos.x; vT = a;
  gl_Position = proj * v;
}`;
const FRAGMENT = `
precision highp float;
varying vec3 vN, vP; varying float vSide, vT; uniform vec3 colA, colB;
/* a made-up studio: a bright strip overhead, a soft wall, a dark floor */
vec3 room(vec3 r) {
  float top = smoothstep(.25, .9, r.y), strip = smoothstep(.1, 0., abs(r.x - .35)) + .6 * smoothstep(.06, 0., abs(r.x + .55));
  return mix(vec3(.16, .18, .22), vec3(.95, .97, 1.), top) + strip * smoothstep(-.4, .5, r.y);
}
void main() {
  vec3 N = normalize(vN), V = normalize(-vP);
  if (dot(N, V) < 0.) N = -N;
  vec3 base = mix(colB, colA, smoothstep(-.9, .9, vSide + .25 * sin(vT)));
  float f = pow(1. - max(dot(N, V), 0.), 4.);
  vec3 c = base * (.34 + .72 * max(dot(N, normalize(vec3(.4, .9, .6))), 0.)) + base * room(reflect(-V, N)) * .62 + f * .3;
  gl_FragColor = vec4(pow(c, vec3(.94)), 1.);
}`;

/** One box of 36 corners per slat: place, direction it faces, which slat it is. */
function boxes() {
  const out: number[] = [];
  for (let id = 0; id < MOST; id++)
    for (const [n, u, v] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]])
      for (const s of [-1, 1])
        for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
          const p = [0, 0, 0], m = [0, 0, 0];
          p[n] = m[n] = s;
          p[u] = x;
          p[v] = y;
          out.push(...p, ...m, id);
        }
  return new Float32Array(out);
}

/** Compiles the ribbon and returns a function that draws one frame of it. Null where WebGL is off. */
function ribbon(canvas: HTMLCanvasElement) {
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
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, boxes(), gl.STATIC_DRAW);
  for (const [name, size, from] of [["pos", 3, 0], ["nor", 3, 12], ["id", 1, 24]] as const) {
    const at = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 28, from);
  }
  const [view, proj, count, twist, time, colA, colB] = ["view", "proj", "count", "twist", "time", "colA", "colB"].map((n) => gl.getUniformLocation(prog, n));
  return (o: { turn: number; tilt: number; slats: number; twist: number; time: number; a: number[]; b: number[] }) => {
    const wide = canvas.width / canvas.height, f = 1 / Math.tan(0.36), sx = Math.sin(o.tilt), cx = Math.cos(o.tilt), sy = Math.sin(o.turn), cy = Math.cos(o.turn);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(proj, false, [f / wide, 0, 0, 0, 0, f, 0, 0, 0, 0, -1.0067, -1, 0, 0, -0.2007, 0]);
    gl.uniformMatrix4fv(view, false, [cy, sx * sy, -cx * sy, 0, 0, cx, sx, 0, sy, -sx * cy, cx * cy, 0, 0, 0, -Math.max(4.6, 4.4 / wide), 1]);
    gl.uniform1f(count, o.slats);
    gl.uniform1f(twist, o.twist);
    gl.uniform1f(time, o.time);
    gl.uniform3fv(colA, o.a);
    gl.uniform3fv(colB, o.b);
    gl.drawArrays(gl.TRIANGLES, 0, Math.ceil(o.slats) * 36);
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

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function SlatRibbon({ label = "A turning ribbon of metal slats", colors = BRASS, twists = 3, slats = 220, speed = 1, className = "", ...rest }: SlatRibbonProps) {
  const host = useRef<HTMLDivElement>(null), clock = useRef(2), nudge = useRef<() => void>(undefined);
  const live = useRef({ a: [1, 1, 1], b: [1, 1, 1], twists, slats, speed }), pose = useRef({ turn: 0.5, tilt: -0.55 });
  const [life, setLife] = useState(0);
  const [a, b] = colors;

  /* settings reach the running ribbon through a ref, so a slider never rebuilds it */
  useEffect(() => { Object.assign(live.current, { a: rgb(a), b: rgb(b) }); nudge.current?.(); }, [a, b]);
  useEffect(() => { Object.assign(live.current, { twists: clamp(twists, 0, 8), slats: clamp(slats, 24, MOST), speed }); nudge.current?.(); }, [twists, slats, speed]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let halt = () => {};
    const { canvas, remove } = glCanvas(el, () => { halt(); setLife((n) => n + 1); });
    const draw = ribbon(canvas);
    if (!draw) return remove();
    const at = pose.current;
    let { a: inkA, b: inkB, twists: twist } = live.current, vx = 0, vy = 0, grab: { x: number; y: number; t: number; id: number } | null = null;
    const { wake, stop } = stage(canvas, clock, () => live.current.speed, () => {}, (time, dt, still) => {
      const now = live.current, k = still ? 1 : 1 - Math.exp(-dt * 5), slow = Math.exp(-dt * 1.6);
      const glide = (from: number[], to: number[]) => from.map((v, i) => v + (to[i] - v) * k);
      twist += (now.twists - twist) * k;
      inkA = glide(inkA, now.a);
      inkB = glide(inkB, now.b);
      if (!grab && !still) {
        at.turn += (vy + 0.16 * now.speed) * dt;
        at.tilt = clamp(at.tilt + vx * dt, -1.4, 1.4);
        vy *= slow;
        vx *= slow;
      }
      draw({ ...at, slats: now.slats, twist, time, a: inkA, b: inkB });
    });
    nudge.current = wake;
    halt = stop;

    const down = (e: PointerEvent) => { if (e.button) return; el.setPointerCapture(e.pointerId); grab = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId }; vx = vy = 0; };
    const move = (e: PointerEvent) => {
      if (grab?.id !== e.pointerId) return;
      const dx = (e.clientX - grab.x) * 0.008, dy = (e.clientY - grab.y) * 0.008, dt = Math.max((e.timeStamp - grab.t) / 1000, 0.008);
      at.turn += dx;
      at.tilt = clamp(at.tilt + dy, -1.4, 1.4);
      vy = clamp(dx / dt, -6, 6);
      vx = clamp(dy / dt, -6, 6);
      grab = { ...grab, x: e.clientX, y: e.clientY, t: e.timeStamp };
      wake();
    };
    /* held still before letting go: no throw */
    const up = (e: PointerEvent) => { if (grab?.id !== e.pointerId) return; if (e.timeStamp - grab.t > 80) vx = vy = 0; grab = null; };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      nudge.current = undefined;
      stop();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      remove();
    };
  }, [life]);

  return (
    <div role="img" aria-label={label} className={`uv-slat ${className}`} {...rest}>
      <style href="uv-slat-ribbon" precedence="medium">{css}</style>
      <div ref={host} />
    </div>
  );
}

const css = `
.uv-slat { position: relative; block-size: 420px; cursor: grab; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.uv-slat:active { cursor: grabbing; }
.uv-slat > div { position: absolute; inset: 0; touch-action: inherit; }
.uv-slat canvas { display: block; inline-size: 100%; block-size: 100%; }
.uv-slat-demo { box-sizing: border-box; display: grid; justify-items: center; padding-block-end: 24px; background: radial-gradient(90% 80% at 50% 42%, #f1f3f1, #dfe3e1 60%, #c6cdca); color: #17201e; font: 500 14px/1.4 "Avenir Next", Avenir, "Segoe UI", system-ui, sans-serif; }
.uv-slat-demo > .uv-slat { inline-size: 100%; }
.uv-slat-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 24px; box-sizing: border-box; max-inline-size: calc(100% - 24px); padding: 10px 18px; border-radius: 14px; background: #ffffffb8; box-shadow: 0 12px 32px -12px #17201e59; }
.uv-slat-bar > * { display: flex; align-items: center; gap: 8px; }
.uv-slat-bar button { inline-size: 36px; block-size: 36px; padding: 0; border: 0; border-radius: 9px; background: #17201e14; color: inherit; font: inherit; font-size: 18px; cursor: pointer; }
.uv-slat-bar button:not(.uv-slat-metal):hover { background: #17201e29; }
.uv-slat-bar button[aria-disabled="true"] { opacity: .4; cursor: default; }
.uv-slat-bar output { min-inline-size: 14px; text-align: center; font-variant-numeric: tabular-nums; }
.uv-slat-bar input { inline-size: 104px; block-size: 28px; margin: 0; accent-color: #17201e; }
.uv-slat-bar .uv-slat-metal { background: linear-gradient(135deg, var(--_a) 50%, var(--_b) 50%); box-shadow: inset 0 0 0 1px #0002; }
.uv-slat-bar .uv-slat-metal[aria-pressed="true"] { box-shadow: 0 0 0 2px #fff, 0 0 0 4px #17201e; }
.uv-slat-bar :focus-visible { outline: 2px solid #17201e; outline-offset: 3px; }
`;

const METALS: { name: string; colors: [string, string] }[] = [
  { name: "Brass and bottle green", colors: BRASS },
  { name: "Copper and cobalt", colors: ["#f0905a", "#2f3fc4"] },
  { name: "Rose and ink", colors: ["#f57f98", "#1d2440"] },
  { name: "Steel", colors: ["#eef3f6", "#55646e"] },
];

export default function SlatRibbonExample() {
  const [metal, setMetal] = useState(0), [twists, setTwists] = useState(3), [slats, setSlats] = useState(220);
  return (
    <div className="uv-slat-demo">
      <SlatRibbon colors={METALS[metal].colors} twists={twists} slats={slats} />
      <div className="uv-slat-bar">
        <div role="group" aria-label="Twists">
          Twists
          <button type="button" aria-label="Fewer twists" aria-disabled={twists === 0} onClick={() => setTwists(Math.max(0, twists - 1))}>−</button>
          <output>{twists}</output>
          <button type="button" aria-label="More twists" aria-disabled={twists === 8} onClick={() => setTwists(Math.min(8, twists + 1))}>+</button>
        </div>
        <label>Slats <input type="range" min={60} max={MOST} value={slats} onChange={(e) => setSlats(+e.target.value)} /></label>
        <div role="group" aria-label="Metal">
          {METALS.map((m, i) => (
            <button key={m.name} type="button" className="uv-slat-metal" aria-label={m.name} title={m.name} aria-pressed={i === metal} onClick={() => setMetal(i)}
              style={{ "--_a": m.colors[0], "--_b": m.colors[1] } as CSSProperties} />
          ))}
        </div>
      </div>
    </div>
  );
}
