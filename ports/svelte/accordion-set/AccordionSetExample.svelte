<script lang="ts">
  import Accordion from "./Accordion.svelte";
  import BrewTimer from "./BrewTimer.svelte";
  import "./accordion-set.css";

  const sizes = [
    ["250 g", "about 14 cups", "$14"],
    ["500 g", "about 28 cups", "$26"],
    ["1 kg", "about 55 cups", "$48"],
  ];

  const items = [
    { title: "How to brew", content: content },
    {
      title: "Where it's from",
      content:
        "Forty small farms around one washing station, 1,900 metres up. Picked by hand from October to December, then dried on raised beds for three weeks.",
    },
    { title: "Sizes and prices", content: content2 },
    { title: "Keep it fresh", content: "Leave it in the bag, press the air out and keep it in a cupboard. Please don't put it in the fridge." },
  ];
</script>

{#snippet content()}18 g of coffee, 290 g of water just off the boil. Pour in three goes and stop when the timer does.<BrewTimer />{/snippet}

{#snippet content2()}<table style="width: 100%">
    <tbody>
      {#each sizes as r (r[0])}<tr>
          {#each r as c, i (c)}<td style="padding: 6px 0" style:text-align={i === 2 ? "end" : "start"}>{c}</td>{/each}
        </tr>{/each}
    </tbody>
  </table>{/snippet}

<div
  style="--uv-accent: #b0451c; max-width: 520px; padding: 24px 28px; border-radius: 4px; background: #f6eddc; color: #2b1a10; font: 16px/1.45 'Rockwell', 'Roboto Slab', Georgia, serif"
>
  <h2 style="margin: 0; font-size: 28px; font-weight: 700; line-height: 1.05">Dune No. 4</h2>
  <p style="margin: 6px 0 14px; color: #755c48">Dark roast. Date, cocoa, a little smoke.</p>
  <Accordion single defaultOpen={0} {items} />
</div>
