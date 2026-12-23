"use client";

/**
 * Dither and halftone studio. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <DitherImage src="/hero.jpg" alt="Our workshop" method="dots" colors={["#ffd9b8", "#c22a1f"]} style={{ height: 420 }} />
 *   <DitherStudio />   the same picture with controls, for trying looks or letting people use their own photo
 *
 * Redraws any picture as dots, print screens or typed characters in two inks. Nothing is uploaded. A picture on another
 * site must allow CORS; if it can't be read, the plain picture is shown instead. Colours: any CSS colour except a `var()`.
 */
import { useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties } from "react";

export type DitherMethod = "scatter" | "grid" | "dots" | "type";
/** Paints a picture of `w` by `h` into a canvas. */
export type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

export type DitherImageProps = Omit<ComponentProps<"div">, "children" | "onError"> & {
  /** A picture address, a file, or a function that paints one. Keep a function outside your component. */
  src: string | Blob | Painter;
  alt: string;
  method?: DitherMethod;
  /** Size of a dot in pixels, 2 to 14. */
  size?: number;
  /** 100 leaves the picture as it is. */
  contrast?: number;
  /** Paper, then ink. An ink lighter than its paper prints as a negative, so dark themes look right. */
  colors?: [string, string];
  /** The picture could not be read. */
  onError?: () => void;
};

const BLUEPRINT: [string, string] = ["#f3e9d2", "#1f3a5f"];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const MARKS = " .:-=+*oahkbdpqwm#MW8%B@";

/** Brightness from 0 to 1 for every cell. */
function shades(paint: Painter, w: number, h: number, contrast: number) {
  const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true })!;
  c.width = w;
  c.height = h;
  paint(g, w, h);
  const d = g.getImageData(0, 0, w, h).data, out = new Float32Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = ((d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255 - 0.5) * contrast + 0.5;
  return out;
}

const light = (color: string) => shades((g) => { g.fillStyle = color; g.fillRect(0, 0, 1, 1); }, 1, 1, 1)[0];

function print(canvas: HTMLCanvasElement, paint: Painter, o: { method: DitherMethod; size: number; contrast: number; paper: string; ink: string }) {
  const g = canvas.getContext("2d"), k = Math.min(devicePixelRatio || 1, 2);
  const W = Math.round(canvas.clientWidth * k), H = Math.round(canvas.clientHeight * k);
  if (!g || !W || !H) return;
  const size = Math.max(1, o.size) * k, night = light(o.ink) > light(o.paper), read = (w: number, h: number) => shades(paint, w, h, o.contrast / 100);
  canvas.width = W;
  canvas.height = H;
  g.fillStyle = o.paper;
  g.fillRect(0, 0, W, H);
  g.fillStyle = o.ink;
  if (o.method === "scatter" || o.method === "grid") {
    const w = Math.ceil(W / size), h = Math.ceil(H / size), s = read(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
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
    const p = size * 2.1, cos = Math.cos(0.42), sin = Math.sin(0.42), w = Math.ceil((W / p) * 2), h = Math.ceil((H / p) * 2), s = read(w, h), R = Math.ceil(Math.hypot(W, H) / p / 2) + 1;
    const cell = (v: number, most: number) => Math.max(0, Math.min(most - 1, Math.floor((v / p) * 2)));
    g.beginPath();
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) {
      const x = W / 2 + (u * cos - v * sin) * p, y = H / 2 + (u * sin + v * cos) * p;
      if (x < -p || y < -p || x > W + p || y > H + p) continue;
      const b = s[cell(y, h) * w + cell(x, w)], r = Math.sqrt(Math.max(0, Math.min(1, night ? b : 1 - b))) * p * 0.72;
      if (r > 0.3) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); }
    }
    g.fill();
  } else {
    const fs = Math.max(7 * k, size * 2.3), cw = fs * 0.6, w = Math.ceil(W / cw), h = Math.ceil(H / fs), s = read(w, h);
    g.font = `700 ${fs}px Menlo, Consolas, monospace`;
    g.textBaseline = "top";
    g.textAlign = "left";
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const b = Math.max(0, Math.min(0.999, night ? s[y * w + x] : 1 - s[y * w + x]));
      g.fillText(MARKS[Math.floor(b * MARKS.length)], x * cw, y * fs);
    }
  }
}

