<script setup lang="ts">
import { h } from "vue";
import type { SidebarItem } from "./types";
import Icon from "./Icon.vue";
import WorkspaceSidebar from "./WorkspaceSidebar.vue";
import "./sidebar-workspace.css";

const item = (label: string, d: string, count?: number): SidebarItem => ({
  label,
  href: `#${label.toLowerCase().replaceAll(" ", "-")}`,
  icon: () => h(Icon, { d: d }),
  count,
});
</script>

<template>
  <div
    style="
      display: flex;
      height: 100vh;
      min-height: 480px;
      background: #fff;
      color: #23262d;
      font:
        15px/1.5 &quot;Avenir Next&quot;,
        Avenir,
        &quot;Segoe UI&quot;,
        system-ui,
        sans-serif;
    "
  >
    <WorkspaceSidebar
      name="Fieldwork"
      current="#orders"
      :user="{ name: 'Rana Aziz', note: 'Two farms' }"
      :groups="[
        {
          title: 'Today',
          items: [
            item('Overview', 'M4 11l8-7 8 7v9h-5v-6H9v6H4z'),
            item('Orders', 'M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0', 12),
            item('Deliveries', 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', 3),
          ],
        },
        {
          title: 'The farm',
          items: [
            item('Beds', 'M4 20V9M9 20V5M14 20v-9M19 20V7M3 20h18'),
            item('Harvest log', 'M6 3h9l4 4v14H6zM9 12h7M9 16h7'),
            item('Weather', 'M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1A4.5 4.5 0 0 1 17 18z'),
          ],
        },
        {
          title: 'Account',
          items: [
            item('People', 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3 20a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6 6 0 0 1 3 5.5'),
            item('Settings', 'M4 7h9M17 7h3M15 5v4M4 17h3M11 17h9M9 15v4'),
          ],
        },
      ]"
    />
    <main style="flex: 1; min-width: 0; padding: 32px">
      <h1 style="margin: 0; font-size: 26px; font-weight: 700; letter-spacing: -0.02em">Orders</h1>
      <p style="margin: 4px 0 24px; color: #6a6c73">12 to pack before Friday.</p>
      <div
        v-for="c in ['#f1efe8', '#f5f4ee', '#f8f7f3', '#fbfaf8']"
        :key="c"
        style="height: 72px; margin-bottom: 12px; border-radius: 12px"
        :style="{ background: c }"
      ></div>
    </main>
  </div>
</template>
