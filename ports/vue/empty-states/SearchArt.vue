<script setup lang="ts">
import Art from "./Art.vue";
import Drift from "./Drift.vue";
import Ground from "./Ground.vue";
import Layer from "./Layer.vue";
import "./empty-states.css";

/** A lens over pages: nothing matched. */
</script>

<template>
  <Art
    ><Ground /><Layer :by="0.2"><rect class="uv-empty-s" x="54" y="54" width="104" height="74" rx="7" /></Layer
    ><Layer :by="0.45"
      ><rect class="uv-empty-p" x="68" y="40" width="108" height="76" rx="7" /><path class="uv-empty-t" d="M84 62h52M84 78h72M84 94h38" /></Layer
    ><Layer :by="1.3"
      ><Drift :x="-7" :y="-2" :turn="-3" :seconds="2.7"
        ><path d="M166 112l17 17" style="stroke-width: 13" /><path d="M166 112l17 17" style="stroke: var(--_a); stroke-width: 8" /><circle
          class="uv-empty-p"
          cx="148"
          cy="94"
          r="25"
          fill-opacity=".92" /><path class="uv-empty-d" d="M140 94h16" /><path d="M134 84a16 16 0 0 1 9-6" /></Drift></Layer
  ></Art>
</template>
