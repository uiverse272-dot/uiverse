<script setup lang="ts">
import { computed, h, shallowRef } from "vue";
import type { Column } from "./types";
import DataTable from "./DataTable.vue";
import "./data-table.css";

type Customer = { id: string; name: string; plan: string; status: "Active" | "Trial" | "Past due"; mrr: number; seats: number };
const names =
  "Alder & Finch,Bright Quay,Cobalt Yard,Dovetail Press,Ember Row,Fern Station,Gullwing,Hollow Oak,Inkwell Labs,Juniper Mill,Kestrel Bay,Lantern House,Moss & Tide,Northlight,Osprey Works,Pebble Court".split(
    ",",
  );
const customers: Customer[] = names.map((name, i) => ({
  id: `c${i}`,
  name,
  plan: ["Starter", "Team", "Scale"][(i * 5) % 3],
  status: (["Active", "Active", "Trial", "Active", "Past due"] as const)[(i * 3) % 5],
  mrr: ((i * 137) % 23) * 40 + 29,
  seats: ((i * 7) % 19) + 1,
}));
const tone = { Active: "#17723f", Trial: "#2a56b8", "Past due": "#b3261e" };

const rows = shallowRef(customers);
const gone = shallowRef<Customer[] | null>(null);
const columns: Column<Customer>[] = [
  { key: "name", label: "Customer", value: (r) => r.name, render: (r) => () => h("b", { style: "font-weight: 500" }, [r.name]) },
  { key: "status", label: "Status", value: (r) => r.status, render: (r) => () => h("span", { style: { color: tone[r.status] } }, ["● ", r.status]) },
  { key: "plan", label: "Plan", value: (r) => r.plan },
  { key: "seats", label: "Seats", value: (r) => r.seats, align: "end" },
  { key: "mrr", label: "MRR", value: (r) => r.mrr, render: (r) => `$${r.mrr}`, align: "end" },
];

const toolbar = computed(() =>
  gone.value
    ? () =>
        h(
          "button",
          {
            type: "button",
            class: "uv-table-btn",
            onClick: () => {
              rows.value = gone.value!;
              gone.value = null;
            },
          },
          "Undo delete",
        )
    : null,
);
const actions = computed(
  () => (ids: string[], clear: () => void) => () =>
    h(
      "button",
      {
        type: "button",
        class: "uv-table-btn",
        onClick: () => {
          gone.value = rows.value;
          rows.value = rows.value.filter((r: Customer) => !ids.includes(r.id));
          clear();
        },
      },
      "Delete",
    ),
);
</script>

<template>
  <div
    style="
      max-width: 860px;
      border: 1px solid #e8e7e2;
      border-radius: 10px;
      overflow: hidden;
      font-family: &quot;Helvetica Neue&quot;, Helvetica, Arial, sans-serif;
    "
  >
    <DataTable
      label="Customers"
      :rows="rows"
      :get-id="(r) => r.id"
      :sort="{ key: 'mrr', down: true }"
      :columns="columns"
      :toolbar="toolbar"
      :actions="actions"
    />
  </div>
</template>
