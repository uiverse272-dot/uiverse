<script lang="ts">
  /**
   * Dither and halftone studio. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <DitherImage src="/hero.jpg" alt="Our workshop" method="dots" colors={["#ffd9b8", "#c22a1f"]} style={{ height: 420 }} />
   *   <DitherStudio />   the same picture with controls, for trying looks or letting people use their own photo
   *
   * Redraws any picture as dots, print screens or typed characters in two inks. Nothing is uploaded. A picture on another
   * site must allow CORS; if it can't be read, the plain picture is shown instead. Colours: any CSS colour except a `var()`.
   */
  import { BLUEPRINT, type Painter, print } from "./dither-studio";
  import type { DitherImageProps } from "./types";
  import "./dither-studio.css";

  let {
    src,
    alt,
    method = "scatter",
    size = 2,
    contrast = 108,
    colors = BLUEPRINT,
    onError,
    class: className = "",
    ...rest
  }: DitherImageProps = $props();

  let own = $state<HTMLCanvasElement>();
  let read = $state.raw<{ src: DitherImageProps["src"]; paint: Painter | null }>();
  const [paper, ink] = $derived(colors);
  const paint = $derived(typeof src === "function" ? src : read?.paint);
  const plain = $derived(typeof src === "string" && read?.src === src && !read.paint);

  $effect(() => {
    if (typeof src === "function") return;
    let gone = false;
    const img = new Image(),
      url = typeof src === "string" ? src : URL.createObjectURL(src);
    img.crossOrigin = "anonymous";
    img.src = url;
    img
      .decode()
      .then(() => {
        const { naturalWidth: iw, naturalHeight: ih } = img;
        if (!gone)
          read = {
            src,
            paint: (g, w, h) => {
              const k = Math.max(w / iw, h / ih);
              g.drawImage(img, (w - iw * k) / 2, (h - ih * k) / 2, iw * k, ih * k);
            },
          };
      })
      .catch(() => {
        if (gone) return;
        /* a file that isn't a picture leaves the last picture up; an address falls back to a plain img */
        if (typeof src === "string") read = { src, paint: null };
        onError?.();
      })
      .finally(() => {
        if (typeof src !== "string") URL.revokeObjectURL(url);
      });
    return () => {
      gone = true;
    };
  });

  $effect(() => {
    void [method, size, contrast, paper, ink, plain];
    const canvas = own;
    if (!canvas || !paint) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      print(canvas, paint, { method, size, contrast, paper, ink });
    };
    const later = () => {
      raf ||= requestAnimationFrame(draw);
    };
    const box = new ResizeObserver(later);
    box.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      box.disconnect();
    };
  });
</script>

<div class={`uv-dith ${className}`} {...rest}>
  {#if plain}<img src={src as string} {alt} />{:else}<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role --><canvas bind:this={own} role="img" aria-label={alt}></canvas>{/if}
</div>
