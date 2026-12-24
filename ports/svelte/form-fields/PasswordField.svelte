<script lang="ts">
  import { passwordStrength } from "./form-fields";
  import type { FieldProps } from "./types";
  import { toCss } from "./style";
  import Field from "./Field.svelte";
  import "./form-fields.css";

  /** A password field with a four-step strength meter. */
  let { min = 10, onChange, ...props }: Omit<FieldProps, "type" | "check" | "children"> & { min?: number } = $props();

  let score = $state(0);
  const colour = $derived(["", "#b3261e", "#b86a00", "#4c8a2c", "#17704a"][score]);
</script>

<Field
  type="password"
  autocomplete="new-password"
  hint={score ? `${["", "Weak", "Fair", "Good", "Strong"][score]} password.` : `At least ${min} characters.`}
  check={(v) => (v.length < min ? `${min - v.length} more character${min - v.length === 1 ? "" : "s"} to go.` : "")}
  onChange={(v) => {
    score = passwordStrength(v);
    onChange?.(v);
  }}
  {...props}
>
  <div class="uv-field-meter" aria-hidden="true">
    {#each [1, 2, 3, 4] as n (n)}<i style={toCss(n <= score ? { background: colour } : undefined)}></i>{/each}
  </div>
</Field>
