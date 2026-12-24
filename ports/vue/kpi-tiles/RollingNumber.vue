<script setup lang="ts">
import { computed } from "vue";
import "./kpi-tiles.css";

/** Digits on wheels. Counted from the right, so 999 → 1,000 grows a digit instead of reshuffling. */
const { value, prefix = "", unit = "" } = defineProps<{ value: number; prefix?: string; unit?: string }>();

const text = computed(() => value.toLocaleString("en"));

const keyOf = (i: number) => text.value.length - i;
</script>

<template>
  <span class="uv-kpi-num"
    ><span class="uv-kpi-sr">{{ prefix }}{{ text }}{{ unit }}</span
    ><span v-if="prefix" aria-hidden="true">{{ prefix }}</span
    ><template v-for="(c, i) in [...text]" :key="keyOf(i)"
      ><span v-if="/\d/.test(c)" class="uv-kpi-dig" aria-hidden="true"
        ><i :style="{ transform: `translateY(${-c * 10}%)` }"
          ><b v-for="d in [...'0123456789']" :key="d">{{ d }}</b></i
        ></span
      ><span v-else aria-hidden="true">{{ c }}</span></template
    ><small v-if="unit" aria-hidden="true">{{ unit }}</small></span
  >
</template>
