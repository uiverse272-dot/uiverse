<script setup lang="ts">
/**
 * Gym membership prices, right to left. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <GymPricing title="…" :terms="['شهر', '٣ أشهر', 'سنة']" :plans="plans" />
 *
 * The bar gets a plate for every step up, so the plans compare at a glance. Switching the term is
 * radio buttons and CSS: every price is already on the page.
 * The prices in the example are samples: put yours in.
 */
import { useId } from "vue";
import { type Price } from "./pricing-arabic-gym";
import Barbell from "./Barbell.vue";
import "./pricing-arabic-gym.css";

const { title, terms, plans } = defineProps<{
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
}>();

const id = useId();
</script>

<template>
  <section class="uv-pgym" dir="rtl" lang="ar">
    <div class="uv-pgym-in">
      <div class="uv-pgym-top">
        <h2>{{ title }}</h2>
        <fieldset>
          <legend>مدة الاشتراك</legend>
          <label v-for="(t, i) in terms" :key="t"><input type="radio" :name="id" :value="i" :defaultChecked.prop="i === 0" />{{ t }}</label>
        </fieldset>
      </div>
      <article v-for="(p, i) in plans" :key="p.name" class="uv-pgym-plan" :data-pick="p.pick ? '' : undefined">
        <Barbell :plates="i + 1" />
        <div>
          <h3>{{ p.name }}</h3>
          <p>{{ p.text }}</p>
        </div>
        <div class="uv-pgym-cost">
          <p v-for="(x, n) in p.prices" :key="n">
            <b>{{ x.total }}</b
            ><small>{{ x.note }}</small>
          </p>
        </div>
        <a :href="p.action.href">{{ p.action.label }}</a>
      </article>
    </div>
  </section>
</template>
