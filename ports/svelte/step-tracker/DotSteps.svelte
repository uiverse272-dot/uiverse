<script lang="ts">
  import { stateOf } from "./step-tracker";
  import "./step-tracker.css";

  let { steps, at, onChange }: { steps: number; at: number; onChange: (at: number) => void } = $props();
</script>

<div class="uv-steps uv-steps-dots" role="group" aria-label="Progress">
  {#each { length: steps } as _, i}<button
      type="button"
      data-state={stateOf(i, at)}
      aria-label={`Step ${i + 1} of ${steps}`}
      aria-current={i === at ? "step" : undefined}
      onclick={() => onChange(i)}
    ></button>{/each}
</div>
