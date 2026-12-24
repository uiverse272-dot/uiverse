<script setup lang="ts">
import { ref, shallowRef } from "vue";
import CheckboxTree from "./CheckboxTree.vue";
import RadioCards from "./RadioCards.vue";
import Segmented from "./Segmented.vue";
import Stepper from "./Stepper.vue";
import Switch from "./Switch.vue";
import "./choice-controls.css";

const toppings = ["Soft egg", "Sesame", "Crispy onion", "Pickles", "Tofu"];

const size = ref<"Small" | "Regular" | "To share">("Regular");
const base = ref("Noodles");
const picked = shallowRef(["Soft egg", "Sesame", "Pickles"]);
const hot = ref(false);
const bowls = ref(1);
</script>

<template>
  <div
    style="
      display: grid;
      gap: 20px;
      max-width: 420px;
      padding: 24px;
      border-radius: 22px;
      background: #fff8f3;
      color: #33130b;
      font:
        15px/1.35 &quot;Trebuchet MS&quot;,
        &quot;Avenir Next&quot;,
        system-ui,
        sans-serif;
    "
  >
    <Segmented label="Size" :options="['Small', 'Regular', 'To share'] as const" :value="size" @change="(next) => (size = next)" /><RadioCards
      label="Base"
      :value="base"
      @change="(next) => (base = next)"
      :options="[
        { value: 'Noodles', hint: 'Hand cut' },
        { value: 'Rice', hint: 'Jasmine' },
        { value: 'Greens', hint: '+1.50' },
      ]"
    /><CheckboxTree label="All toppings" :options="toppings" :value="picked" @change="(next) => (picked = next)" /><Switch
      :checked="hot"
      @change="(next) => (hot = next)"
      :hint="hot ? 'Chilli oil and fresh bird\'s eye.' : 'Mild. No chilli oil.'"
      >Extra hot</Switch
    ><Stepper label="Bowls" :value="bowls" @change="(next) => (bowls = next)" :min="1" :max="9" />
  </div>
</template>
