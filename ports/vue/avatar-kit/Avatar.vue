<script setup lang="ts">
/**
 * Avatar set. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Avatar name="Safiya" :size="56" status="online" />
 *   <Avatar name="Pia Holm" :src="photo" />            a photo, with the drawn face behind it
 *   <AvatarStack :names="['Ezra', 'Bibi', 'Otto']" :max="2" />
 *
 * Faces are drawn from the name, so the same name always gets the same face and nobody has to
 * upload a photo. faceSvg(name) returns the drawing as text, for saving or for an email.
 */
import { ref } from "vue";
import { faceSvg, type Status } from "./avatar-kit";
import "./avatar-kit.css";

const { name, size = 44, status, src } = defineProps<{ name: string; size?: number; status?: Status; src?: string }>();

const broken = ref("");
</script>

<template>
  <span
    class="uv-av"
    role="img"
    :aria-label="status ? `${name}, ${status}` : name"
    :title="name"
    :data-status="status"
    :style="{ '--s': `${size}px` }"
    ><span aria-hidden="true" v-html="faceSvg(name)"></span><img v-if="src && src !== broken" :src="src" alt="" @error="broken = src"
  /></span>
</template>
