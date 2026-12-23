"use client";

/**
 * ASCII globe. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <AsciiGlobe label="A turning globe" />
 *
 * A lit sphere drawn as text, with drifting continents. Drag to spin it; it settles back to its own pace. It scales to
 * its container and takes its colours from `sea` and `land`. Pass your own `isLand` for a different world.
 */
import { useEffect, useRef, type ComponentProps, type CSSProperties } from "react";

export type AsciiGlobeProps = Omit<ComponentProps<"div">, "children"> & {
  /** What a screen reader hears. */
  label?: string;
  sea?: string;
  land?: string;
  /** Characters across, 24 to 120. More is finer and slower. */
  columns?: number;
  /** Radians per second. 0 stops the drift; dragging still works. */
  speed?: number;
  /** Whether a point is land. Latitude runs -π/2 to π/2, longitude goes round and round. Keep it outside your component. */
  isLand?: (latitude: number, longitude: number) => boolean;
};

const SHADE = ".,-~:;=!*#$@";
const LIGHT = [-0.552, 0.451, 0.702];
const islands = (lat: number, lon: number) =>
  Math.sin(lon * 3 + Math.sin(lat * 2.4) * 1.6) * Math.cos(lat * 2.2 - 0.4) + Math.sin(lon * 5.2 - lat * 1.7) * 0.45 > 0.42;

export function AsciiGlobe({ label = "A turning globe drawn in characters", sea = "#7dd3fc", land = "#a7f3d0", columns = 64, speed = 0.72, isLand = islands, className = "", style, ...rest }: AsciiGlobeProps) {
  const root = useRef<HTMLDivElement>(null), turn = useRef(0);
  const across = Math.max(24, Math.min(120, Math.round(columns)));

  useEffect(() => {
    const el = root.current;
    const [water, ground] = el ? el.querySelectorAll("pre") : [];
    if (!el || !water || !ground) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const down = Math.round(across * 0.72);
    let raf = 0, last = 0, seen = false, pace = speed, grab: { x: number; from: number; id: number } | null = null;

    const draw = () => {
      let a = "", b = "";
      for (let j = 0; j < down; j++) {
        for (let i = 0; i < across; i++) {
          const x = (i / across) * 2 - 1, y = (j / down) * 2 - 1, r = x * x + y * y;
          if (r > 1) { a += " "; b += " "; continue; }
          const z = Math.sqrt(1 - r), lit = Math.max(0, x * LIGHT[0] - y * LIGHT[1] + z * LIGHT[2]);
          const dry = isLand(Math.asin(-y), Math.atan2(x, z) + turn.current);
          const ch = SHADE[Math.min(SHADE.length - 1, Math.floor((dry ? 0.35 + lit * 0.65 : lit * 0.7) * SHADE.length))];
          a += dry ? " " : ch;
          b += dry ? ch : " ";
        }
        a += "\n";
        b += "\n";
      }
      water.textContent = a;
      ground.textContent = b;
    };
    const run = (now: number) => {
      const dt = last ? Math.min(0.05, Math.max(0, now - last) / 1000) : 0;
      last = now;
      if (!grab) { turn.current += pace * dt; pace += (speed - pace) * (1 - Math.pow(0.98, dt * 60)); }
      draw();
      const moving = !calm.matches && (speed !== 0 || Math.abs(pace) > 0.01);
      raf = seen && moving ? requestAnimationFrame(run) : 0;
    };
    const wake = () => { if (!raf && seen) { last = 0; raf = requestAnimationFrame(run); } };

    const press = (e: PointerEvent) => {
      if (e.button) return;
      grab = { x: e.clientX, from: turn.current, id: e.pointerId };
      pace = 0;
      el.setPointerCapture(e.pointerId);
    };
    let moved = 0;
    const drag = (e: PointerEvent) => {
      if (!grab || e.pointerId !== grab.id) return;
      const next = grab.from + (grab.x - e.clientX) * 0.012, dt = Math.max(0.008, (e.timeStamp - moved) / 1000);
      pace = Math.max(-12, Math.min(12, (next - turn.current) / dt));
      moved = e.timeStamp;
      turn.current = next;
      if (raf) return;
      if (calm.matches) draw(); else wake();
    };
    const drop = (e: PointerEvent) => {
      if (e.pointerId !== grab?.id) return;
      /* held still before letting go: no throw */
      if (e.timeStamp - moved > 80) pace = 0;
      grab = null;
      if (!calm.matches) wake();
    };

    const view = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake(); });
    draw();
    view.observe(el);
    calm.addEventListener("change", wake);
    el.addEventListener("pointerdown", press);
    el.addEventListener("pointermove", drag);
    el.addEventListener("pointerup", drop);
    el.addEventListener("pointercancel", drop);
    return () => {
      cancelAnimationFrame(raf);
      view.disconnect();
      calm.removeEventListener("change", wake);
      el.removeEventListener("pointerdown", press);
      el.removeEventListener("pointermove", drag);
      el.removeEventListener("pointerup", drop);
      el.removeEventListener("pointercancel", drop);
    };
  }, [across, speed, isLand]);

  return (
    <div ref={root} role="img" aria-label={label} className={`uv-aglb ${className}`} style={{ "--_n": across, "--_sea": sea, "--_land": land, ...style } as CSSProperties} {...rest}>
      <style href="uv-ascii-globe" precedence="medium">{css}</style>
      <div aria-hidden="true"><pre /><pre /></div>
    </div>
  );
}

/* a character is .72em wide with its spacing, so the font size follows from the room there is */
const css = `
.uv-aglb { container-type: inline-size; direction: ltr; inline-size: 100%; max-inline-size: 480px; margin-inline: auto; cursor: grab; user-select: none; -webkit-user-select: none; touch-action: pan-y; }
.uv-aglb:active { cursor: grabbing; }
.uv-aglb > div { display: grid; justify-content: center; overflow: hidden; font-size: calc(100cqi / var(--_n) / .75); }
.uv-aglb pre { grid-area: 1 / 1; margin: 0; padding: 0; border: 0; background: none; overflow: visible; color: var(--_sea);
  font: 1em/1 ui-monospace, "SF Mono", Menlo, Consolas, monospace; letter-spacing: .12em; white-space: pre; text-shadow: 0 0 .8em color-mix(in srgb, currentColor 45%, transparent); }
.uv-aglb pre + pre { color: var(--_land); text-shadow: 0 0 .8em color-mix(in srgb, currentColor 60%, transparent); }
.uv-aglb-demo { display: grid; gap: 24px; padding: 40px 20px 24px; background: #02040a; }
.uv-aglb-demo p { margin: 0; text-align: center; color: #7b8aa0; font: 500 11px ui-monospace, Menlo, monospace; letter-spacing: .3em; text-transform: uppercase; }
`;

export default function AsciiGlobeExample() {
  return <div className="uv-aglb-demo"><AsciiGlobe /><p>Drag to spin</p></div>;
}
