<script lang="ts">
  import { onMount } from "svelte";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import type { ButtonProps } from "./types";
  import Button from "./Button.svelte";
  import "./button-kit.css";

  /** Runs `onAction`, shows `pending` until its promise settles, then `done` for a moment. */
  let {
    onAction,
    pending,
    done,
    children,
    class: className = "",
    ...props
  }: Omit<ButtonProps, "onClick" | "icon"> & { onAction: () => Promise<unknown>; pending: Rich; done: Rich } = $props();

  let mode = $state<"idle" | "busy" | "done">("idle");
  let timer: ReturnType<typeof setTimeout> | undefined;
  onMount(() => () => clearTimeout(timer));

  async function run() {
    if (mode !== "idle") return;
    mode = "busy";
    try {
      await onAction();
      mode = "done";
      timer = setTimeout(() => (mode = "idle"), 1600);
    } catch (error) {
      mode = "idle";
      throw error;
    }
  }
  const at = (s: "idle" | "busy" | "done") => ({ "data-on": mode === s || undefined, "aria-hidden": mode !== s });
</script>

<Button class={`uv-btn-async ${className}`} onclick={run} aria-busy={mode === "busy"} aria-live="polite" {...props}>
  <span {...at("idle")}>{@render children?.()}</span><span {...at("busy")}><i class="uv-btn-spin"></i><RichText of={pending} /></span><span
    {...at("done")}
  >
    <svg viewBox="0 0 24 24"><path d="m5 13 4 4L19 7" /></svg><RichText of={done} />
  </span>
</Button>
