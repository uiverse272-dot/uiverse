<script lang="ts">
  import { track } from "./cursor-set";
  import type { AreaProps } from "./types";
  import "./cursor-set.css";

  /** Leaves a turning ribbon behind the pointer. */
  let {
    idle = false,
    colors = ["#fff0dc", "#ffb39a"],
    width = 24,
    children,
    class: className = "",
    ...rest
  }: AreaProps & { colors?: [string, string]; width?: number } = $props();

  let box = $state<HTMLDivElement>();
  let canvas = $state<HTMLCanvasElement>();
  const [front, back] = $derived(colors);
  $effect(() => {
    void [front, back, width];
    const el = box,
      cv = canvas,
      g = cv?.getContext("2d");
    if (!el || !cv || !g) return;
    const trail: [number, number][] = [];
    let n = 0;
    return track(el, idle, 0.24, ({ x, y, w, h, on }) => {
      const k = Math.min(devicePixelRatio || 1, 2),
        W = Math.round(w * k),
        H = Math.round(h * k);
      if (cv.width !== W || cv.height !== H) {
        cv.width = W;
        cv.height = H;
      }
      if (on) trail.push([x, y]);
      if (!on || trail.length > 74) trail.shift();
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, w, h);
      g.lineCap = "round";
      for (let i = 1; i < trail.length; i++) {
        const turn = Math.cos(i * 0.22 - n * 0.07);
        g.strokeStyle = turn > 0 ? front : back;
        g.lineWidth = Math.max(1.5, (width * i * Math.abs(turn)) / trail.length);
        g.beginPath();
        g.moveTo(...trail[i - 1]);
        g.lineTo(...trail[i]);
        g.stroke();
      }
      n++;
    });
  });
</script>

<div bind:this={box} class={`uv-cur uv-cur-ribbon ${className}`} {...rest}>
  <canvas bind:this={canvas} aria-hidden="true"></canvas>{@render children?.()}
</div>
