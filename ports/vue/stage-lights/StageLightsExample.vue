<script setup lang="ts">
import { ref, useId } from "vue";
import { AMBER } from "./stage-lights";
import StageLights from "./StageLights.vue";
import "./stage-lights.css";

const GELS: Record<string, [string, string, string]> = {
  Amber: AMBER,
  Aquarium: ["#3fd0c0", "#ffd98a", "#4a8cff"],
  Carnival: ["#ff4f7d", "#ffc53d", "#5fd36a"],
};

const gel = ref("Amber");
const haze = ref(55);
const beam = ref(38);
const name = useId();
</script>

<template>
  <StageLights :colors="GELS[gel]" :haze="haze" :beam="beam" style="min-height: 560px"
    ><div class="uv-stlt-demo">
      <h2>The curtain goes up at eight</h2>
      <p>Six weeks of new plays in an old tram shed. Bring a jumper.</p>
      <div class="uv-stlt-set">
        <fieldset>
          <legend>Gels</legend>
          <input
            v-for="[g, [a, b, c]] in Object.entries(GELS)"
            :key="g"
            type="radio"
            :name="name"
            :aria-label="g"
            :title="g"
            :checked="g === gel"
            @change="gel = g"
            :style="{ '--_a': a, '--_b': b, '--_c': c }"
          />
        </fieldset>
        <label>Haze<input type="range" :value="haze" @input="(e) => (haze = +(e.target as HTMLInputElement).value)" /></label
        ><label>Beam<input type="range" :value="beam" @input="(e) => (beam = +(e.target as HTMLInputElement).value)" /></label>
      </div></div
  ></StageLights>
</template>
