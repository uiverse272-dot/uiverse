"use client";

/**
 * Rain on a window. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <RainWindow src="/street.jpg" rain={60} style={{ minHeight: 480 }}><SignInForm /></RainWindow>
 *
 * A steamed-up window with rain running down it. Drops bend what is behind them; drag to wipe the glass and watch it
 * mist over again. `src` is your own picture (another site's picture must allow CORS); without one it draws a street.
 * Change `breath` to steam it all up. One WebGL shader; where WebGL is off you get a dusk gradient.
 */
import { useEffect, useRef, useState, type ComponentProps } from "react";

export type RainWindowProps = ComponentProps<"div"> & {
  src?: string;
  /** How hard it rains, 0 to 100. */
  rain?: number;
  /** Any new value breathes on the glass. */
  breath?: number;
  speed?: number;
};

const GLASS = `
uniform vec2 size; uniform float time, rain; uniform sampler2D view, soft, wipe;
vec3 rnd(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .103, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
// a column of running drops: xy is how the surface leans, z how much water is there, w the cleared trail
vec4 runs(vec2 uv, float n, float seed) {
  vec2 g = vec2(n, n * .22), p = uv * g; float col = floor(p.x); vec3 a = rnd(vec2(col, seed));
  float t = time * (.1 + a.y * .16) + a.x * 9.; p.y += t + .16 * sin(t * 6.283 + a.z * 6.); vec2 id = floor(p), f = fract(p); vec3 r = rnd(id + seed);
  if (r.x > rain * .85) return vec4(0.);
  float sway = .5 + (r.y - .5) * .45 + sin(uv.y * 38. + r.z * 6.) * .035; vec2 d = vec2(f.x - sway, (f.y - .22) * g.x / g.y);
  float rad = .13 + r.z * .11, drop = smoothstep(rad, rad * .35, length(d * vec2(1., d.y > 0. ? .72 : 1.)));
  float path = smoothstep(rad * .8, rad * .3, abs(d.x)) * smoothstep(.2, .26, f.y) * smoothstep(.98, .3, f.y);
  float cell = fract(uv.y * n * 1.6) - .5; vec2 e = vec2(d.x, cell * .62); float bead = smoothstep(.085, .02, length(e)) * path * step(.4, rnd(vec2(col, floor(uv.y * n * 1.6))).x);
  return vec4(d * drop * 3.2 + e * bead * 7., max(drop, bead), path);
}
vec3 beads(vec2 uv, float n) { vec2 p = uv * n, id = floor(p), f = fract(p) - .5; vec3 r = rnd(id + 7.); vec2 d = f - (r.xy - .5) * .6; float life = fract(r.z * 9. + time * .035), s = (.08 + r.z * .16) * smoothstep(0., .08, life) * smoothstep(1., .75, life) * step(r.y, rain * .8 + .06); float m = s > .002 ? smoothstep(s, s * .4, length(d)) : 0.; return vec3(d * m * 3.5, m); }
void main() {
  vec2 uv = gl_FragCoord.xy / size, w = vec2(uv.x * size.x / size.y, uv.y);
  vec4 a = runs(w, 6., 1.), b = runs(w * 1.3 + 4., 9., 5.); vec3 c = beads(w, 17.), d = beads(w + 3.3, 31.);
  vec2 lean = a.xy + b.xy * .8 + c.xy * .7 + d.xy * .5; float water = clamp(a.z + b.z + c.z + d.z, 0., 1.), swept = texture2D(wipe, uv).a;
  float ratio = size.x / size.y / 1.3333; vec2 st = (uv - .5) * (ratio > 1. ? vec2(1., 1. / ratio) : vec2(ratio, 1.)) + .5;
  float clear = clamp(max(swept, max(a.w, b.w * .7) * .8), 0., 1.);
  vec3 mist = texture2D(soft, st).rgb * .84 + vec3(.13, .15, .17), beyond = texture2D(view, st).rgb;
  vec3 col = mix(mist, beyond, clear), through = texture2D(view, clamp(st - lean * .62, .01, .99)).rgb * 1.1 + .03;
  col = mix(col, through, water);
  col += water * smoothstep(.25, .75, lean.y - lean.x * .5) * .4; col *= 1. - .3 * water * smoothstep(.1, .6, -lean.y);
  gl_FragColor = vec4(col, 1.);
}`;

/** Sizes the canvas to its box and paints every frame, but only while it is on screen and motion is wanted.
    Otherwise it paints one still frame, and another each time `wake` is called. */
function stage(
  canvas: HTMLCanvasElement,
  clock: { current: number },
  speed: () => number,
  resize: (w: number, h: number, dpr: number) => void,
  paint: (time: number, dt: number, still: boolean) => void,
  sharpest = 2,
  widest = Infinity,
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
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, sharpest, widest / Math.max(1, w));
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

const sheet = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
};

