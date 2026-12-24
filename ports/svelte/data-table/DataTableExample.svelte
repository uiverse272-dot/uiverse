<script lang="ts">
  import { bind } from "./rich";
  import type { Column } from "./types";
  import DataTable from "./DataTable.svelte";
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

  let rows = $state.raw(customers);
  let gone = $state.raw<Customer[] | null>(null);
  const columns: Column<Customer>[] = [
    { key: "name", label: "Customer", value: (r) => r.name, render: (r) => bind(render, r) },
    { key: "status", label: "Status", value: (r) => r.status, render: (r) => bind(render2, r) },
    { key: "plan", label: "Plan", value: (r) => r.plan },
    { key: "seats", label: "Seats", value: (r) => r.seats, align: "end" },
    { key: "mrr", label: "MRR", value: (r) => r.mrr, render: (r) => `$${r.mrr}`, align: "end" },
  ];

  const toolbar = $derived(gone ? toolbar2 : null);
  const actions = $derived((ids: string[], clear: () => void) => bind(actions2, { ids, clear }));
</script>

{#snippet render(r: Customer)}<b style="font-weight: 500">{r.name}</b>{/snippet}

{#snippet render2(r: Customer)}<span style:color={tone[r.status]}>● {r.status}</span>{/snippet}

{#snippet toolbar2()}<button
    type="button"
    class="uv-table-btn"
    onclick={() => {
      rows = gone!;
      gone = null;
    }}
  >
    Undo delete
  </button>{/snippet}

{#snippet actions2({ ids, clear }: { ids: string[]; clear: () => void })}<button
    type="button"
    class="uv-table-btn"
    onclick={() => {
      gone = rows;
      rows = rows.filter((r: Customer) => !ids.includes(r.id));
      clear();
    }}
  >
    Delete
  </button>{/snippet}

<div
  style="max-width: 860px; border: 1px solid #e8e7e2; border-radius: 10px; overflow: hidden; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif"
>
  <DataTable label="Customers" {rows} getId={(r) => r.id} sort={{ key: "mrr", down: true }} {columns} {toolbar} {actions} />
</div>
