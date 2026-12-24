<script setup lang="ts">
import { type Address } from "./arabic-address";
import ArabicAddressForm from "./ArabicAddressForm.vue";
import "./arabic-address.css";

/* sample data: an invented customer. Replace the pause with your API */
const onSave = async (address: Address) => {
  await new Promise((r: (value: unknown) => void) => setTimeout(r, 500));
  if (address.area === "خطأ") throw new Error("تعذّر الحفظ. حاول مرة أخرى.");
};
</script>

<template>
  <div style="max-width: 800px; padding: 24px; border-radius: 16px; background: #e5d3b3">
    <ArabicAddressForm
      :start="{
        country: 'sa',
        name: 'ليلى المنصوري',
        phone: '+966501234567',
        city: 'الرياض',
        area: 'النخيل',
        street: 'شارع الورد',
        code: 'RNKA2841',
      }"
      @save="onSave"
    />
  </div>
</template>
