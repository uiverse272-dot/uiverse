<script lang="ts">
  import ArabicAddressForm from "./ArabicAddressForm.svelte";
  import "./arabic-address.css";

  /* sample data: an invented customer. Replace the pause with your API */
</script>

<div style="max-width: 800px; padding: 24px; border-radius: 16px; background: #e5d3b3">
  <ArabicAddressForm
    start={{ country: "sa", name: "ليلى المنصوري", phone: "+966501234567", city: "الرياض", area: "النخيل", street: "شارع الورد", code: "RNKA2841" }}
    onSave={async (address) => {
      await new Promise((r) => setTimeout(r, 500));
      if (address.area === "خطأ") throw new Error("تعذّر الحفظ. حاول مرة أخرى.");
    }}
  />
</div>
