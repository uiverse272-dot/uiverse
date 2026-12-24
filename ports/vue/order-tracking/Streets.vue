<script setup lang="ts">
import "./order-tracking.css";
</script>

<template>
  <g fill="#e1e6dc"
    ><template
      v-for="[x, w] in [
        [-10, 118],
        [128, 76],
        [224, 84],
        [328, 74],
        [424, 106],
      ]"
      ><rect
        v-for="[y, h] in [
          [-10, 68],
          [80, 21],
          [123, 36],
          [181, 36],
          [310, 40],
        ]"
        :key="`${x} ${y}`"
        :x="x"
        :y="y"
        :width="w"
        :height="h"
        rx="3" /></template></g
  ><g fill="#dbe9d5"><rect x="332" y="124" width="68" height="36" rx="8" /><rect x="-10" y="16" width="112" height="42" rx="8" /></g
  ><path d="M-10 286c90-26 160 14 250-8s170-36 290-8" fill="none" stroke="#cfe0ea" stroke-width="22" /><path
    d="M118 0v340M214 0v340M318 0v262M412 0v340M0 70h520M0 112h520M0 170h520M0 228h520M0 300c120-8 300 6 520-14"
    fill="none"
    stroke="#fff"
    stroke-width="9"
  /><path d="M-20 252C80 248 150 206 214 170C262 146 300 196 340 206S460 200 540 236" fill="none" stroke="#f3e6c4" stroke-width="12" /><text
    x="58"
    y="273"
    >Daventry hub · 98 mi</text
  ><g transform="translate(214 170)"
    ><rect x="-10" y="-10" width="20" height="20" rx="5" fill="#fff" stroke="var(--_a)" stroke-width="2" /><path
      d="M-4.5-2.5h9v6h-9zM-4.5-2.5l4.5-3 4.5 3"
      fill="none"
      stroke="var(--_a)"
      stroke-width="1.6"
    /><text x="16" y="-10">Leeds delivery office</text></g
  ><g transform="translate(412 40)"
    ><circle r="15" fill="var(--_a)" /><path d="M-6 1 0-5l6 6v6h-4V3h-4v4h-4z" fill="#fff" /><text x="-22" y="4" text-anchor="end"
      >27 Grove Lane</text
    ></g
  >
</template>
