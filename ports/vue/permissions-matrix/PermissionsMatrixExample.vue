<script setup lang="ts">
import { shallowRef } from "vue";
import { type Action, type Area, type Granted } from "./permissions-matrix";
import PermissionsMatrix from "./PermissionsMatrix.vue";
import "./permissions-matrix.css";

/* an invented product with invented roles */
const actions: Action[] = [
  { id: "view", label: "View" },
  { id: "create", label: "Create", needs: ["view"] },
  { id: "edit", label: "Edit", needs: ["view"] },
  { id: "delete", label: "Delete", needs: ["edit"] },
  { id: "export", label: "Export", needs: ["view"] },
];
const areas: Area[] = [
  {
    id: "projects",
    name: "Projects",
    rows: [
      { id: "boards", name: "Boards", note: "Project boards and the cards on them" },
      { id: "milestones", name: "Milestones", note: "Dates, owners and sign-off" },
      { id: "templates", name: "Templates", note: "Starting points for new projects", without: ["export"] },
    ],
  },
  {
    id: "data",
    name: "Data",
    rows: [
      { id: "datasets", name: "Datasets", note: "Tables synced into the warehouse" },
      { id: "queries", name: "Saved queries", note: "Shared queries and their schedules" },
    ],
  },
  {
    id: "billing",
    name: "Billing",
    rows: [
      { id: "invoices", name: "Invoices", note: "Past and upcoming invoices", without: ["create", "delete"] },
      { id: "methods", name: "Payment methods", note: "Cards and bank mandates on file", without: ["export"] },
    ],
  },
];
const all = areas.flatMap((a) => a.rows).flatMap((r) => actions.filter((a) => !r.without?.includes(a.id)).map((a) => `${r.id}:${a.id}`));

const granted = shallowRef<Granted>({
  owner: all,
  admin: all.filter((k) => k !== "methods:delete"),
  analyst: [
    "boards:view",
    "boards:export",
    "milestones:view",
    "templates:view",
    "datasets:view",
    "queries:view",
    "queries:create",
    "queries:edit",
    "invoices:view",
  ],
  guest: ["boards:view", "milestones:view"],
});

const onSave = async (next: Granted) => {
  await new Promise((r: (value: unknown) => void) => setTimeout(r, 600));
  if (next.guest.some((k: string) => k.endsWith(":delete"))) throw new Error("Guests can’t be given Delete. Take it out and save again.");
  granted.value = next;
};
</script>

<template>
  <div style="font-family: system-ui, &quot;Segoe UI&quot;, Roboto, sans-serif">
    <PermissionsMatrix
      :actions="actions"
      :areas="areas"
      :value="granted"
      start-role="analyst"
      :roles="[
        {
          id: 'owner',
          name: 'Owner',
          members: 2,
          locked: true,
          note: 'Locked. Every permission stays on, so someone can always recover the workspace.',
        },
        { id: 'admin', name: 'Admin', members: 5, note: 'Runs the workspace day to day. Can’t remove a payment method.' },
        { id: 'analyst', name: 'Analyst', members: 14, note: 'Reads across the workspace and exports what they read.' },
        { id: 'guest', name: 'Guest', members: 27, note: 'Invited to look at specific boards.' },
      ]"
      @save="onSave"
    />
  </div>
</template>
