<script setup lang="ts" generic="T extends string">
import { useId } from "vue";
import { type One } from "./choice-controls";
import "./choice-controls.css";

const { label, options, value, onChange } = defineProps<One<T> & { options: readonly T[] }>();

const name = useId();
</script>

<template>
  <fieldset class="uv-choice">
    <legend>{{ label }}</legend>
    <div class="uv-seg" :style="{ '--n': options.length, '--i': options.indexOf(value) }">
      <label v-for="o in options" :key="o"><input type="radio" :name="name" :checked="o === value" @change="onChange(o)" />{{ o }}</label>
    </div>
  </fieldset>
</template>
