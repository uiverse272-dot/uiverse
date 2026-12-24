<script setup lang="ts">
import { h, ref } from "vue";
import { loaderKinds } from "./loader-grid";
import { RichText } from "./rich";
import Loader from "./Loader.vue";
import "./loader-grid.css";

const speed = ref(1);
const size = ref(1);
const range = (label: string, value: number, set: (v: number) => void, min: number, max: number) =>
  h("label", { style: "display: flex; align-items: center; gap: 10px" }, [
    label,
    h("input", {
      type: "range",
      min: min,
      max: max,
      step: 0.1,
      value: value,
      onInput: (e: Event) => set(Number((e.target as HTMLInputElement).value)),
      style: "width: 120px; accent-color: #000",
    }),
  ]);
</script>

<template>
  <div
    style="
      background: #fff;
      color: #000;
      border: 1px solid;
      font:
        14px/1.2 &quot;Helvetica Neue&quot;,
        Arial,
        sans-serif;
    "
  >
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); overflow: hidden">
      <div
        v-for="kind in loaderKinds"
        :key="kind"
        style="display: grid; grid-template-rows: 1fr auto; height: 132px; padding: 8px 9px; border-bottom: 1px solid; border-inline-end: 1px solid"
      >
        <div style="display: grid; place-items: center"><Loader :kind="kind" :speed="speed" :size="size" :label="kind" /></div>
        {{ kind }}
      </div>
    </div>
    <div style="display: flex; flex-wrap: wrap; gap: 8px 26px; padding: 12px 14px">
      <RichText :of="() => range('Speed', speed, (next) => (speed = next), 0.4, 2.4)" /><RichText
        :of="() => range('Size', size, (next) => (size = next), 0.6, 1.4)"
      />
    </div>
  </div>
</template>
