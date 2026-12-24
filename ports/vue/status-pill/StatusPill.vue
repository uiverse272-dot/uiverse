<script setup lang="ts">
/**
 * Status pill that changes shape. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <StatusPill :activity="{ id: 'timer', label: 'Pasta timer', small: '4:32', big: TimerFace }" :open="open" @open-change="(v) => (open = v)" />
 *
 * One pill for whatever is happening now; `activity={null}` is the empty pill. It measures what you put in it,
 * so the spring always lands on the right size. A press opens it; Escape or a press outside folds it away. Wrap it in something
 * `position: fixed` to float it over the page. `label` is read out when the activity changes.
 */
import { computed, useTemplateRef } from "vue";
import { RichText } from "./rich";
import type { PillActivity } from "./types";
import { left } from "./left";
import { useEffect } from "./effect";
import "./status-pill.css";

const { activity, open, onOpenChange } = defineProps<{ activity: PillActivity | null; open: boolean; onOpenChange: (open: boolean) => void }>();

const body = useTemplateRef<HTMLDivElement>("body");
const face = useTemplateRef<HTMLDivElement>("face");
let inside = false as boolean;
const wide = computed(() => open && !!activity?.big);
const shape = computed(() => `${activity?.id}-${wide.value}`);

useEffect(() => {
  const el = face.value!,
    pill = body.value!;
  const ro = new ResizeObserver(() => {
    pill.style.width = `${el.offsetWidth}px`;
    pill.style.height = `${el.offsetHeight}px`;
  });
  ro.observe(el);
  /* the button that was pressed may have left with the old face: keep the focus in the pill */
  if (inside && !pill.contains(document.activeElement)) (pill.querySelector<HTMLElement>(":scope > button") ?? pill).focus({ preventScroll: true });
  return () => ro.disconnect();
}, [shape]);

useEffect(() => {
  if (!wide.value) return;
  const press = (e: PointerEvent) => {
    if (!body.value?.contains(e.target as Node)) onOpenChange(false);
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape" && !e.defaultPrevented) onOpenChange(false);
  };
  document.addEventListener("pointerdown", press);
  document.addEventListener("keydown", key);
  return () => {
    document.removeEventListener("pointerdown", press);
    document.removeEventListener("keydown", key);
  };
}, [wide, () => onOpenChange]);
</script>

<template>
  <div class="uv-pill">
    <span class="uv-pill-sr" role="status">{{ activity?.label }}</span>
    <div
      ref="body"
      class="uv-pill-body"
      role="group"
      aria-label="Current activity"
      :tabindex="-1"
      :data-wide="wide || undefined"
      @focusin="
        () => {
          inside = true;
        }
      "
      @focusout="
        left($event, (e: FocusEvent) => {
          inside = (e.currentTarget as HTMLDivElement).contains(e.relatedTarget as Element | null);
        })
      "
    >
      <button v-if="activity?.big" type="button" :aria-expanded="wide" :aria-label="activity.label" @click="onOpenChange(!wide)"></button>
      <div :key="shape" ref="face" class="uv-pill-face"><RichText v-if="wide" :of="activity!.big" /><RichText v-else :of="activity?.small" /></div>
    </div>
  </div>
</template>
