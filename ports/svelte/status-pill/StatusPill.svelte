<script lang="ts">
  /**
   * Status pill that changes shape. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <StatusPill activity={{ id: "timer", label: "Pasta timer", small: "4:32", big: timerFace }} {open} onOpenChange={(v) => (open = v)} />
   *
   * One pill for whatever is happening now; `activity={null}` is the empty pill. It measures what you put in it,
   * so the spring always lands on the right size. A press opens it; Escape or a press outside folds it away. Wrap it in something
   * `position: fixed` to float it over the page. `label` is read out when the activity changes.
   */
  import RichText from "./RichText.svelte";
  import type { PillActivity } from "./types";
  import { left } from "./left";
  import "./status-pill.css";

  let { activity, open, onOpenChange }: { activity: PillActivity | null; open: boolean; onOpenChange: (open: boolean) => void } = $props();

  let body = $state<HTMLDivElement>();
  let face = $state<HTMLDivElement>();
  let inside = false;
  const wide = $derived(open && !!activity?.big);
  const shape = $derived(`${activity?.id}-${wide}`);

  $effect(() => {
    void shape;
    const el = face!,
      pill = body!;
    const ro = new ResizeObserver(() => {
      pill.style.width = `${el.offsetWidth}px`;
      pill.style.height = `${el.offsetHeight}px`;
    });
    ro.observe(el);
    /* the button that was pressed may have left with the old face: keep the focus in the pill */
    if (inside && !pill.contains(document.activeElement)) (pill.querySelector<HTMLElement>(":scope > button") ?? pill).focus({ preventScroll: true });
    return () => ro.disconnect();
  });

  $effect(() => {
    void onOpenChange;
    if (!wide) return;
    const press = (e: PointerEvent) => {
      if (!body?.contains(e.target as Node)) onOpenChange(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) onOpenChange(false);
    };
    document.addEventListener("pointerdown", press);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("keydown", key);
    };
  });
</script>

<div class="uv-pill">
  <span class="uv-pill-sr" role="status">{activity?.label}</span>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    bind:this={body}
    class="uv-pill-body"
    role="group"
    aria-label="Current activity"
    tabindex={-1}
    data-wide={wide || undefined}
    onfocusin={() => {
      inside = true;
    }}
    onfocusout={(e) =>
      left(e, (e) => {
        inside = (e.currentTarget as HTMLDivElement).contains(e.relatedTarget as Element | null);
      })}
  >
    {#if activity?.big}<button type="button" aria-expanded={wide} aria-label={activity.label} onclick={() => onOpenChange(!wide)}
      ></button>{/if}{#key shape}<div bind:this={face} class="uv-pill-face">
        {#if wide}<RichText of={activity!.big} />{:else}<RichText of={activity?.small} />{/if}
      </div>{/key}
  </div>
</div>
