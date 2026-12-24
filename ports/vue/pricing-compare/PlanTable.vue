<script setup lang="ts">
/**
 * Plan comparison table. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <PlanTable title="Compare the plans" :plans="plans" :groups="[{ title: 'Storage', rows: [['Photos', '1,000', true, true]] }]" />
 *
 * A real table with the plan names stuck to the top. Where it's too narrow for every column, it
 * shows one plan at a time with a switch, in CSS alone. Cells are text, or true and false.
 * The prices in the example are samples: put yours in.
 */
import { computed, useId } from "vue";
import { type Cell, type Plan } from "./pricing-compare";
import Value from "./Value.vue";
import "./pricing-compare.css";

const { title, plans, groups } = defineProps<{
  title: string;
  plans: Plan[];
  groups: { title: string; rows: [label: string, ...cells: Cell[]][] }[];
}>();

const id = useId();
const start = computed(() =>
  Math.max(
    0,
    plans.findIndex((p) => p.pick),
  ),
);
const col = (i: number) => ({ "data-col": i, "data-pick": plans[i].pick ? "" : undefined });
</script>

<template>
  <section class="uv-pcmp">
    <div class="uv-pcmp-in">
      <h2>{{ title }}</h2>
      <fieldset>
        <legend>Plan to show</legend>
        <label v-for="(p, i) in plans" :key="p.name"
          ><input type="radio" :name="id" :value="i" :defaultChecked.prop="i === start" />{{ p.name }}</label
        >
      </fieldset>
      <table>
        <thead>
          <tr>
            <td></td>
            <th v-for="(p, i) in plans" :key="p.name" scope="col" v-bind="col(i)">
              <b>{{ p.name }}</b
              ><span>{{ p.price }}</span
              ><a :href="p.action.href">{{ p.action.label }}</a>
            </th>
          </tr>
        </thead>
        <tbody>
          <template v-for="g in groups" :key="g.title"
            ><tr>
              <th :colspan="plans.length + 1" scope="colgroup">{{ g.title }}</th>
            </tr>
            <tr v-for="[label, ...cells] in g.rows" :key="label">
              <th scope="row">{{ label }}</th>
              <td v-for="(c, i) in cells" :key="i" v-bind="col(i)"><Value :value="c" /></td></tr
          ></template>
        </tbody>
      </table>
    </div>
  </section>
</template>
