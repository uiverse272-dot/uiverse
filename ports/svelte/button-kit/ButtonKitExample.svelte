<script lang="ts">
  import { toCss } from "./style";
  import AsyncButton from "./AsyncButton.svelte";
  import Button from "./Button.svelte";
  import ButtonGroup from "./ButtonGroup.svelte";
  import HoldButton from "./HoldButton.svelte";
  import SplitButton from "./SplitButton.svelte";
  import "./button-kit.css";

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  let view = $state("Day");
  let deleted = $state(false);
  const row = { display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" } as const;
</script>

<div
  style="display: grid; gap: 18px; padding: 28px; max-width: 700px; border-radius: 20px; background: #fbfcf9; color: #16211b; font: 14px/1.4 'Avenir Next', 'Segoe UI', system-ui, sans-serif"
>
  <div style={toCss(row)}>
    <Button>Publish</Button><Button variant="tint">Save draft</Button><Button variant="outline">Preview</Button><Button variant="ghost">
      Cancel
    </Button><Button variant="link">Learn more</Button>
  </div>
  <div style={toCss(row)}>
    <Button size="sm">Small</Button><Button>Medium</Button><Button size="lg">Large</Button><Button variant="outline" icon aria-label="Add">
      <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>
    </Button><Button disabled>Disabled</Button>
  </div>
  <div style={toCss(row)}>
    <AsyncButton onAction={() => wait(1400)} pending="Deploying" done="Live">Deploy</AsyncButton><HoldButton onConfirm={() => (deleted = !deleted)}>
      {deleted ? "Hold to restore" : "Hold to delete"}
    </HoldButton>
  </div>
  <div style={toCss(row)}>
    <SplitButton options={["Merge", "Squash and merge", "Rebase and merge"]} label="Merge options" /><ButtonGroup
      label="View"
      options={["Day", "Week", "Month"]}
      value={view}
      onChange={(next) => (view = next)}
    />
  </div>
</div>
