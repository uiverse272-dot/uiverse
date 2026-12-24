<script setup lang="ts">
import Art from "./Art.vue";
import Drift from "./Drift.vue";
import Ground from "./Ground.vue";
import Layer from "./Layer.vue";
import "./empty-states.css";

/** A closed door and its key: you need to ask. */
</script>

<template>
  <Art
    ><Ground /><Layer :by="0.2"><path class="uv-empty-s" d="M80 140V30h80v110" /></Layer
    ><Layer :by="0.4"
      ><rect class="uv-empty-p" x="88" y="38" width="64" height="102" /><rect x="98" y="48" width="44" height="30" rx="2" /><path
        class="uv-empty-t"
        d="M98 92h24" /><circle cx="141" cy="96" r="3.5" /><path d="M141 106v8M141 106v.1" /></Layer
    ><Layer :by="1.1"
      ><Drift :y="-2" :turn="-8" :seconds="2.2"
        ><circle class="uv-empty-a" cx="182" cy="68" r="11" /><circle class="uv-empty-p" cx="182" cy="68" r="3.5" /><path
          d="M193 68h24M209 68v7M215 68v9" /></Drift></Layer
  ></Art>
</template>
