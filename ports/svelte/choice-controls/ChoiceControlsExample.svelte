<script lang="ts">
  import CheckboxTree from "./CheckboxTree.svelte";
  import RadioCards from "./RadioCards.svelte";
  import Segmented from "./Segmented.svelte";
  import Stepper from "./Stepper.svelte";
  import Switch from "./Switch.svelte";
  import "./choice-controls.css";

  const toppings = ["Soft egg", "Sesame", "Crispy onion", "Pickles", "Tofu"];

  let size = $state<"Small" | "Regular" | "To share">("Regular");
  let base = $state("Noodles");
  let picked = $state.raw(["Soft egg", "Sesame", "Pickles"]);
  let hot = $state(false);
  let bowls = $state(1);
</script>

<div
  style="display: grid; gap: 20px; max-width: 420px; padding: 24px; border-radius: 22px; background: #fff8f3; color: #33130b; font: 15px/1.35 'Trebuchet MS', 'Avenir Next', system-ui, sans-serif"
>
  <Segmented label="Size" options={["Small", "Regular", "To share"] as const} value={size} onChange={(next) => (size = next)} /><RadioCards
    label="Base"
    value={base}
    onChange={(next) => (base = next)}
    options={[
      { value: "Noodles", hint: "Hand cut" },
      { value: "Rice", hint: "Jasmine" },
      { value: "Greens", hint: "+1.50" },
    ]}
  /><CheckboxTree label="All toppings" options={toppings} value={picked} onChange={(next) => (picked = next)} /><Switch
    checked={hot}
    onChange={(next) => (hot = next)}
    hint={hot ? "Chilli oil and fresh bird's eye." : "Mild. No chilli oil."}
  >
    Extra hot
  </Switch><Stepper label="Bowls" value={bowls} onChange={(next) => (bowls = next)} min={1} max={9} />
</div>
