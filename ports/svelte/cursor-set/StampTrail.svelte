<script lang="ts">
  import { track } from "./cursor-set";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import type { AreaProps } from "./types";
  import "./cursor-set.css";

  /** Prints a shape every few steps and lets the oldest fade. */
  let {
    idle = false,
    stamps,
    every = 48,
    keep = 9,
    children,
    class: className = "",
    ...rest
  }: AreaProps & { stamps?: Rich[]; every?: number; keep?: number } = $props();

  const STAMPS = [STAMPS2, STAMPS3, STAMPS4, STAMPS5];
  let box = $state<HTMLDivElement>();
  let prints = $state.raw<{ n: number; x: number; y: number }[]>([]);
  $effect(() => {
    void [every, keep];
    const el = box;
    if (!el) return;
    let px = -999,
      py = -999,
      n = 0;
    return track(el, idle, 0.5, ({ x, y, on }) => {
      if (!on || Math.hypot(x - px, y - py) < every) return;
      px = x;
      py = y;
      const print = { n: n++, x, y };
      /* one more than we keep stays a moment, on its way out */
      prints = [...prints.slice(-keep), print];
    });
  });
</script>

{#snippet pic(children: Rich)}<svg viewBox="0 0 54 54"><RichText of={children} /></svg>{/snippet}

{#snippet STAMPS2()}{#snippet children2()}<path d="M27 5l6 15 16 1-12 10 4 16-14-9-14 9 4-16L5 21l16-1z" fill="#e2472f" />{/snippet}{@render pic(
    children2,
  )}{/snippet}

{#snippet STAMPS3()}{#snippet children3()}<circle cx="27" cy="27" r="19" fill="#ffd24a" /><circle cx="20" cy="23" r="3" fill="#1b2f45" /><circle
      cx="34"
      cy="23"
      r="3"
      fill="#1b2f45"
    /><path d="M18 32q9 9 18 0" fill="none" stroke="#1b2f45" stroke-width="3" stroke-linecap="round" />{/snippet}{@render pic(children3)}{/snippet}

{#snippet STAMPS4()}{#snippet children4()}<path
      d="M27 47C4 31 8 11 20 11c5 0 7 5 7 5s2-5 7-5c12 0 16 20-7 36z"
      fill="#b23a78"
    />{/snippet}{@render pic(children4)}{/snippet}

{#snippet STAMPS5()}{#snippet children5()}<path d="M27 6c14 0 20 9 20 20H7C7 15 13 6 27 6zM22 26h10l-2 20h-6z" fill="#2f6f5e" /><circle
      cx="20"
      cy="17"
      r="3"
      fill="#fff"
    /><circle cx="33" cy="15" r="4" fill="#fff" />{/snippet}{@render pic(children5)}{/snippet}

<div bind:this={box} class={`uv-cur uv-cur-stamp ${className}`} {...rest}>
  {@render children?.()}{#each prints as p, i (p.n)}{const turn = $derived(((p.n * 47) % 60) - 30)}<span
      aria-hidden="true"
      data-bye={i < prints.length - keep || undefined}
      style:left={`${p.x}px`}
      style:top={`${p.y}px`}
      style:--_a={`${turn}deg`}
    >
      <RichText of={(stamps ?? STAMPS)[p.n % (stamps ?? STAMPS).length]} />
    </span>{/each}
</div>
