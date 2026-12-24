<script setup lang="ts">
import { ref, shallowRef } from "vue";
import { type SelectOption } from "./select-dropdown";
import ActionMenu from "./ActionMenu.vue";
import MultiSelect from "./MultiSelect.vue";
import Select from "./Select.vue";
import "./select-dropdown.css";

/* sample data: the people, suppliers and distances are invented */
const options = (rows: [label: string, note?: string, group?: string][]): SelectOption[] =>
  rows.map(([label, note, group]) => ({ value: label, label, note, group, disabled: /leave|stocked/.test(note ?? "") }));
const people = options([
  ["Adaeze Okonkwo", "Site manager"],
  ["Bram de Vries", "Formwork foreman"],
  ["Dilnoza Karimova", "Site engineer"],
  ["Emeka Obi", "Concrete foreman"],
  ["Farida Haidari", "QA inspector"],
  ["Joaquín Ruiz", "On leave until 18 Nov"],
]);
const mixes = options([
  ["C25/30", "Footings and blinding", "Structural"],
  ["C32/40", "Slabs and columns", "Structural"],
  ["Fair-faced C32/40", "Exposed soffits", "Architectural"],
  ["Pigmented charcoal", "Stair cores", "Architectural"],
  ["Low-heat C28/35", "Not stocked this week", "Specialty"],
  ["Self-compacting C35/45", "Congested reinforcement", "Specialty"],
]);
const trades = options([
  ["Carpenters, formwork"],
  ["Steel fixers"],
  ["Concrete finishers"],
  ["Pump operator"],
  ["Crane operator"],
  ["Scaffolders"],
  ["Setting-out surveyor"],
  ["Waterproofers"],
]);
const zones = options([["Level 2 slab, grid A–D"], ["Level 3 slab, grid A–D"], ["Core walls, lift 4"], ["Basement ramp"]]);
const suppliers = [
  "Basalt",
  "Northbank",
  "Kilnworth",
  "Tidewater",
  "Greystone",
  "Hallam",
  "Marlow",
  "Riverside",
  "Sunda",
  "Fennick",
  "Corrib",
  "Ashby",
  "Copperfield",
  "Ironbridge",
  "Lakehead",
  "Yarra",
].map((name, i) => ({ value: name, label: `${name} Ready-Mix`, aside: `${(2.1 + i * 0.9).toFixed(1)} km` }));
/* stands in for your API. Search for "offline" to see it fail */
async function loadSuppliers(query: string, page: number) {
  await new Promise((r) => setTimeout(r, 500));
  if (query === "offline") throw new Error("Couldn't reach the supplier list.");
  const all = suppliers.filter((s) => s.label.toLowerCase().includes(query.toLowerCase()));
  return { items: all.slice(page * 8, page * 8 + 8), more: all.length > page * 8 + 8 };
}

const crew = shallowRef(trades.slice(0, 4).map((o) => o.value));
const phase = ref("Frame");
const notify = ref(true);
const said = ref("Draft");
const button = {
  height: "44px",
  padding: "0 16px",
  border: 0,
  borderRadius: "6px",
  background: "#151514",
  color: "#fff",
  font: "inherit",
  fontWeight: 500,
  cursor: "pointer",
};

const onSubmit = (e: SubmitEvent) => {
  e.preventDefault();
  const f = new FormData(e.currentTarget as HTMLFormElement);
  said.value = `Sent to ${f.get("supplier")}, ${f.get("zone")}, ${f.getAll("crew").length} trades${notify.value ? ", crew notified" : ""}`;
};
</script>

<template>
  <form
    @submit="onSubmit"
    style="
      max-width: 836px;
      padding: 24px;
      border-radius: 12px;
      background: #f6f6f3;
      color: #151514;
      font:
        14px/1.4 &quot;Helvetica Neue&quot;,
        Arial,
        system-ui,
        sans-serif;
    "
  >
    <div
      style="
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 20px;
        padding-bottom: 16px;
        border-bottom: 1px solid #e2e2dc;
      "
    >
      <b style="font-size: 18px; font-weight: 600">New pour request</b
      ><ActionMenu
        label="Actions"
        :items="[
          { label: 'Duplicate request', keys: '⌘D', onSelect: () => (said = 'Duplicated') },
          {
            label: 'Move to phase',
            items: ['Substructure', 'Frame', 'Envelope', 'Fit-out'].map((p) => ({
              label: p,
              radio: true,
              checked: p === phase,
              onSelect: () => {
                phase = p;
                said = `Moved to ${p}`;
              },
            })),
          },
          {
            label: 'Export',
            items: [
              { label: 'Pour sheet, PDF', onSelect: () => (said = 'Pour sheet exported') },
              '-',
              {
                label: 'Send to',
                items: [
                  { label: 'Site office printer', onSelect: () => (said = 'Sent to the printer') },
                  { label: 'Supplier by email', onSelect: () => (said = 'Emailed to the supplier') },
                ],
              },
            ],
          },
          '-',
          { label: 'Notify crew on submit', checked: notify, onSelect: () => (notify = !notify) },
          { label: 'Lock mix design', keys: 'QA only', disabled: true },
          '-',
          { label: 'Delete draft', danger: true, onSelect: () => (said = 'Draft deleted') },
        ]"
      />
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 20px 32px">
      <Select
        label="Site lead"
        name="lead"
        required
        :options="people"
        default-value="Emeka Obi"
        placeholder="Choose a person"
        hint="Signs the pour card on the day."
      /><Select
        label="Concrete mix"
        name="mix"
        :options="mixes"
        default-value="C32/40"
        hint="Grouped by use. Mixes out of stock are greyed."
      /><MultiSelect
        label="Crew trades"
        name="crew"
        :options="trades"
        search
        :value="crew"
        @change="(next) => (crew = next)"
        placeholder="Add trades"
        hint="Booked for the whole pour window."
      /><Select label="Supplier" name="supplier" required :load="loadSuppliers" placeholder="Find a supplier" hint="Nearest first." /><Select
        label="Pour zone"
        name="zone"
        required
        :options="zones"
        @create="(label) => ({ value: label, label })"
        placeholder="Choose or add a zone"
        hint="Not listed? Type it and choose Create."
      />
    </div>
    <div
      style="
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-top: 20px;
        padding-top: 16px;
        border-top: 1px solid #e2e2dc;
      "
    >
      <span role="status">{{ said }}</span
      ><button type="submit" :style="button">Submit request</button>
    </div>
  </form>
</template>
