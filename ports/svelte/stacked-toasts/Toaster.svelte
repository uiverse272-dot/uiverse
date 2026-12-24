<script lang="ts">
  /**
   * Stacked toasts. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <Toaster />                                  once, near the root of your app
   *   toast("Payment received", { text: "From Najd Studio", kind: "success" })     from anywhere
   *
   * New ones push the old back into a deck; hover or focus fans it out and stops the clock. `action`
   * adds a button, such as Undo.
   */
  import { onMount } from "svelte";
  import { list, NONE, subscribe } from "./stacked-toasts";
  import Item from "./Item.svelte";
  import "./stacked-toasts.css";

  let { label = "Notifications" }: { label?: string } = $props();

  let toasts = $state.raw(NONE);
  onMount(() => {
    const read = () => (toasts = list);
    read();
    return subscribe(read);
  });
  let open = $state(false);
  let ol = $state<HTMLOListElement>();
  const live = $derived(toasts.filter((t) => !t.out));

  /* where each one goes when the deck fans out depends on how tall the ones below it are */
  $effect(() => {
    void toasts;
    let y = 0;
    for (const li of ol!.querySelectorAll<HTMLElement>("li:not([data-out])")) {
      li.style.setProperty("--y", String(y));
      y += li.offsetHeight + 10;
    }
    ol!.style.setProperty("--all", `${y}px`);
  });

  /* a toast that goes away under the pointer or with the focus sends no "left" event: look for ourselves, or the clock stays stopped */
  $effect(() => {
    void toasts;
    if (!open) return;
    const check = () => {
      const el = ol;
      if (el && !el.contains(document.activeElement) && !(el.matches(":hover") && matchMedia("(hover: hover)").matches)) open = false;
    };
    const timer = setTimeout(check, 150);
    document.addEventListener("pointermove", check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointermove", check);
    };
  });
</script>

<ol
  bind:this={ol}
  class="uv-toasts"
  role="status"
  aria-label={label}
  data-open={(open && live.length > 0) || undefined}
  onpointerenter={() => (open = true)}
  onpointerleave={() => (open = false)}
  onfocusin={() => (open = true)}
  onfocusout={(e) => !e.currentTarget.contains(e.relatedTarget as Element | null) && (open = e.currentTarget.matches(":hover"))}
>
  {#each toasts as t (t.id)}{const i = $derived(live.indexOf(t))}<Item toast={t} index={Math.max(0, i)} still={open} />{/each}
</ol>