export function DitherImage({ src, alt, method = "scatter", size = 2, contrast = 108, colors = BLUEPRINT, onError, className = "", ...rest }: DitherImageProps) {
  const own = useRef<HTMLCanvasElement>(null), failed = useRef(onError);
  const [read, setRead] = useState<{ src: DitherImageProps["src"]; paint: Painter | null }>();
  const [paper, ink] = colors;
  const paint = typeof src === "function" ? src : read?.paint;
  const plain = typeof src === "string" && read?.src === src && !read.paint;

  useEffect(() => { failed.current = onError; });

  useEffect(() => {
    if (typeof src === "function") return;
    let gone = false;
    const img = new Image(), url = typeof src === "string" ? src : URL.createObjectURL(src);
    img.crossOrigin = "anonymous";
    img.src = url;
    img.decode().then(() => {
      const { naturalWidth: iw, naturalHeight: ih } = img;
      if (!gone) setRead({ src, paint: (g, w, h) => { const k = Math.max(w / iw, h / ih); g.drawImage(img, (w - iw * k) / 2, (h - ih * k) / 2, iw * k, ih * k); } });
    }).catch(() => {
      if (gone) return;
      /* a file that isn't a picture leaves the last picture up; an address falls back to a plain img */
      if (typeof src === "string") setRead({ src, paint: null });
      failed.current?.();
    }).finally(() => { if (typeof src !== "string") URL.revokeObjectURL(url); });
    return () => { gone = true; };
  }, [src]);

  useEffect(() => {
    const canvas = own.current;
    if (!canvas || !paint) return;
    let raf = 0;
    const draw = () => { raf = 0; print(canvas, paint, { method, size, contrast, paper, ink }); };
    const later = () => { raf ||= requestAnimationFrame(draw); };
    const box = new ResizeObserver(later);
    box.observe(canvas);
    return () => { cancelAnimationFrame(raf); box.disconnect(); };
  }, [paint, method, size, contrast, paper, ink, plain]);

  return (
    <div className={`uv-dith ${className}`} {...rest}>
      <style href="uv-dither-studio" precedence="medium">{css}</style>
      {plain ? <img src={src} alt={alt} /> : <canvas ref={own} role="img" aria-label={alt} />}
    </div>
  );
}

const METHODS: Record<DitherMethod, string> = { scatter: "Scatter", grid: "Woven", dots: "Print dots", type: "Typed" };
const INKS: Record<string, [string, string]> = { Blueprint: BLUEPRINT, Poster: ["#ffd9b8", "#c22a1f"], Garden: ["#dff0c2", "#1d4a33"], Night: ["#141320", "#ffc94a"] };

export type DitherStudioProps = Omit<ComponentProps<"div">, "children"> & {
  src?: DitherImageProps["src"];
  alt?: string;
  title?: string;
  inks?: Record<string, [string, string]>;
};

export function DitherStudio({ src = pears, alt = "Pears in a bowl", title = "Two inks", inks = INKS, className = "", style, ...rest }: DitherStudioProps) {
  const id = useId(), view = useRef<HTMLDivElement>(null);
  const [method, setMethod] = useState<DitherMethod>("scatter"), [size, setSize] = useState(2), [contrast, setContrast] = useState(108);
  const [name, setName] = useState(Object.keys(inks)[0]), [photo, setPhoto] = useState<File>(), [note, setNote] = useState("");
  const ink = inks[name] ?? Object.values(inks)[0];

  const save = () => view.current?.querySelector("canvas")?.toBlob((blob) => {
    if (!blob) return setNote("That didn't save");
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: "two-inks.png" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNote("Saved as two-inks.png");
  });

  return (
    <div className={`uv-dith-studio ${className}`} style={{ "--_paper": ink[0], "--_ink": ink[1], ...style } as CSSProperties} {...rest}>
      <div className="uv-dith-body">
      <DitherImage ref={view} src={photo ?? src} alt={photo ? "Your photo, redrawn in two inks" : `${alt}, redrawn in two inks`} method={method} size={size} contrast={contrast} colors={ink}
        onError={() => { setPhoto(undefined); setNote("Can't read that one"); }} />
      <div className="uv-dith-set">
        <h2>{title}</h2>
        <fieldset className="uv-dith-how">
          <legend>Method</legend>
          {(Object.keys(METHODS) as DitherMethod[]).map((m) => (
            <label key={m}><input type="radio" name={`${id}m`} checked={m === method} onChange={() => setMethod(m)} />{METHODS[m]}</label>
          ))}
        </fieldset>
        <fieldset className="uv-dith-dye">
          <legend>Inks</legend>
          {Object.entries(inks).map(([n, [p, i]]) => (
            <input key={n} type="radio" name={`${id}i`} aria-label={n} title={n} checked={n === name} onChange={() => setName(n)} style={{ "--_p": p, "--_i": i } as CSSProperties} />
          ))}
        </fieldset>
        <label>Size<input type="range" min={2} max={14} value={size} onChange={(e) => setSize(+e.target.value)} /></label>
        <label>Contrast<input type="range" min={50} max={220} value={contrast} onChange={(e) => setContrast(+e.target.value)} /></label>
        <div className="uv-dith-end">
          <label>Use a photo<input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setPhoto(f); setNote(""); } e.target.value = ""; }} /></label>
          <button type="button" onClick={save}>Save PNG</button>
          <p aria-live="polite">{note}</p>
        </div>
      </div>
      </div>
    </div>
  );
}

