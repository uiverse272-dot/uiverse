<script setup lang="ts">
/**
 * Pricing toggle. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Pricing :plans="[{ name: 'Pro', monthly: 29, yearly: 23.2, features: ['Unlimited projects'] }]" />
 *
 * A sliding control, and prices that count to their new value instead of jumping. `yearly` is the
 * price per month when paid by the year. <CountTo> works on its own for any number.
 */
import { computed, ref, useId } from "vue";
import { RichText } from "./rich";
import type { Plan } from "./types";
import CountTo from "./CountTo.vue";
import "./pricing-toggle.css";

const {
  plans,
  currency = "USD",
  locale = "en-US",
  saving,
  words = {},
} = defineProps<{
  plans: Plan[];
  currency?: string;
  locale?: string;
  /** beside the yearly choice, such as "−20%" */ saving?: string;
  words?: { monthly?: string; yearly?: string; per?: string; billed?: string; period?: string };
}>();

const yearly = ref(false);
const name = useId();
const w = computed(() => ({ monthly: "Monthly", yearly: "Yearly", per: "/ month", billed: "billed yearly", period: "Billing period", ...words }));
/* whole prices stay whole; while counting towards 23.20 the cents show */
const money = (cents: boolean) => (v: number) =>
  new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 }).format(
    v,
  );

const priceOf = (p: Plan) => (yearly.value ? p.yearly : p.monthly);
</script>

<template>
  <div class="uv-price">
    <div class="uv-price-seg" role="radiogroup" :aria-label="w.period">
      <label><input type="radio" :name="name" :checked="!yearly" @change="yearly = false" />{{ w.monthly }}</label
      ><label
        ><input type="radio" :name="name" :checked="yearly" @change="yearly = true" />{{ w.yearly }}<small v-if="saving">{{ saving }}</small></label
      >
    </div>
    <div class="uv-price-plans">
      <section v-for="p in plans" :key="p.name" class="uv-price-plan" :aria-label="p.name" :data-badge="p.badge">
        <div>
          {{ p.name }}<small v-if="p.badge">{{ p.badge }}</small>
        </div>
        <div class="uv-price-num">
          <b><CountTo :value="priceOf(p)" :format="money(priceOf(p) % 1 !== 0)" /></b>{{ w.per }}
        </div>
        <p class="uv-price-note">
          <template v-if="yearly">{{ `${money((p.yearly * 12) % 1 !== 0)(p.yearly * 12)} ${w.billed}` }}</template>
        </p>
        <ul>
          <li v-for="f in p.features" :key="f">{{ f }}</li>
        </ul>
        <div v-if="p.action" class="uv-price-act"><RichText :of="p.action" /></div>
      </section>
    </div>
  </div>
</template>
