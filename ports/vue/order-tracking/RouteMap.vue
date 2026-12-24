<script setup lang="ts">
import { useTemplateRef } from "vue";
import { RichText, type Rich } from "./rich";
import { useEffect } from "./effect";
import "./order-tracking.css";

const { path, progress, label, driver, proof } = defineProps<{
  /** the whole route, as an SVG path in a 520 by 340 box */
  path: string;
  /** how far along it the van is, 0 to 1 */
  progress: number;
  /** what the map shows, for people who can't see it */
  label: string;
  driver?: { name: string; note?: string; /** such as "3 stops away" */ away?: string };
  /** a photo of the parcel at the door */
  proof?: { picture?: Rich; caption?: Rich };
  /** streets, places and labels, drawn under the route */
}>();

const route = useTemplateRef<SVGPathElement>("route");
const van = useTemplateRef<SVGGElement>("van");
/* the van faces the way the road goes from here */
useEffect(() => {
  const el = route.value!,
    all = el.getTotalLength(),
    at = Math.min(progress, 0.99) * all;
  van.value!.toggleAttribute("data-flip", el.getPointAtLength(at + all * 0.01).x < el.getPointAtLength(at).x - 0.3);
}, [() => path, () => progress]);
</script>

<template>
  <div class="uv-trk-map">
    <svg viewBox="0 0 520 340" preserveAspectRatio="xMidYMid slice" role="img" :aria-label="label">
      <slot />
      <path ref="route" class="uv-trk-route" :d="path" stroke-width="4" stroke-dasharray="1 7" opacity=".45" />
      <path class="uv-trk-route uv-trk-gone" :d="path" :pathLength="1" :style="{ strokeDashoffset: 1 - progress }" />
      <g ref="van" class="uv-trk-van" :style="{ offsetPath: `path(&quot;${path}&quot;)`, offsetDistance: `${progress * 100}%` }">
        <circle r="15" fill="#fff" stroke="var(--_a)" stroke-width="2" />
        <g>
          <path d="M-8-5h9.6v8.8H-8zM1.6-1.8H5l2.6 2.9v2.7h-6z" fill="var(--_a)" stroke="var(--_a)" stroke-linejoin="round" />
          <g fill="#fff" stroke="var(--_a)" stroke-width="1.4">
            <circle cx="-4.3" cy="4.6" r="2" />
            <circle cx="4.5" cy="4.6" r="2" />
          </g>
        </g>
      </g>
    </svg>
    <figure v-if="proof" class="uv-trk-proof">
      <RichText :of="proof.picture" />
      <figcaption><RichText :of="proof.caption" /></figcaption>
    </figure>
    <div v-if="driver" class="uv-trk-driver">
      <i aria-hidden="true">{{
        driver.name
          .split(" ")
          .map((w) => w[0])
          .slice(0, 2)
          .join("")
      }}</i>
      <div>
        <b>{{ driver.name }}</b
        ><small v-if="driver.note">{{ driver.note }}</small>
      </div>
      <strong v-if="driver.away">{{ driver.away }}</strong>
    </div>
  </div>
</template>
