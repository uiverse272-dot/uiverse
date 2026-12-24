<script lang="ts">
  import { type Shared } from "./select-dropdown";
  import Picker from "./Picker.svelte";
  import "./select-dropdown.css";

  let {
    value,
    defaultValue = [],
    onChange,
    ...rest
  }: Shared & { value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void } = $props();
</script>

<Picker {...rest} multi {value} initial={defaultValue} onChange={(v) => onChange?.(v)} />
