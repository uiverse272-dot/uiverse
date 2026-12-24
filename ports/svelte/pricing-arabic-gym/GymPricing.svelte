<script lang="ts">
  /**
   * Gym membership prices, right to left. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <GymPricing title="…" terms={["شهر", "٣ أشهر", "سنة"]} {plans} />
   *
   * The bar gets a plate for every step up, so the plans compare at a glance. Switching the term is
   * radio buttons and CSS: every price is already on the page.
   * The prices in the example are samples: put yours in.
   */
  import { type Price } from "./pricing-arabic-gym";
  import Barbell from "./Barbell.svelte";
  import "./pricing-arabic-gym.css";

  let {
    title,
    terms,
    plans,
  }: {
    title: string;
    /** three lengths of membership */
    terms: [string, string, string];
    plans: {
      name: string;
      text: string;
      /** one for each term */ prices: [Price, Price, Price];
      action: { label: string; href: string };
      pick?: boolean;
    }[];
  } = $props();

  const id = $props.id();
</script>

<section class="uv-pgym" dir="rtl" lang="ar">
  <div class="uv-pgym-in">
    <div class="uv-pgym-top">
      <h2>{title}</h2>
      <fieldset>
        <legend>مدة الاشتراك</legend>{#each terms as t, i (t)}<label>
            <input type="radio" name={id} value={i} defaultChecked={i === 0} />{t}
          </label>{/each}
      </fieldset>
    </div>
    {#each plans as p, i (p.name)}<article class="uv-pgym-plan" data-pick={p.pick ? "" : undefined}>
        <Barbell plates={i + 1} />
        <div>
          <h3>{p.name}</h3>
          <p>{p.text}</p>
        </div>
        <div class="uv-pgym-cost">
          {#each p.prices as x, n}<p><b>{x.total}</b><small>{x.note}</small></p>{/each}
        </div>
        <a href={p.action.href}>{p.action.label}</a>
      </article>{/each}
  </div>
</section>
