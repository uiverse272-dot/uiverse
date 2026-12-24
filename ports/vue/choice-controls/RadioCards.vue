<script setup lang="ts" generic="T extends string">
import { useId } from "vue";
import { type One } from "./choice-controls";
import { RichText, type Rich } from "./rich";
import "./choice-controls.css";

const { label, options, value, onChange } = defineProps<One<T> & { options: readonly { value: T; hint?: Rich; art?: Rich }[] }>();

const name = useId();
</script>

<template>
  <fieldset class="uv-choice">
    <legend>{{ label }}</legend>
    <div class="uv-cards">
      <label v-for="o in options" :key="o.value"
        ><input type="radio" :name="name" :checked="o.value === value" @change="onChange(o.value)" /><RichText :of="o.art" /><b>{{ o.value }}</b
        ><small><RichText :of="o.hint" /></small
      ></label>
    </div>
  </fieldset>
</template>
