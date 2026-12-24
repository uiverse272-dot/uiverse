<script setup lang="ts">
import { type Price } from "./pricing-arabic-gym";
import GymPricing from "./GymPricing.vue";
import "./pricing-arabic-gym.css";

const price = (total: string, note: string): Price => ({ total, note });
const go = { label: "اشترك", href: "#top" };
</script>

<template>
  <GymPricing
    title="اختر وزنك"
    :terms="['شهر', '٣ أشهر', 'سنة']"
    :plans="[
      {
        name: 'الصباح',
        text: 'الصالة من السادسة حتى الثانية ظهرًا، كل أيام الأسبوع.',
        action: go,
        prices: [price('٤٠٠ جنيه', 'كل شهر'), price('١٠٥٠ جنيهًا', '٣٥٠ في الشهر'), price('٣٦٠٠ جنيه', '٣٠٠ في الشهر')],
      },
      {
        name: 'اليوم كله',
        text: 'الصالة في أي وقت، وحصتان جماعيتان كل أسبوع.',
        action: go,
        pick: true,
        prices: [price('٧٠٠ جنيه', 'كل شهر'), price('١٨٠٠ جنيه', '٦٠٠ في الشهر'), price('٦٠٠٠ جنيه', '٥٠٠ في الشهر')],
      },
      {
        name: 'مع مدرّب',
        text: 'كل ما سبق، وثماني جلسات مع مدرّب يتابع برنامجك وغذاءك.',
        action: go,
        prices: [price('٢٢٠٠ جنيه', 'كل شهر'), price('٦٠٠٠ جنيه', '٢٠٠٠ في الشهر'), price('٢١٦٠٠ جنيه', '١٨٠٠ في الشهر')],
      },
    ]"
  />
</template>
