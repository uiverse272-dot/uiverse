<script setup lang="ts">
import ProductFooter from "./ProductFooter.vue";
import "./footer-product.css";

const links = (...labels: string[]) => labels.map((label) => ({ label, href: "#top" }));
</script>

<template>
  <ProductFooter
    name="Plinth"
    line="Collection records for museums too small to have a registrar."
    :status="{ label: 'Everything is running', href: '#top' }"
    note="© 2026 Plinth"
    :columns="[
      { title: 'Product', links: links('Object records', 'Loans in and out', 'Public catalogue', 'Pricing') },
      { title: 'Help', links: links('Moving from spreadsheets', 'Guides', 'Write to us') },
      { title: 'Company', links: links('About', 'Museums we work with', 'Jobs') },
    ]"
    :legal="links('Privacy', 'Terms', 'Accessibility')"
  />
</template>
