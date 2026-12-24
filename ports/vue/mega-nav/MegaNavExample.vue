<script setup lang="ts">
import { h } from "vue";
import type { MegaItem, MegaLink } from "./types";
import MegaNav from "./MegaNav.vue";
import "./mega-nav.css";

/* an invented shipping API */
const link = (label: string, note: string, d: string): MegaLink => ({
  label,
  note,
  href: `#${label.toLowerCase().replaceAll(" ", "-")}`,
  icon: () => h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, [h("path", { d: d })]),
});
const items: MegaItem[] = [
  {
    label: "Product",
    width: 728,
    columns: [
      {
        links: [
          link("Rates", "Compare every carrier in one call", "M12.6 3.5h7.9v7.9l-9 9-7.9-7.9zM16 8h.01"),
          link("Tracking", "One event format for all of them", "M12 20.5s6-5.4 6-10.25a6 6 0 1 0-12 0C6 15.1 12 20.5 12 20.5zM12 10.5h.01"),
        ],
      },
      {
        links: [
          link("Labels", "PDF, ZPL or PNG, ready to print", "M7 9V3.5h10V9M7 17H4.5V9h15v8H17M7 14h10v6.5H7z"),
          link("Returns", "Prepaid labels and QR drop-offs", "M9 13.5 4.5 9 9 4.5M4.5 9h10a5 5 0 0 1 0 10H11"),
        ],
      },
    ],
    aside: () =>
      h(
        "a",
        { href: "#carbon", style: "display: block; padding: 12px; border-radius: 10px; background: #f4f5f6; font-size: 13px; line-height: 18px" },
        [
          h(
            "svg",
            {
              viewBox: "0 8 208 84",
              "aria-hidden": "true",
              style: "width: 100%; height: auto; margin-bottom: 12px; border-radius: 6px; background: #fff",
            },
            [
              h("path", { d: "M24 80c26-4 30-40 62-42s38 30 64 24 30-34 38-40", "stroke-dasharray": "3 4" }),
              h("circle", { cx: "24", cy: "80", r: "4", fill: "#fff" }),
              h("circle", { cx: "188", cy: "22", r: "5", fill: "#ffcf1f" }),
            ],
          ),
          h("b", { style: "display: block; margin-bottom: 6px; font-size: 15px; font-weight: 600" }, "Carbon on every rate"),
          "Each quote carries its CO₂e estimate, so checkout can offer the lighter route.",
        ],
      ),
  },
  {
    label: "Solutions",
    width: 600,
    compact: true,
    columns: [
      {
        title: "By business",
        links: [
          link("Marketplaces", "Many sellers on one account", "M4.5 10.5v9h15v-9M3.5 5h17l-1 5.5h-15zM10 19.5v-5h4v5"),
          link(
            "Direct to consumer",
            "Branded tracking and easy returns",
            "M12 3.5 19.5 7.75v8.5L12 20.5l-7.5-4.25v-8.5zM4.5 7.75 12 12l7.5-4.25M12 12v8.5",
          ),
        ],
      },
      {
        title: "By team",
        links: [
          link("Engineering", "One integration instead of many", "m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13"),
          link("Finance", "Invoice audits and refunds", "M6 3.5h12v17l-3-2-3 2-3-2-3 2zM9.5 8.5h5M9.5 12.5h5"),
        ],
      },
    ],
  },
  {
    label: "Resources",
    width: 376,
    compact: true,
    columns: [
      {
        links: [
          link("Guides", "Playbooks for peak season", "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM15.5 8.5l-2 5-5 2 2-5z"),
          link("API reference", "Every endpoint, with examples", "M5 5.5a2 2 0 0 1 2-2h11.5v13H7a2 2 0 0 0-2 2zM5 18.5a2 2 0 0 0 2 2h11.5v-4"),
          link("Events", "Office hours on Thursdays", "M4.5 6h15v14h-15zM4.5 10h15M8.5 3.5v4M15.5 3.5v4"),
        ],
      },
    ],
  },
  { label: "Pricing", href: "#pricing" },
];
</script>

<template>
  <div style="min-height: 480px; background: #f4f5f6">
    <MegaNav
      home="#home"
      :items="items"
      :actions="[
        { label: 'Sign in', href: '#sign-in' },
        { label: 'Start building', href: '#start', primary: true },
      ]"
      ><template #brand
        ><svg viewBox="0 0 26 26" aria-hidden="true" style="width: 26px; height: 26px; stroke-width: 2.25">
          <rect width="26" height="26" rx="7" fill="#ffcf1f" stroke="none" />
          <path d="M9 19.5V7h5.25a3.75 3.75 0 0 1 0 7.5H9M18 19.5h.01" /></svg
        >Portage</template
      ></MegaNav
    >
  </div>
</template>
