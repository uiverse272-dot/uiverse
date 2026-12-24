<script setup lang="ts">
import Art from "./Art.vue";
import Drift from "./Drift.vue";
import Layer from "./Layer.vue";
import "./empty-states.css";

/** A plug out of its socket. `connected` pushes it in. */
const { connected = undefined } = defineProps<{ connected?: boolean }>();
</script>

<template>
  <Art :on="connected"
    ><path d="M34 140h70M114 140h92" /><Layer :by="0.7"
      ><g class="uv-empty-plug"
        ><Drift :y="connected ? 0 : -1" :turn="connected ? 0 : -3" :seconds="1.9" from="0 50%"
          ><path d="M20 124c26 0 30-30 62-30" /><rect class="uv-empty-a" x="82" y="80" width="34" height="28" rx="6" /><path
            d="M92 88v12M116 88h13M116 100h13" /></Drift></g></Layer
    ><Layer :by="0.6"><path class="uv-empty-sparks" d="M138 76l4 5M141 94h6M138 112l4-5" /></Layer
    ><Layer :by="0.25"
      ><rect class="uv-empty-p" x="154" y="62" width="52" height="64" rx="10" /><path
        class="uv-empty-s uv-empty-pins"
        d="M160 84h10v5h-10zM160 96h10v5h-10z" /><circle cx="192" cy="72" r="2.5" /><circle cx="192" cy="116" r="2.5" /></Layer
  ></Art>
</template>
