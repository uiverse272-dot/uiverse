export const GLASS = `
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

export const sheet = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
};

/** The view when there is no picture: a lit street at dusk. */
export function street(g: CanvasRenderingContext2D) {
  const r = (i: number) => {
    const x = Math.sin(i * 91.7) * 43758.5;
    return x - Math.floor(x);
  };
  const fade = (l: CanvasGradient, stops: [number, string][]) => {
    stops.forEach(([p, c]) => l.addColorStop(p, c));
    return l;
  };
  g.fillStyle = fade(g.createLinearGradient(0, 0, 0, 768), [
    [0, "#16233a"],
    [0.5, "#3a4a66"],
    [0.62, "#8a5f56"],
    [1, "#1a2230"],
  ]);
  g.fillRect(0, 0, 1024, 768);
  for (let i = 0; i < 9; i++) {
    const x = i * 122 - 30,
      top = 150 + r(i) * 190;
    g.fillStyle = ["#1a2538", "#22304a", "#2b2c40"][i % 3];
    g.fillRect(x, top, 128, 460);
    for (let a = 0; a < 4; a++)
      for (let b = 0; b < 8; b++)
        if (r(i * 40 + a * 9 + b) > 0.48) {
          g.fillStyle = ["#ffd08a", "#ffb35c", "#fff0c8"][(a + b) % 3];
          g.fillRect(x + 14 + a * 27, top + 20 + b * 36, 15, 21);
        }
  }
  for (const [c, x, w] of [
    ["#f2553d", 40, 210],
    ["#2fb39a", 292, 190],
    ["#ffb93c", 524, 230],
    ["#e2447a", 796, 200],
  ] as const) {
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
  for (const [x, c] of [
    [90, "#ffcf87"],
    [390, "#8ff0d8"],
    [650, "#ffc05c"],
    [900, "#ff8ab0"],
  ] as const) {
    g.fillStyle = fade(g.createLinearGradient(0, 600, 0, 768), [
      [0, c],
      [1, "#0000"],
    ]);
    g.fillRect(x - 50, 600, 120, 168);
  }
  g.globalAlpha = 1;
  for (const [x, y, c, s] of [
    [170, 640, "#ff4a36", 9],
    [205, 640, "#ff4a36", 9],
    [470, 660, "#fff4cf", 13],
    [540, 660, "#fff4cf", 13],
    [830, 634, "#ff4a36", 8],
    [862, 634, "#ff4a36", 8],
    [270, 400, "#ffdf9c", 15],
    [745, 384, "#ffdf9c", 17],
  ] as const) {
    g.fillStyle = fade(g.createRadialGradient(x, y, 0, x, y, s * 4.5), [
      [0, "#fff"],
      [0.14, c],
      [1, "#0000"],
    ]);
    g.fillRect(x - 90, y - 90, 180, 180);
  }
}

/** A blurred copy made by shrinking and growing, because Safari's canvas has no blur filter. */
export function blurred(from: HTMLCanvasElement) {
  let last = from;
  for (const [w, h] of [
    [256, 192],
    [96, 72],
    [36, 27],
    [96, 72],
    [256, 192],
    [48, 36],
    [128, 96],
    [256, 192],
  ]) {
    const [c, g] = sheet(w, h);
    g.imageSmoothingQuality = "high";
    g.drawImage(last, 0, 0, w, h);
    last = c;
  }
  return last;
}
