<script lang="ts">
  /**
   * Stepper and progress tracker. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <Steps label="Checkout" steps={["Basket", "Address", "Payment"]} at={1} onChange={go} />
   *   <DotSteps steps={3} at={0} onChange={go} />
   *   <Timeline label="Delivery" events={[{ title: "Packed", note: "11:40 am" }]} at={0} />
   *
   * `at` counts from 0. Finished steps can be clicked to go back; pass `failed` for an error state.
   */
  import { stateOf } from "./step-tracker";
  import "./step-tracker.css";

  let { steps, at, onChange, failed, label }: { steps: string[]; at: number; onChange?: (at: number) => void; failed?: boolean; label: string } =
    $props();
</script>

<ol class="uv-steps uv-steps-row" aria-label={label}>
  {#each steps as s, i (s)}{const state = $derived(failed && i === at ? "bad" : stateOf(i, at))}
    <li data-state={state}>
      <button type="button" disabled={i > at || !onChange} aria-current={i === at ? "step" : undefined} onclick={() => onChange?.(i)}>
        <i aria-hidden="true">{state === "done" ? "✓" : state === "bad" ? "!" : i + 1}</i><span>{s}</span>
      </button>
    </li>{/each}
</ol>
