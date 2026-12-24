<script lang="ts">
  import { left } from "./left";
  import "./shop-filters.css";

  /** Typed freely, and used when you leave it or press Enter. */
  let { label, unit, value, onCommit }: { label: string; unit: string; value: number; onCommit: (n: number) => void } = $props();

  const id = $props.id();
  let draft = $state<string>();
  const commit = () => {
    const n = parseInt((draft ?? "").replace(/\D/g, ""), 10);
    draft = undefined;
    if (!Number.isNaN(n)) onCommit(n);
  };
</script>

<div>
  <label for={id}>{label}</label><span dir="ltr">
    {unit}<input
      {id}
      inputmode="numeric"
      autocomplete="off"
      value={draft ?? value}
      oninput={(e) => (draft = e.currentTarget.value)}
      onfocusout={(e) => left(e, commit)}
      onkeydown={(e) => {
        if (e.key === "Enter") commit();
      }}
    />
  </span>
</div>
