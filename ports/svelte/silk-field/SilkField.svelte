<script lang="ts">
  /**
   * Silk contour field. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <SilkField colors={["#52caff", "#b282ff", "#fa8bd8"]} height={65} style={{ minHeight: 480 }}>…</SilkField>
   *
   * A sheet of fine lines that flows and lifts toward the pointer. `speed={0}` holds it still. Colours can be any CSS
   * colour except a `var()`.
   */
  import { follow, IRIS, stage } from "./silk-field";
  import type { SilkFieldProps } from "./types";
  import "./silk-field.css";

  let { colors = IRIS, height = 65, lines = 88, speed = 1, class: className = "", children, ...rest }: SilkFieldProps = $props();

  let ref = $state<HTMLCanvasElement>();
  const clock = { current: 0 };
  let hand = { x: 0.53, y: 0.47 };
  const palette = $derived(colors.join("|"));

  $effect(() => {
    void speed;
    const canvas = ref,
      ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const inks = palette.split("|"),
      amp = Math.max(0, Math.min(100, height)) / 100,
      n = Math.max(2, Math.min(200, Math.round(lines)));
    let W = 0,
      H = 0,
      to = hand;

    const { wake, stop } = stage(
      canvas,
      clock,
      () => speed,
      (w, h, dpr) => {
        [W, H] = [w, h];
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const ink = ctx.createLinearGradient(0, 0, w, 0);
        inks.forEach((c, i) => ink.addColorStop(i / Math.max(1, inks.length - 1), c));
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.2;
      },
      (t, dt, still) => {
        const ease = still ? 1 : 1 - Math.pow(0.86, dt * 60),
          at = hand;
        hand = { x: at.x + (to.x - at.x) * ease, y: at.y + (to.y - at.y) * ease };
        const { x, y } = hand;
        ctx.clearRect(0, 0, W, H);
        for (let j = 0; j < n; j++) {
          const v = j / (n - 1);
          ctx.globalAlpha = 0.28 + 0.6 * Math.sin(v * Math.PI);
          ctx.beginPath();
          for (let i = 0; i <= 160; i++) {
            const u = i / 160,
              d = u - x;
            const wave = Math.sin(u * 7 + v * 4 + t * 0.7) * 0.21 + Math.cos(u * 4 - v * 3 + t * 0.38) * 0.15;
            ctx.lineTo(u * W, H * (0.24 + v * 0.46 + amp * wave + (y - 0.5) * Math.exp(-d * d * 14)));
          }
          ctx.stroke();
        }
      },
    );
    const unfollow = follow(canvas, (p) => {
      if (p) {
        to = { x: p.x / W, y: p.y / H };
        wake();
      }
    });
    return () => {
      stop();
      unfollow();
    };
  });
</script>

<div class={`uv-silk ${className}`} {...rest}>
  <canvas bind:this={ref} aria-hidden="true"></canvas>
  <div class="uv-silk-in">{@render children?.()}</div>
</div>
