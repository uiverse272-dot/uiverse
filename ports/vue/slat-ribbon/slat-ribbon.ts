export const BRASS: [string, string] = ["#eec04f", "#0d6b57"];

export const MOST = 320;

/* every slat is the same box; the vertex shader hangs it on the loop at its own angle */
export const VERTEX = `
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

export const FRAGMENT = `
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
export function boxes() {
  const out: number[] = [];
  for (let id = 0; id < MOST; id++)
    for (const [n, u, v] of [
      [0, 1, 2],
      [1, 2, 0],
      [2, 0, 1],
    ])
      for (const s of [-1, 1])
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
          p[n] = m[n] = s;
          p[u] = x;
          p[v] = y;
          out.push(...p, ...m, id);
        }
  return new Float32Array(out);
}

/** Compiles the ribbon and returns a function that draws one frame of it. Null where WebGL is off. */
export function ribbon(canvas: HTMLCanvasElement) {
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
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, boxes(), gl.STATIC_DRAW);
  for (const [name, size, from] of [
    ["pos", 3, 0],
    ["nor", 3, 12],
    ["id", 1, 24],
  ] as const) {
    const at = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 28, from);
  }
  const [view, proj, count, twist, time, colA, colB] = ["view", "proj", "count", "twist", "time", "colA", "colB"].map((n) =>
    gl.getUniformLocation(prog, n),
  );
  return (o: { turn: number; tilt: number; slats: number; twist: number; time: number; a: number[]; b: number[] }) => {
    const wide = canvas.width / canvas.height,
      f = 1 / Math.tan(0.36),
      sx = Math.sin(o.tilt),
      cx = Math.cos(o.tilt),
      sy = Math.sin(o.turn),
      cy = Math.cos(o.turn);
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

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
