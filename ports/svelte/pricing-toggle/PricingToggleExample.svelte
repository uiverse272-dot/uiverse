<script lang="ts">
  import Pricing from "./Pricing.svelte";
  import "./pricing-toggle.css";
</script>

{#snippet buy(label: string, main = false)}<button
    type="button"
    style="width: 100%; height: 42px; border: 1px solid #3f3f46; border-radius: 10px; font: inherit; font-weight: 600; cursor: pointer"
    style:background={main ? "#a78bfa" : "none"}
    style:color={main ? "#160c2e" : "#f4f4f5"}
  >
    {label}
  </button>{/snippet}

{#snippet action()}{@render buy("Choose Starter")}{/snippet}

{#snippet action2()}{@render buy("Choose Pro", true)}{/snippet}

<div
  style="max-width: 700px; padding: 28px 24px; border-radius: 18px; background: #0b0b0f; font-family: ui-sans-serif, system-ui, 'Segoe UI', sans-serif"
>
  <Pricing
    saving="−20%"
    plans={[
      { name: "Starter", monthly: 12, yearly: 9.6, features: ["3 projects", "Basic analytics", "Email support"], action: action },
      {
        name: "Pro",
        monthly: 29,
        yearly: 23.2,
        badge: "Popular",
        features: ["Unlimited projects", "Advanced analytics", "Priority support"],
        action: action2,
      },
    ]}
  />
</div>
