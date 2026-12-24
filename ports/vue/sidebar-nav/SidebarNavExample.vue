<script setup lang="ts">
import { computed, h, ref } from "vue";
import { type Status } from "./sidebar-nav";
import type { SidebarGroup, SidebarLink } from "./types";
import AppSidebar from "./AppSidebar.vue";
import Icon from "./Icon.vue";
import SidebarButton from "./SidebarButton.vue";
import "./sidebar-nav.css";

const doc = "M14 3.5H6v17h12V7.5zM14 3.5v4h4M9 12.5h6M9 16h4";
const spaces = [
  { id: "helm", name: "Helm Labs", color: "#f0b44c" },
  { id: "tide", name: "Tidewater Studio", color: "#7cc4a4" },
];

/* invented names and numbers */
const page = (label: string, d: string, count?: number): SidebarLink => ({
  label,
  count,
  href: `#${label.toLowerCase().replaceAll(" ", "-")}`,
  icon: () => h(Icon, { d: d }),
});
const project = (label: string, color: string): SidebarLink => ({
  ...page(label, ""),
  icon: () => h("span", { style: { width: "8px", height: "8px", borderRadius: "3px", background: color } }),
});
const items = [
  page("Home", "M4 10.5 12 4l8 6.5V20h-5v-6h-6v6H4z"),
  page("Inbox", "M3.5 13h5l1.5 2.5h4l1.5-2.5h5M6 5h12l2.5 8v6h-17v-6z", 4),
  page("My issues", "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z", 12),
  page("Roadmap", "M4 6h9M4 12h14M4 18h7M15 4v4M20 10v4M13 16v4"),
];
const groups: SidebarGroup[] = [
  {
    label: "Projects",
    icon: () => h(Icon, { d: "M3.5 6.5h6l2 2h9v10h-17z" }),
    items: [project("Atlas onboarding", "#4fb286"), project("Billing v2", "#f0b44c"), project("Mobile 3.0", "#6ea8fe")],
  },
  {
    label: "Favorites",
    icon: () => h(Icon, { d: "m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z" }),
    items: [page("Q3 planning", doc), page("Launch checklist", "m5 12.5 4.5 4.5L19 7.5")],
  },
];
const current = ref("#my-issues");
const space = ref("helm");
const status = ref<Status>("active");
const open = ref(false);
const title = computed(() => [...items, ...groups.flatMap((g) => g.items)].find((l) => l.href === current.value)!.label);
</script>

<template>
  <div
    style="
      display: flex;
      height: 600px;
      background: #f6f5f1;
      color: #1b1a17;
      font:
        13.5px/1.4 &quot;Helvetica Neue&quot;,
        system-ui,
        sans-serif;
    "
  >
    <AppSidebar
      :items="items"
      :groups="groups"
      :current="current"
      @navigate="
        (href, e) => {
          e.preventDefault();
          current = href;
        }
      "
      :workspaces="spaces"
      :workspace="space"
      @workspace-change="(next) => (space = next)"
      :user="{ name: 'Ilse Varga' }"
      :status="status"
      @status-change="(next) => (status = next)"
      :open="open"
      @open-change="(next) => (open = next)"
    />
    <main style="flex: 1; min-width: 0; padding: 28px">
      <SidebarButton @click="open = true" />
      <h1 style="margin: 0; font-size: 24px; font-weight: 650">{{ title }}</h1>
      <p style="margin: 4px 0 0; color: #67645c">{{ spaces.find((s) => s.id === space)!.name }}</p>
    </main>
  </div>
</template>