/** The view when there is no picture: a lit street at dusk. */
function street(g: CanvasRenderingContext2D) {
  const r = (i: number) => { const x = Math.sin(i * 91.7) * 43758.5; return x - Math.floor(x); };
  const fade = (l: CanvasGradient, stops: [number, string][]) => { stops.forEach(([p, c]) => l.addColorStop(p, c)); return l; };
  g.fillStyle = fade(g.createLinearGradient(0, 0, 0, 768), [[0, "#16233a"], [0.5, "#3a4a66"], [0.62, "#8a5f56"], [1, "#1a2230"]]);
  g.fillRect(0, 0, 1024, 768);
  for (let i = 0; i < 9; i++) {
    const x = i * 122 - 30, top = 150 + r(i) * 190;
    g.fillStyle = ["#1a2538", "#22304a", "#2b2c40"][i % 3];
    g.fillRect(x, top, 128, 460);
    for (let a = 0; a < 4; a++) for (let b = 0; b < 8; b++) if (r(i * 40 + a * 9 + b) > 0.48) {
      g.fillStyle = ["#ffd08a", "#ffb35c", "#fff0c8"][(a + b) % 3];
      g.fillRect(x + 14 + a * 27, top + 20 + b * 36, 15, 21);
    }
  }
  for (const [c, x, w] of [["#f2553d", 40, 210], ["#2fb39a", 292, 190], ["#ffb93c", 524, 230], ["#e2447a", 796, 200]] as const) {
    g.fillStyle = "#ffe2ab";
    g.fillRect(x, 500, w, 100);
    g.fillStyle = c;
    g.fillRect(x - 8, 470, w + 16, 34);
    g.fillStyle = "#fff6e0";
    for (let k = 0; k < w; k += 40) g.fillRect(x + k, 470, 18, 34);
  }
  g.fillStyle = "#1d2532";
  g.fillRect(0, 600, 1024, 168);
  g.globalAlpha = 0.5;
  for (const [x, c] of [[90, "#ffcf87"], [390, "#8ff0d8"], [650, "#ffc05c"], [900, "#ff8ab0"]] as const) {
    g.fillStyle = fade(g.createLinearGradient(0, 600, 0, 768), [[0, c], [1, "#0000"]]);
    g.fillRect(x - 50, 600, 120, 168);
  }
  g.globalAlpha = 1;
  for (const [x, y, c, s] of [[170, 640, "#ff4a36", 9], [205, 640, "#ff4a36", 9], [470, 660, "#fff4cf", 13], [540, 660, "#fff4cf", 13], [830, 634, "#ff4a36", 8], [862, 634, "#ff4a36", 8], [270, 400, "#ffdf9c", 15], [745, 384, "#ffdf9c", 17]] as const) {
    g.fillStyle = fade(g.createRadialGradient(x, y, 0, x, y, s * 4.5), [[0, "#fff"], [0.14, c], [1, "#0000"]]);
    g.fillRect(x - 90, y - 90, 180, 180);
  }
}

/** A blurred copy made by shrinking and growing, because Safari's canvas has no blur filter. */
function blurred(from: HTMLCanvasElement) {
  let last = from;
  for (const [w, h] of [[256, 192], [96, 72], [36, 27], [96, 72], [256, 192], [48, 36], [128, 96], [256, 192]]) {
    const [c, g] = sheet(w, h);
    g.imageSmoothingQuality = "high";
    g.drawImage(last, 0, 0, w, h);
    last = c;
  }
  return last;
}

