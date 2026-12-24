<script setup lang="ts">
import { computed, ref } from "vue";
import Avatar from "./Avatar.vue";
import "./avatar-kit.css";

/** Overlapping faces that fan out under the pointer, with a button for the rest. */
const { names, max = 5 } = defineProps<{ names: string[]; max?: number }>();

const all = ref(false);
const rest = computed(() => names.length - max);
</script>

<template>
  <div class="uv-av-stack">
    <Avatar v-for="n in names.slice(0, all ? undefined : max)" :key="n" :name="n" /><button
      v-if="rest > 0"
      type="button"
      :aria-expanded="all"
      :aria-label="all ? 'Show fewer' : `Show ${rest} more`"
      @click="all = !all"
    >
      {{ all ? "−" : `+${rest}` }}
    </button>
  </div>
</template>
