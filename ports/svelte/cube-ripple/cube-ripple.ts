export type CubeRippleMode = "calm" | "rain" | "word";

export const SUNSET: [string, string, string] = ["#4d0d33", "#f24a2e", "#ffd475"];

export const N = 17,
  MID = (N - 1) / 2,
  TILT = Math.atan(1 / Math.SQRT2),
  LIFT = 1.1;

export const VERTEX = `
attribute vec3 pos, nor; attribute vec2 cell; attribute float h;
uniform mat4 view; uniform vec2 half_; varying vec3 vN; varying float vH, vY; varying vec2 vUV;
void main() {
  vec3 p = vec3(cell.x + pos.x * .485, pos.y > 0. ? h : -2.6, cell.y + pos.z * .485);
  vN = nor; vH = h; vY = p.y;
  vUV = abs(nor.y) > .5 ? pos.xz : vec2(abs(nor.x) > .5 ? pos.z : pos.x, 0.);
  vec4 v = view * vec4(p, 1.);
  gl_Position = vec4(v.xy / half_, -v.z / 60., 1.);
}`;

export const FRAGMENT = `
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
export function tray() {
  const H = new Float32Array(N * N),
    V = new Float32Array(N * N),
    T = new Float32Array(N * N);
  let time = 1.2,
    rain = 0,
    letter = 0,
    next = 0;
  const drop = (x: number, y: number, power: number) => {
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const d = Math.hypot(i - x, j - y);
        if (d < 2.6) V[j * N + i] -= power * (1 - d / 2.6);
      }
  };
  /* the letter is drawn as small as the tray and read back, one cube a pixel */
  const spell = (ch: string) => {
    const c = document.createElement("canvas"),
      g = c.getContext("2d", { willReadFrequently: true })!;
    c.width = c.height = N;
    g.font = '900 18px "Arial Black", "Helvetica Neue", Arial, sans-serif';
    const m = g.measureText(ch),
      tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent,
      wide = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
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
    restart() {
      letter = next = 0;
    },
    step(dt: number, mode: CubeRippleMode, letters: string[]) {
      time += dt;
      const word = mode === "word" && letters.length > 0;
      if (word && time > next) {
        spell(letters[letter++ % letters.length]);
        next = time + 1.7;
      }
      if (mode === "rain" && (rain -= dt) < 0) {
        rain = 0.12 + Math.random() * 0.3;
        drop(Math.random() * N, Math.random() * N, 5);
      }
      const pull = word ? 60 : mode === "calm" ? 26 : 5,
        spread = word ? 10 : 70,
        d = dt / 2,
        drag = Math.exp(-d * (word ? 9 : mode === "calm" ? 5 : 1.5));
      for (let n = 0; n < 2; n++) {
        for (let j = 0; j < N; j++)
          for (let i = 0; i < N; i++) {
            const k = j * N + i,
              h = H[k],
              r = Math.hypot(i - MID, j - MID);
            const near =
              (H[j * N + Math.max(0, i - 1)] +
                H[j * N + Math.min(N - 1, i + 1)] +
                H[Math.max(0, j - 1) * N + i] +
                H[Math.min(N - 1, j + 1) * N + i]) /
                4 -
              h;
            const rest = word ? T[k] : mode === "calm" ? Math.sin(r * 0.72 - time * 2.1) * (0.35 + r * 0.1) : 0;
            V[k] = (V[k] + (near * spread + (rest - h) * pull) * d) * drag;
          }
        for (let k = 0; k < H.length; k++) H[k] = Math.max(-2, Math.min(2.6, H[k] + V[k] * d));
      }
    },
  };
}

/** Compiles the cubes and returns a function that draws them at the given heights. Null where WebGL is off. */
export function cubes(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: true });
  const prog = gl?.createProgram();
  if (!gl || !prog) return null;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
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
  gl.enable(gl.DEPTH_TEST);
  /* only the three sides you can see: place, direction, which cube */
  const corners: number[] = [],
    owner: number[] = [];
  for (let k = 0; k < N * N; k++)
    for (const [n, u, v] of [
      [0, 1, 2],
      [1, 2, 0],
      [2, 0, 1],
    ])
      for (const [x, y] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const p = [0, 0, 0],
          m = [0, 0, 0];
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
  const s = Math.sin(TILT),
    c = Math.cos(TILT),
    q = Math.SQRT1_2;
  /* looked at from a corner, tilted: the isometric view */
  gl.uniformMatrix4fv(gl.getUniformLocation(prog, "view"), false, [q, -s * q, c * q, 0, 0, c, s, 0, -q, -s * q, c * q, 0, 0, LIFT, 0, 1]);
  const [half, deep, mid, foam] = ["half_", "deep", "mid", "foam"].map((n) => gl.getUniformLocation(prog, n)),
    tops = new Float32Array(owner.length);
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
