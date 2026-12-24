<script setup lang="ts">
import Art from "./Art.vue";
import Drift from "./Drift.vue";
import Layer from "./Layer.vue";
import "./empty-states.css";

/** The sun going down in an empty tray: all done. */
</script>

<template>
  <Art
    ><path d="M30 140h40M80 140h96M186 140h24" /><Layer :by="0.25"
      ><Drift :y="-5" :seconds="3.5"
        ><circle class="uv-empty-a" cx="120" cy="96" r="30" /><path d="M120 52v-8M92 64l-5-6M148 64l5-6M80 88h-8M160 88h8" /></Drift></Layer
    ><Layer :by="0.55"><path class="uv-empty-p" d="M60 104h120l-11 36H71z" /><path d="M94 104c0 9 5 15 12 15h28c7 0 12-6 12-15" /></Layer
    ><Layer :by="1.2"
      ><path class="uv-empty-d" d="M136 72c14-10 26-14 42-22" /><Drift :x="4" :y="-4" :turn="4" :seconds="2.4"
        ><path class="uv-empty-p" d="M178 50 206 38l-10 26-7-9z" /><path d="M189 55 206 38" /></Drift></Layer
  ></Art>
</template>
