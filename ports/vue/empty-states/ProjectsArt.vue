<script setup lang="ts">
import Art from "./Art.vue";
import Drift from "./Drift.vue";
import Ground from "./Ground.vue";
import Layer from "./Layer.vue";
import "./empty-states.css";

/** A drawer being filled: nothing has been made yet. */
</script>

<template>
  <Art
    ><Ground /><Layer :by="0.25"><path class="uv-empty-s" d="M60 58h34a3 3 0 0 1 2.4 1.2L102 66h74a4 4 0 0 1 4 4v66H60z" /></Layer
    ><Layer :by="0.6"
      ><Drift :y="-1" :turn="-1.5" :seconds="3"
        ><g transform="rotate(-5 120 72)"
          ><rect class="uv-empty-p" x="76" y="38" width="88" height="66" rx="3" /><path
            class="uv-empty-d"
            d="M88 88c9-13 19 3 29-9s18-6 25-17" /><circle class="uv-empty-a" cx="143" cy="61" r="5" /><path
            class="uv-empty-t"
            d="M88 50h28" /></g></Drift></Layer
    ><Layer :by="0.15"><path class="uv-empty-p" d="M52 86h136l-9 50H61z" /><path d="M106 110h28" /></Layer
    ><Layer :by="1"
      ><Drift :x="2" :y="3" :turn="-2" :seconds="1.8" from="0 100%"
        ><g transform="translate(193 16) rotate(135)"
          ><rect class="uv-empty-p" y="-5.5" width="44" height="11" rx="1" /><path d="M10-5.5v11" /><path
            class="uv-empty-p"
            d="M44-5.5 57 0 44 5.5z" /><rect class="uv-empty-a" x="-9" y="-5.5" width="9" height="11" rx="2.5" /></g></Drift></Layer
  ></Art>
</template>
