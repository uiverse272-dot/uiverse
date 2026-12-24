export type VoiceOrbState = "idle" | "listen" | "think" | "speak";

export const COOL: [string, string, string] = ["#17216b", "#1f78d1", "#b3e6fa"],
  WARM: [string, string, string] = ["#b82133", "#ff803d", "#ffe8bd"];

export const ORB = `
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
export function stage(
  canvas: HTMLCanvasElement,
  clock: { current: number },
  speed: () => number,
  resize: (w: number, h: number, dpr: number) => void,
  paint: (time: number, dt: number, still: boolean) => void,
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
      dpr = Math.min(devicePixelRatio || 1, 2);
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

export const HEAT: Record<VoiceOrbState, number> = { idle: 0, listen: 0, think: 0.5, speak: 0.95 };
