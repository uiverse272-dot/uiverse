<script lang="ts">
  /**
   * Select and menu family. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <Select label="Site lead" name="lead" required options={[{ value: "4", label: "Emeka Obi", note: "Foreman" }]} />
   *
   * `Select` holds one value, `MultiSelect` a list; both take `value` + `onChange` or `defaultValue`,
   * and `name` submits them with the form around them. `load` fetches options page by page, `onCreate`
   * offers to add what was typed. `ActionMenu` is a button with nested menus. All of them open in the
   * browser's top layer, so nothing clips them, and flip at the window's edges.
   */
  import { type Shared } from "./select-dropdown";
  import Picker from "./Picker.svelte";
  import "./select-dropdown.css";

  let {
    value,
    defaultValue,
    onChange,
    ...rest
  }: Shared & { value?: string | null; defaultValue?: string; onChange?: (value: string | null) => void } = $props();

  const list = (v?: string | null) => (v ? [v] : []);
</script>

<Picker
  {...rest}
  multi={false}
  value={value === undefined ? undefined : list(value)}
  initial={list(defaultValue)}
  onChange={(v) => onChange?.(v[0] ?? null)}
/>
