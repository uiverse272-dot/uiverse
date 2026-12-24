<script setup lang="ts">
/**
 * Button set. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Button variant="tint" size="sm">Save draft</Button>
 *   <AsyncButton @action="() => deploy()" pending="Deploying" done="Live">Deploy</AsyncButton>
 *   <HoldButton @confirm="remove">Hold to delete</HoldButton>
 *
 * Set --uv-accent, --uv-on and --uv-radius on any parent to restyle every button inside it.
 */
import "./button-kit.css";

defineOptions({ inheritAttrs: false });
const {
  variant = "solid",
  size = "md",
  icon,
  type = "button",
} = defineProps<
  { type?: "button" | "reset" | "submit" } & {
    variant?: "solid" | "tint" | "outline" | "ghost" | "link";
    size?: "sm" | "md" | "lg";
    /** a square button that holds only an icon: give it an aria-label */
    icon?: boolean;
  }
>();
</script>

<template>
  <button :type="type" :data-variant="variant" :data-size="size" :data-icon="icon || undefined" class="uv-btn" v-bind="$attrs"><slot /></button>
</template>
