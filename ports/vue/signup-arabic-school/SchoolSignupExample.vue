<script setup lang="ts">
import { h } from "vue";
import Art from "./Art.vue";
import SchoolSignup from "./SchoolSignup.vue";
import "./signup-arabic-school.css";

const roles = [
  {
    name: "طالب",
    art: () =>
      h(Art, null, () => [
        h("path", { d: "M22 72V34c0-14 8-22 20-22s20 8 20 22v38z", fill: "#e4572e" }),
        h("path", { d: "M30 22c0-10 24-10 24 0v4H30z", fill: "none", stroke: "#a8361a", "stroke-width": "4" }),
        h("path", { d: "M28 46h28v18H28z", fill: "#f7b538" }),
        h("path", { d: "M28 52h28", stroke: "#a8361a", "stroke-width": "3" }),
      ]),
  },
  {
    name: "ولي أمر",
    art: () =>
      h(Art, null, () => [
        h("path", { d: "M10 34L42 8l32 26v38H10z", fill: "#f7b538" }),
        h("path", {
          d: "M4 36L42 6l38 30",
          fill: "none",
          stroke: "#a8361a",
          "stroke-width": "6",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        }),
        h("path", { d: "M42 62c-22-14-12-26-4-24 2 0 4 2 4 4 0-2 2-4 4-4 8-2 18 10-4 24z", fill: "#e4572e" }),
      ]),
  },
  {
    name: "معلّم",
    art: () =>
      h(Art, null, () => [
        h("path", { d: "M6 10h72v44H6z", fill: "#1f6b4a" }),
        h("path", { d: "M6 10h72v44H6z", fill: "none", stroke: "#a8682f", "stroke-width": "5" }),
        h("path", {
          d: "M18 40l10-18 10 18m-16-6h12M50 24h16M50 33h16M50 42h10",
          fill: "none",
          stroke: "#fff",
          "stroke-width": "3",
          "stroke-linecap": "round",
        }),
        h("path", { d: "M20 72l6-16M64 72l-6-16", stroke: "#a8682f", "stroke-width": "5" }),
      ]),
  },
];
</script>

<template>
  <SchoolSignup
    title="ابدأ الفصل الدراسي معنا"
    intro="حساب واحد للحصص والواجبات والرسائل بين البيت والمدرسة."
    :roles="roles"
    :countries="[
      { name: 'مصر', code: '+20', length: 10 },
      { name: 'السعودية', code: '+966', length: 9 },
      { name: 'الإمارات', code: '+971', length: 9 },
      { name: 'الأردن', code: '+962', length: 9 },
    ]"
    @join="({ name }) => `أهلًا بك يا ${name}، وصلتك رسالة بالخطوة التالية.`"
  />
</template>