/** The sample picture: soft shading shows a dither off better than flat colour. */
function pears(c: CanvasRenderingContext2D, w: number, h: number) {
  const k = Math.max(w / 600, h / 600);
  const fade = (l: CanvasGradient, ...stops: [number, string][]) => { stops.forEach(([p, color]) => l.addColorStop(p, color)); return l; };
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

const css = `
.uv-dith { position: relative; min-block-size: 240px; overflow: hidden; }
.uv-dith > canvas, .uv-dith > img { position: absolute; inset: 0; display: block; inline-size: 100%; block-size: 100%; max-inline-size: none; object-fit: cover; }
.uv-dith-studio { container-type: inline-size; background: var(--_paper); color: var(--_ink); font: 600 15px/1.25 "Courier Prime", "American Typewriter", "Courier New", monospace; }
.uv-dith-studio, .uv-dith-studio * { box-sizing: border-box; }
.uv-dith-body > .uv-dith { block-size: 74cqi; }
.uv-dith-set { display: flex; flex-direction: column; gap: 14px; padding: 18px; border-block-start: 2px solid; }
.uv-dith-set h2 { margin: 0; font: inherit; font-size: 27px; line-height: 1; letter-spacing: -.04em; }
.uv-dith-set fieldset { margin: 0; padding: 0; border: 0; min-inline-size: 0; }
.uv-dith-set legend, .uv-dith-how input, .uv-dith-end input { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }
.uv-dith-how { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; }
.uv-dith-how label { position: relative; padding: 9px 10px; cursor: pointer; }
.uv-dith-how label:has(:checked) { background: var(--_ink); color: var(--_paper); }
.uv-dith-set label:has(:focus-visible) { outline: 2px solid; outline-offset: 2px; }
.uv-dith-dye { display: flex; flex-wrap: wrap; gap: 11px; }
.uv-dith-dye input { appearance: none; inline-size: 34px; block-size: 34px; margin: 0; border-radius: 50%; cursor: pointer; background: linear-gradient(135deg, var(--_p) 50%, var(--_i) 0); box-shadow: 0 0 0 2px var(--_ink); }
.uv-dith-dye input:checked { box-shadow: 0 0 0 3px var(--_paper), 0 0 0 6px var(--_ink); }
.uv-dith-dye input:focus-visible { outline: 2px solid; outline-offset: 8px; }
.uv-dith-set input[type="range"] { display: block; inline-size: 100%; block-size: 28px; margin: 0; accent-color: var(--_ink); }
.uv-dith-end { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-block-start: auto; }
.uv-dith-end > label, .uv-dith-end > button { position: relative; min-block-size: 44px; padding: 10px; border: 2px solid var(--_ink); border-radius: 0; background: none; color: inherit; font: inherit; text-align: center; cursor: pointer; }
.uv-dith-end > label:hover, .uv-dith-end > button:hover { background: var(--_ink); color: var(--_paper); }
.uv-dith-end > button:focus-visible { outline: 2px solid; outline-offset: 2px; }
.uv-dith-end > p { grid-column: 1 / -1; min-block-size: 1.25em; margin: 0; }
@container (min-width: 620px) {
  .uv-dith-body { display: grid; grid-template-columns: minmax(0, 1fr) 216px; min-block-size: 560px; }
  .uv-dith-body > .uv-dith { block-size: auto; }
  .uv-dith-set { padding: 24px 22px; border-block-start: 0; border-inline-start: 2px solid; }
  .uv-dith-how, .uv-dith-end { grid-template-columns: 1fr; }
}
`;

export default function DitherStudioExample() {
  return <DitherStudio />;
}
