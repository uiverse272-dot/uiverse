export const AMBER: [string, string, string] = ["#ffb347", "#ff5a36", "#ffe9c4"];

export const LIGHTS = `
uniform vec2 size, aim; uniform float time, haze, wide; uniform vec3 a, b, c;
float hash(vec2 p) { vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float smoke(vec2 p) { return noise(p) * .5 + noise(p * 2.1 + 4.) * .3 + noise(p * 4.3 - 2.) * .2; }
vec3 lamp(vec2 p, vec2 from, vec2 to, vec3 col, float fog) {
  vec2 d = normalize(to - from), q = p - from; float along = dot(q, d), off = abs(dot(q, vec2(-d.y, d.x))), w = .022 + max(along, 0.) * wide;
  float beam = smoothstep(w, w * .25, off) * smoothstep(-.02, .05, along) * (.35 + .65 * smoothstep(w * .5, 0., off)) / (1. + along * 1.1);
  float floor_ = to.y; vec2 e = (p - vec2(from.x + d.x / d.y * (floor_ - from.y), floor_)) / vec2(length(to - from) * wide * 1.15, .055 + wide * .12);
  float pool = smoothstep(1.1, .2, length(e)); float bulb = exp(-dot(q, q) * 420.) * 3. + exp(-dot(q, q) * 40.) * .35;
  return col * (beam * fog * 1.5 + pool * .5 + bulb);
}
void main() {
  vec2 p = gl_FragCoord.xy / size.y; float r = size.x / size.y;
  float sm = mix(smoke(p * 2.2 + vec2(time * .05, -time * .03)), smoke(p * 5. - vec2(time * .09, time * .02)), .35);
  float fog = mix(.14, .25 + sm * 1.5, haze), x = aim.x * r;
  vec3 l = lamp(p, vec2(r * .5, 1.03), vec2(x + sin(time * .5) * .05, .13), a, fog);
  l += lamp(p, vec2(r * .12, 1.02), vec2(mix(r * .42, x, .75) + sin(time * .37 + 2.) * .09, .16), b, fog);
  l += lamp(p, vec2(r * .88, 1.02), vec2(mix(r * .58, x, .75) + sin(time * .43 + 4.) * .09, .16), c, fog);
  float slat = smoothstep(.2, .19, p.y), plank = fract((p.x - r * .5) / (.4 + (.2 - p.y) * 2.4) * 5.);
  vec3 dark = mix(vec3(.004, .0025, .005), vec3(.018, .009, .016), smoothstep(0., .5, p.y)) + slat * vec3(.012, .007, .006) * (.6 + .4 * step(.06, plank));
  l *= mix(1., .62 + .38 * step(.05, plank), slat);
  float mote = step(.9975, hash(floor(p * 210. + vec2(0., time * 5.)))) * dot(l, vec3(.4)) * haze;
  vec3 v = dark + l + mote; v = v / (1. + v * .55);
  gl_FragColor = vec4(pow(v, vec3(1. / 2.2)) + (hash(gl_FragCoord.xy + time) - .5) / 140., 1.);
}`;

/** Sizes the canvas to its box and paints every frame, but only while it is on screen and motion is wanted.
    Otherwise it paints one still frame, and another each time `wake` is called. */
export function stage(
  canvas: HTMLCanvasElement,
  clock: { current: number },
  speed: () => number,
  resize: (w: number, h: number, dpr: number) => void,
  paint: (time: number, dt: number, still: boolean) => void,
  sharpest = 2,
  widest = Infinity,
) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0,
    last = 0,
    seen = false,
    ready = false;
  const run = (now: number) => {
    const rate = speed(),
      still = calm.matches || !rate;
    const dt = last ? Math.min(0.05, Math.max(0, now - last) / 1000) : 0;
    if (!still) clock.current += dt * rate;
    if (ready) paint(clock.current, dt, still);
    last = still ? 0 : now;
    raf = !still && seen ? requestAnimationFrame(run) : 0;
  };
  const wake = () => {
    if (!raf && seen) {
      last = 0;
      raf = requestAnimationFrame(run);
    }
  };
  const box = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      dpr = Math.min(devicePixelRatio || 1, sharpest, widest / Math.max(1, w));
    ready = w > 0 && h > 0;
    if (!ready) return;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    resize(w, h, dpr);
    cancelAnimationFrame(raf);
    run(performance.now());
  });
  const view = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    wake();
  });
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

/** Follows the pointer in the canvas's own coordinates, `null` when it is somewhere else. Listens on the window, so it
    works under your content and behind the page. */
export function follow(
  canvas: HTMLCanvasElement,
  move: (at: { x: number; y: number } | null) => void,
  press?: (at: { x: number; y: number }) => void,
) {
  const at = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top;
    return x >= 0 && y >= 0 && x <= r.width && y <= r.height ? { x, y } : null;
  };
  const onMove = (e: PointerEvent) => move(at(e));
  const onDown = (e: PointerEvent) => {
    const p = at(e);
    if (p) press?.(p);
  };
  const onGone = (e: PointerEvent) => {
    if (e.type !== "pointerup" || e.pointerType !== "mouse") move(null);
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointerup", onGone);
  window.addEventListener("pointercancel", onGone);
  document.documentElement.addEventListener("pointerleave", onGone);
  return () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onGone);
    window.removeEventListener("pointercancel", onGone);
    document.documentElement.removeEventListener("pointerleave", onGone);
  };
}

export type Uniform = number | number[] | HTMLCanvasElement;

/** Runs a fragment shader over a whole canvas. Values left out of a call keep their last one. Null where WebGL is off. */
export function shader(canvas: HTMLCanvasElement, code: string): ((values: Record<string, Uniform>) => void) | null {
  const gl = canvas.getContext("webgl", { antialias: false });
  const prog = gl?.createProgram();
  if (!gl || !prog) return null;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }"],
    [gl.FRAGMENT_SHADER, "precision highp float;\n" + code],
  ] as const) {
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
  const places = new Map<string, WebGLUniformLocation | null>(),
    units = new Map<string, number>();
  return (values) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    for (const [name, v] of Object.entries<Uniform>({ size: [canvas.width, canvas.height], ...values })) {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(prog, name));
      const at = places.get(name) ?? null;
      if (typeof v === "number") gl.uniform1f(at, v);
      else if (Array.isArray(v)) {
        if (v.length === 2) gl.uniform2fv(at, v);
        else gl.uniform3fv(at, v);
      } else {
        const known = units.get(name),
          unit = known ?? units.size;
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
export function glCanvas(host: HTMLElement, restored: () => void) {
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
export function rgb(color: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = color;
  g.fillRect(0, 0, 1, 1);
  return [...g.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v / 255);
}