export function RainWindow({ src, rain = 60, breath = 0, speed = 1, className = "", children, ...rest }: RainWindowProps) {
  const host = useRef<HTMLDivElement>(null), clock = useRef(20), nudge = useRef<() => void>(undefined), puff = useRef(0);
  const live = useRef({ rain, speed }), breathed = useRef(breath);
  const [life, setLife] = useState(0);

  useEffect(() => { live.current = { rain, speed }; nudge.current?.(); }, [rain, speed]);
  useEffect(() => {
    if (breathed.current === breath) return;
    breathed.current = breath;
    puff.current = 24;
    nudge.current?.();
  }, [breath]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let halt = () => {};
    const { canvas, remove } = glCanvas(el, () => { halt(); setLife((n) => n + 1); });
    const paint = shader(canvas, GLASS);
    if (!paint) return remove();
    const [view, g] = sheet(1024, 768), [wipe, wg] = sheet(256, 192);
    let soft = wipe, fresh = true, owed = 1, dry = 0, W = 1, H = 1, from: number[] | null = null, gone = false, started = false;

    const picture = () => { soft = blurred(view); fresh = true; };
    street(g);
    picture();

    const rub = (x: number, y: number) => {
      const to = [(x / W) * 256, (y / H) * 192];
      wg.globalCompositeOperation = "source-over";
      wg.strokeStyle = wg.shadowColor = "#fff";
      wg.lineCap = wg.lineJoin = "round";
      wg.lineWidth = (60 * 256) / Math.max(W, 420);
      wg.shadowBlur = 5;
      wg.beginPath();
      wg.moveTo((from ?? to)[0], (from ?? to)[1]);
      wg.lineTo(to[0] + 0.01, to[1]);
      wg.stroke();
      from = to;
    };
    const mist = (strength: number) => {
      wg.globalCompositeOperation = "destination-out";
      wg.shadowBlur = 0;
      wg.fillStyle = `rgb(0 0 0 / ${strength})`;
      wg.fillRect(0, 0, 256, 192);
    };

    const { wake, stop } = stage(canvas, clock, () => live.current.speed, (w, h) => {
      [W, H] = [w, h];
      owed = 1;
      if (started) return;
      started = true;
      /* one stroke is wiped already, so there is something to see */
      for (let i = 0; i <= 40; i++) rub(w * (0.14 + (i / 40) * 0.56), h * (0.5 - 0.13 * Math.sin((i / 40) * 5.4)));
      from = null;
    }, (t, dt, still) => {
      owed += dt;
      if (!still && owed < 0.03) return;
      if (puff.current) { mist(still ? 1 : 0.3); puff.current = still ? 0 : puff.current - 1; }
      dry += owed;
      if (!still && dry > 0.6) { mist(0.06); dry = 0; }
      owed = 0;
      paint({ time: t, rain: live.current.rain / 100, wipe, ...(fresh ? { view, soft } : {}) });
      fresh = false;
    }, 1.5, 1500);
    nudge.current = wake;
    halt = stop;

    if (src) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = src;
      img.decode().then(() => {
        if (gone) return;
        const k = Math.max(1024 / img.naturalWidth, 768 / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
        g.drawImage(img, (1024 - w) / 2, (768 - h) / 2, w, h);
        picture();
        wake();
      }).catch(() => { /* the street stays */ });
    }

    const at = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); rub(e.clientX - r.left, e.clientY - r.top); wake(); };
    const down = (e: PointerEvent) => { if (e.button) return; el.setPointerCapture(e.pointerId); from = null; at(e); };
    const move = (e: PointerEvent) => { if (el.hasPointerCapture(e.pointerId)) at(e); };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    return () => {
      gone = true;
      nudge.current = undefined;
      stop();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      remove();
    };
  }, [src, life]);

  return (
    <div className={`uv-rain ${className}`} {...rest}>
      <style href="uv-rain-window" precedence="medium">{css}</style>
      <div ref={host} className="uv-rain-glass" aria-hidden="true" />
      <div className="uv-rain-in">{children}</div>
    </div>
  );
}

/* your content lets the pointer through around it, so the glass can be wiped right up to a form's edge;
   pan-y keeps the page scrolling under a thumb */
const css = `
.uv-rain { position: relative; isolation: isolate; display: grid; grid-template-columns: minmax(0, 1fr); overflow: hidden; background: linear-gradient(#26364f, #8a5f56); color: var(--uv-ink, #fff4df); }
.uv-rain-glass { position: absolute; inset: 0; z-index: 0; cursor: crosshair; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.uv-rain-glass canvas { display: block; inline-size: 100%; block-size: 100%; }
.uv-rain-in { position: relative; pointer-events: none; }
.uv-rain-in > * { pointer-events: auto; }
.uv-rain-bar { position: absolute; inset-inline: 0; inset-block-end: 24px; box-sizing: border-box; display: flex; align-items: center; gap: 18px; inline-size: fit-content; max-inline-size: calc(100% - 24px); margin: 0 auto;
  padding: 8px 10px 8px 22px; border-radius: 99px; background: #0c1420d9; font: 600 15px/1.35 "Gill Sans", "Avenir Next", "Segoe UI", system-ui, sans-serif; }
.uv-rain-bar label { display: flex; align-items: center; gap: 12px; min-inline-size: 0; }
.uv-rain-bar input { inline-size: 120px; min-inline-size: 40px; block-size: 28px; margin: 0; accent-color: #ffc46b; }
.uv-rain-bar button { min-block-size: 44px; padding: 0 18px; border: 0; border-radius: 99px; background: #ffc46b; color: #1b1206; font: inherit; white-space: nowrap; cursor: pointer; }
.uv-rain-bar :focus-visible { outline: 2px solid #ffe9c4; outline-offset: 2px; }
`;

export default function RainWindowExample() {
  const [rain, setRain] = useState(60), [breath, setBreath] = useState(0);
  return (
    <RainWindow rain={rain} breath={breath} style={{ minHeight: 480 }}>
      <div className="uv-rain-bar">
        <label>Rain<input type="range" value={rain} onChange={(e) => setRain(+e.target.value)} /></label>
        <button type="button" onClick={() => setBreath(breath + 1)}>Breathe on it</button>
      </div>
    </RainWindow>
  );
}
