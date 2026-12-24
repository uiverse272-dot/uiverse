<script setup lang="ts">
/**
 * Rain on a window. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <RainWindow src="/street.jpg" :rain="60" :style="{ minHeight: 480 }"><SignInForm /></RainWindow>
 *
 * A steamed-up window with rain running down it. Drops bend what is behind them; drag to wipe the glass and watch it
 * mist over again. `src` is your own picture (another site's picture must allow CORS); without one it draws a street.
 * Change `breath` to steam it all up. One WebGL shader; where WebGL is off you get a dusk gradient.
 */
import { ref, useTemplateRef } from "vue";
import { blurred, GLASS, glCanvas, shader, sheet, stage, street } from "./rain-window";
import { useEffect } from "./effect";
import "./rain-window.css";

defineOptions({ inheritAttrs: false });
const {
  src,
  rain = 60,
  breath = 0,
  speed = 1,
} = defineProps<{
  src?: string;
  /** How hard it rains, 0 to 100. */
  rain?: number;
  /** Any new value breathes on the glass. */
  breath?: number;
  speed?: number;
}>();

const host = useTemplateRef<HTMLDivElement>("host");
const clock = { current: 20 };
let nudge: (() => void) | undefined;
let puff = 0;
let live = { rain, speed };
let breathed = breath;
const life = ref(0);

useEffect(() => {
  live = { rain, speed };
  nudge?.();
}, [() => rain, () => speed]);
useEffect(() => {
  if (breathed === breath) return;
  breathed = breath;
  puff = 24;
  nudge?.();
}, [() => breath]);

useEffect(() => {
  const el = host.value;
  if (!el) return;
  let halt = () => {};
  const { canvas, remove } = glCanvas(el, () => {
    halt();
    life.value = life.value + 1;
  });
  const paint = shader(canvas, GLASS);
  if (!paint) return remove();
  const [view, g] = sheet(1024, 768),
    [wipe, wg] = sheet(256, 192);
  let soft = wipe,
    fresh = true,
    owed = 1,
    dry = 0,
    W = 1,
    H = 1,
    from: number[] | null = null,
    gone = false,
    started = false;

  const picture = () => {
    soft = blurred(view);
    fresh = true;
  };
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

  const { wake, stop } = stage(
    canvas,
    clock,
    () => live.speed,
    (w, h) => {
      [W, H] = [w, h];
      owed = 1;
      if (started) return;
      started = true;
      /* one stroke is wiped already, so there is something to see */
      for (let i = 0; i <= 40; i++) rub(w * (0.14 + (i / 40) * 0.56), h * (0.5 - 0.13 * Math.sin((i / 40) * 5.4)));
      from = null;
    },
    (t, dt, still) => {
      owed += dt;
      if (!still && owed < 0.03) return;
      if (puff) {
        mist(still ? 1 : 0.3);
        puff = still ? 0 : puff - 1;
      }
      dry += owed;
      if (!still && dry > 0.6) {
        mist(0.06);
        dry = 0;
      }
      owed = 0;
      paint({ time: t, rain: live.rain / 100, wipe, ...(fresh ? { view, soft } : {}) });
      fresh = false;
    },
    1.5,
    1500,
  );
  nudge = wake;
  halt = stop;

  if (src) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;
    img
      .decode()
      .then(() => {
        if (gone) return;
        const k = Math.max(1024 / img.naturalWidth, 768 / img.naturalHeight),
          w = img.naturalWidth * k,
          h = img.naturalHeight * k;
        g.drawImage(img, (1024 - w) / 2, (768 - h) / 2, w, h);
        picture();
        wake();
      })
      .catch(() => {
        /* the street stays */
      });
  }

  const at = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    rub(e.clientX - r.left, e.clientY - r.top);
    wake();
  };
  const down = (e: PointerEvent) => {
    if (e.button) return;
    el.setPointerCapture(e.pointerId);
    from = null;
    at(e);
  };
  const move = (e: PointerEvent) => {
    if (el.hasPointerCapture(e.pointerId)) at(e);
  };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  return () => {
    gone = true;
    nudge = undefined;
    stop();
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", move);
    remove();
  };
}, [() => src, life]);
</script>

<template>
  <div class="uv-rain" v-bind="$attrs">
    <div ref="host" class="uv-rain-glass" aria-hidden="true"></div>
    <div class="uv-rain-in"><slot /></div>
  </div>
</template>
