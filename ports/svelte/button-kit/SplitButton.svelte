<script lang="ts">
  import { untrack } from "svelte";
  import Button from "./Button.svelte";
  import "./button-kit.css";

  /** A main action with its alternatives behind an arrow. Picking one makes it the main action. */
  let { options, label = "More options", onRun }: { options: string[]; label?: string; onRun?: (option: string) => void } = $props();

  let main = $state(untrack(() => options[0]));
  let open = $state(false);
  let root = $state<HTMLDivElement>();

  $effect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root?.contains(e.target as Node)) open = false;
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  });

  const close = () => {
    open = false;
    root?.querySelector<HTMLButtonElement>("[aria-haspopup]")?.focus();
  };
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="uv-btn-split" bind:this={root} onkeydown={(e) => e.key === "Escape" && open && close()}>
  <Button onclick={() => onRun?.(main)}>{main}</Button><Button
    icon
    aria-label={label}
    aria-haspopup="menu"
    aria-expanded={open}
    onclick={() => (open = !open)}
  >
    <svg viewBox="0 0 24 24"><path d="m7 10 5 5 5-5" /></svg>
  </Button>{#if open}<!-- svelte-ignore a11y_interactive_supports_focus --><div
      class="uv-btn-menu"
      role="menu"
      onkeydown={(e) => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const all = [...e.currentTarget.querySelectorAll("button")];
        const i = all.indexOf(document.activeElement as HTMLButtonElement);
        all[(i + step + all.length) % all.length].focus();
      }}
    >
      {#each options as o, i (o)}<button
          type="button"
          role="menuitem"
          {@attach (el) => {
            if (untrack(() => i === 0)) el.focus();
          }}
          onclick={() => {
            main = o;
            close();
          }}
        >
          {o}
        </button>{/each}
    </div>{/if}
</div>
