<script setup lang="ts">
import Art from "./Art.vue";
import Drift from "./Drift.vue";
import Layer from "./Layer.vue";
import "./empty-states.css";

/** A page whose upload broke off. `busy` mends the bar while it tries again. */
const { busy = undefined } = defineProps<{ busy?: boolean }>();
</script>

<template>
  <Art :on="busy"
    ><Layer :by="0.15"
      ><rect class="uv-empty-s" x="56" y="146" width="128" height="6" rx="3" /><g class="uv-empty-sparks"
        ><path d="M58 149h78" style="stroke: var(--_a); stroke-width: 4" /><path d="M137 142l4 4-4 4 4 4" /></g></Layer
    ><Layer :by="0.4"
      ><path class="uv-empty-p" d="M82 26h50l22 22v84H82z" /><path class="uv-empty-s" d="M132 26v22h22" /><path
        class="uv-empty-t"
        d="M96 64h40M96 78h44M96 92h30" /></Layer
    ><Layer :by="1"
      ><circle class="uv-empty-p" cx="156" cy="116" r="20" /><Drift :y="-3" :seconds="1.1"
        ><path d="M156 126v-12M148.5 115.5 156 108l7.5 7.5" /></Drift></Layer
  ></Art>
</template>
