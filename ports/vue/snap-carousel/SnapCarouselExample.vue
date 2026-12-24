<script setup lang="ts">
import Carousel from "./Carousel.vue";
import Place from "./Place.vue";
import "./snap-carousel.css";
</script>

<template>
  <div
    style="
      padding: 20px 0;
      border-radius: 14px;
      overflow: hidden;
      background: #11151c;
      color: #f6f1e7;
      font:
        15px/1.4 &quot;Avenir Next&quot;,
        system-ui,
        sans-serif;
    "
  >
    <Carousel :items="['salt', 'pine', 'pier']" label="Places to stay" :autoplay="4200"
      ><template #default="{ item }"
        ><Place v-if="item === 'salt'" name="Salt house" note="Two rooms above a tidal pool" sky="#f2c9a1"
          ><template #far><circle cx="430" cy="130" r="58" fill="#fff0d6" /><path d="M-80 210h760v90H-80z" fill="#d98e6f" /></template
          ><template #mid
            ><path d="M120 270V170h70v-34h96v134Z" fill="#fff7ea" /><path
              d="M210 166h20v40h-20zM248 166h20v40h-20zM142 200h22v30h-22z"
              fill="#2f4a57" /><path d="M-80 268q200-26 380 0t400-8v60H-80Z" fill="#b5654c" /></template
          ><template #near><path d="M-80 310q180-28 360 0t400-6v140H-80Z" fill="#1f4350" /></template></Place
        ><Place v-if="item === 'pine'" name="Pine station" note="Sleep under the last stop on the line" sky="#1d3b41"
          ><template #far
            ><circle cx="150" cy="96" r="34" fill="#f5e6b8" /><path
              d="m-80 300 150-170 120 130 130-160 160 180 90-90 110 120v140H-80Z"
              fill="#2d5a5c" /></template
          ><template #mid
            ><path d="m40 340 46-150 46 150ZM130 350l36-120 36 120ZM470 350l50-170 50 170ZM400 350l34-110 34 110Z" fill="#143034" /></template
          ><template #near
            ><path d="M200 340v-70h200v70Z" fill="#c2552d" /><path d="m186 274 114-46 114 46Z" fill="#7d2f1a" /><path
              d="M226 290h30v26h-30zM284 290h32v50h-32zM344 290h30v26h-30z"
              fill="#ffd27d" /><path d="M-80 338h760v110H-80z" fill="#0c2226" /></template></Place
        ><Place v-if="item === 'pier'" name="Blue hour pier" note="Your boat is the front door" sky="#3b4c8a"
          ><template #far
            ><path d="M-80 190h760v70H-80z" fill="#6c74b4" /><path
              d="M90 60h.1M240 100h.1M380 48h.1M520 110h.1"
              stroke="#fff"
              stroke-width="5"
              stroke-linecap="round" /></template
          ><template #mid
            ><path d="M330 250v-80l54-40 54 40v80Z" fill="#f3e9da" /><path d="M368 190h32v60h-32z" fill="#ffb861" /><path
              d="M-80 250h760v14H-80zM60 262h10v90H60zM180 262h10v90h-10zM300 262h10v90h-10zM420 262h10v90h-10zM540 262h10v90h-10z"
              fill="#1d2450" /></template
          ><template #near><path d="M-80 316h760v130H-80z" fill="#26336b" /></template></Place></template
    ></Carousel>
  </div>
</template>
