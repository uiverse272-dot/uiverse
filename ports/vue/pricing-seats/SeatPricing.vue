<script setup lang="ts">
/**
 * Price by the seat. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <SeatPricing title="Pay for the chairs you fill" :tiers="[{ upTo: 5, price: 0 }, { upTo: 25, price: 9 }]" />
 *
 * Drag the slider and the chairs fill. Each tier is charged at its own rate, like income tax, so
 * the bill never jumps when you add one more person. The working is shown under it.
 * The prices in the example are samples: put yours in.
 */
import { computed, ref, useId } from "vue";
import { bill, type Tier } from "./pricing-seats";
import "./pricing-seats.css";

const {
  title,
  tiers,
  action,
  start = 1,
} = defineProps<{
  title: string;
  /** in order; the last one sets the most you can pick */ tiers: Tier[];
  action: { label: string; href: string };
  start?: number;
}>();

const id = useId();
const seats = ref(start);
const max = computed(() => tiers.at(-1)!.upTo);
const lines = computed(() => bill(seats.value, tiers));
const total = computed(() => lines.value.reduce((n, l) => n + l.cost, 0));
</script>

<template>
  <section class="uv-pset">
    <div class="uv-pset-in">
      <h2>{{ title }}</h2>
      <div>
        <label :for="id"
          >People on your team<output :for="id">{{ seats }}</output></label
        ><input
          :id="id"
          type="range"
          :min="1"
          :max="max"
          :value="seats"
          :aria-valuetext="`${seats} ${seats === 1 ? 'person' : 'people'}, $${total} a month`"
          :style="{ '--_p': `${((seats - 1) / (max - 1)) * 100}%` }"
          @input="(e) => (seats = +(e.target as HTMLInputElement).value)"
        />
        <div class="uv-pset-hall" aria-hidden="true">
          <svg v-for="(_, i) in max" :key="i" viewBox="0 0 20 24" :data-on="i < seats ? '' : undefined">
            <path d="M4 0h12v11H4zM2 13h16v4H2zM3 17h3v7H3zM14 17h3v7h-3z" />
          </svg>
        </div>
      </div>
      <div class="uv-pset-bill">
        <b>${{ total }}</b>
        <p>a month, for {{ seats === 1 ? "just you" : `${seats} people` }}</p>
        <ul>
          <li v-for="l in lines" :key="l.from" :data-none="l.count ? undefined : ''">
            <span>{{ l.from > 1 ? `Seats ${l.from} to ${l.upTo}` : `First ${l.upTo}` }}, {{ l.price ? `$${l.price} each` : "free" }}</span
            ><span>${{ l.cost }}</span>
          </li>
        </ul>
        <a :href="action.href">{{ action.label }}</a>
      </div>
    </div>
  </section>
</template>
