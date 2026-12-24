export type DitherMethod = "scatter" | "grid" | "dots" | "type";

/** Paints a picture of `w` by `h` into a canvas. */
export type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

export const BLUEPRINT: [string, string] = ["#f3e9d2", "#1f3a5f"];

export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export const MARKS = " .:-=+*oahkbdpqwm#MW8%B@";

/** Brightness from 0 to 1 for every cell. */
export function shades(paint: Painter, w: number, h: number, contrast: number) {
  const c = document.createElement("canvas"),
    g = c.getContext("2d", { willReadFrequently: true })!;
  c.width = w;
  c.height = h;
  paint(g, w, h);
  const d = g.getImageData(0, 0, w, h).data,
    out = new Float32Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = ((d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255 - 0.5) * contrast + 0.5;
  return out;
}

export const light = (color: string) =>
  shades(
    (g) => {
      g.fillStyle = color;
      g.fillRect(0, 0, 1, 1);
    },
    1,
    1,
    1,
  )[0];

export function print(
  canvas: HTMLCanvasElement,
  paint: Painter,
  o: { method: DitherMethod; size: number; contrast: number; paper: string; ink: string },
) {
  const g = canvas.getContext("2d"),
    k = Math.min(devicePixelRatio || 1, 2);
  const W = Math.round(canvas.clientWidth * k),
    H = Math.round(canvas.clientHeight * k);
  if (!g || !W || !H) return;
  const size = Math.max(1, o.size) * k,
    night = light(o.ink) > light(o.paper),
    read = (w: number, h: number) => shades(paint, w, h, o.contrast / 100);
  canvas.width = W;
  canvas.height = H;
  g.fillStyle = o.paper;
  g.fillRect(0, 0, W, H);
  g.fillStyle = o.ink;
  if (o.method === "scatter" || o.method === "grid") {
    const w = Math.ceil(W / size),
      h = Math.ceil(H / size),
      s = read(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        let lit = s[i] > (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
        if (o.method === "scatter") {
          /* Floyd and Steinberg: what this cell got wrong is shared out among the next ones */
          lit = s[i] > 0.5;
          const e = (s[i] - +lit) / 16;
          if (x + 1 < w) s[i + 1] += e * 7;
          if (y + 1 < h) {
            if (x) s[i + w - 1] += e * 3;
            s[i + w] += e * 5;
            if (x + 1 < w) s[i + w + 1] += e;
          }
        }
        if (lit === night) g.fillRect(Math.floor(x * size), Math.floor(y * size), Math.ceil(size), Math.ceil(size));
      }
  } else if (o.method === "dots") {
    const p = size * 2.1,
      cos = Math.cos(0.42),
      sin = Math.sin(0.42),
      w = Math.ceil((W / p) * 2),
      h = Math.ceil((H / p) * 2),
      s = read(w, h),
      R = Math.ceil(Math.hypot(W, H) / p / 2) + 1;
    const cell = (v: number, most: number) => Math.max(0, Math.min(most - 1, Math.floor((v / p) * 2)));
    g.beginPath();
    for (let v = -R; v <= R; v++)
      for (let u = -R; u <= R; u++) {
        const x = W / 2 + (u * cos - v * sin) * p,
          y = H / 2 + (u * sin + v * cos) * p;
        if (x < -p || y < -p || x > W + p || y > H + p) continue;
        const b = s[cell(y, h) * w + cell(x, w)],
          r = Math.sqrt(Math.max(0, Math.min(1, night ? b : 1 - b))) * p * 0.72;
        if (r > 0.3) {
          g.moveTo(x + r, y);
          g.arc(x, y, r, 0, Math.PI * 2);
        }
      }
    g.fill();
  } else {
    const fs = Math.max(7 * k, size * 2.3),
      cw = fs * 0.6,
      w = Math.ceil(W / cw),
      h = Math.ceil(H / fs),
      s = read(w, h);
    g.font = `700 ${fs}px Menlo, Consolas, monospace`;
    g.textBaseline = "top";
    g.textAlign = "left";
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const b = Math.max(0, Math.min(0.999, night ? s[y * w + x] : 1 - s[y * w + x]));
        g.fillText(MARKS[Math.floor(b * MARKS.length)], x * cw, y * fs);
      }
  }
}

export const METHODS: Record<DitherMethod, string> = { scatter: "Scatter", grid: "Woven", dots: "Print dots", type: "Typed" };

export const INKS: Record<string, [string, string]> = {
  Blueprint: BLUEPRINT,
  Poster: ["#ffd9b8", "#c22a1f"],
  Garden: ["#dff0c2", "#1d4a33"],
  Night: ["#141320", "#ffc94a"],
};

/** The sample picture: soft shading shows a dither off better than flat colour. */
export function pears(c: CanvasRenderingContext2D, w: number, h: number) {
  const k = Math.max(w / 600, h / 600);
  const fade = (l: CanvasGradient, ...stops: [number, string][]) => {
    stops.forEach(([p, color]) => l.addColorStop(p, color));
    return l;
  };
  const pear = (x: number, y: number, s: number, r: number, a: string, b: string) => {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.scale(s, s);
    c.fillStyle = fade(c.createRadialGradient(-38, -27.5, 4.75, 0, 20, 109), [0, a], [1, b]);
    c.fill(new Path2D("M0-112C38-112 34-52 62-14C104 44 66 104 0 104C-66 104-104 44-62-14C-34-52-38-112 0-112"));
    c.strokeStyle = "#111";
    c.lineWidth = 8;
    c.lineCap = "round";
    c.stroke(new Path2D("M0-108Q4-138 20-152"));
    c.restore();
  };
  c.save();
  c.translate(w / 2, h / 2);
  c.scale(k, k);
  c.translate(-300, -300);
  c.fillStyle = fade(c.createLinearGradient(-200, 0, 800, 420), [0, "#fff"], [1, "#777"]);
  c.fillRect(-400, -200, 1400, 1000);
  c.fillStyle = fade(c.createLinearGradient(0, 415, 0, 640), [0, "#8a8a8a"], [1, "#e8e8e8"]);
  c.fillRect(-400, 415, 1400, 500);
  c.save();
  c.translate(370, 500);
  c.scale(1, 0.17);
  c.fillStyle = fade(c.createRadialGradient(0, 0, 120, 0, 0, 262), [0, "#1119"], [1, "#1110"]);
  c.fillRect(-270, -270, 540, 540);
  c.restore();
  pear(215, 300, 0.98, -0.3, "#fff", "#555");
  pear(392, 296, 1, 0.36, "#ddd", "#2a2a2a");
  pear(300, 270, 1.12, 0.03, "#fff", "#3c3c3c");
  c.fillStyle = "#333";
  c.fill(new Path2D("M303 118C350 58 410 70 430 92C390 130 340 138 303 118"));
  c.fillStyle = fade(c.createLinearGradient(100, 0, 500, 0), [0, "#f4f4f4"], [0.35, "#bbb"], [1, "#1a1a1a"]);
  c.fill(new Path2D("M92 360C100 470 180 512 300 512C420 512 500 470 508 360Q300 420 92 360"));
  c.restore();
}
