<script lang="ts">
  import { onMount } from "svelte";
  import type { ButtonProps } from "./types";
  import Button from "./Button.svelte";
  import "./button-kit.css";

  /** Must be held, by pointer or with Space or Enter, for `ms` before it calls `onConfirm`. */
  let {
    onConfirm,
    ms = 900,
    children,
    class: className = "",
    style,
    ...props
  }: Omit<ButtonProps, "onClick" | "variant" | "icon"> & { onConfirm: () => void; ms?: number } = $props();

  let on = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onMount(() => () => clearTimeout(timer));
  const start = () => {
    if (on) return;
    on = true;
    timer = setTimeout(() => {
      on = false;
      onConfirm();
    }, ms);
  };
  const stop = () => {
    clearTimeout(timer);
    on = false;
  };
</script>

<Button
  variant="ghost"
  class={`uv-btn-hold ${className}`}
  style="--_ms: {`${ms}ms`}; {style ?? ''}"
  data-on={on || undefined}
  onpointerdown={start}
  onpointerup={stop}
  onpointerleave={stop}
  onpointercancel={stop}
  onfocusout={stop}
  onkeydown={(e) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      start();
    }
  }}
  onkeyup={stop}
  {...props}
>
  <span>{@render children?.()}</span>
</Button>
