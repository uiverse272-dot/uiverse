<script setup lang="ts">
import { computed, shallowRef } from "vue";
import { type TagGroup } from "./tag-combobox";
import TagCombobox from "./TagCombobox.vue";
import "./tag-combobox.css";

const value = shallowRef(["Prototyping", "TypeScript", "Accessibility"]);
const mine = shallowRef<string[]>([]);
const groups = computed<TagGroup[]>(() => [
  { name: "Design", color: "#ef8f6b", options: ["Interaction design", "Illustration", "Prototyping", "Type design", "User research"] },
  { name: "Engineering", color: "#7fb4f0", options: ["Accessibility", "Animation", "API design", "Databases", "React", "TypeScript"] },
  { name: "Content", color: "#93c98b", options: ["Copywriting", "Localization", "Technical writing"] },
  ...(mine.value.length ? [{ name: "Yours", color: "#f2b33d", options: mine.value }] : []),
]);
</script>

<template>
  <div
    style="
      max-width: 568px;
      padding: 24px;
      border-radius: 16px;
      background: #17181c;
      font:
        15px/1.4 &quot;Helvetica Neue&quot;,
        system-ui,
        sans-serif;
    "
  >
    <TagCombobox
      label="Skills needed"
      hint="Pick up to six. We match people on these first."
      placeholder="Add a skill"
      :groups="groups"
      :value="value"
      @change="(next) => (value = next)"
      :max="6"
      @create="(name) => (mine = [...mine, name])"
    />
  </div>
</template>
