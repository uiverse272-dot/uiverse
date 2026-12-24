<script setup lang="ts">
/**
 * Ten text effects. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <TextEffect as="h1" effect="rise" text="Good things take time" />
 *
 * Ten ways for a headline to arrive. It plays when it comes into view, and again when `text` or `effect` changes; give
 * it a new `key` to replay it. Font, size and colour are yours. Everyone else (screen readers, reduced motion, search
 * engines) gets the plain sentence. `--uv-accent` colours the marker and the neon.
 */
import { computed, useTemplateRef } from "vue";
import { JOINED, RTL } from "./text-effects";
import type { TextEffectProps } from "./types";
import { useEffect } from "./effect";
import "./text-effects.css";

defineOptions({ inheritAttrs: false });
const { text, effect = "rise", as: Tag = "span" } = defineProps<TextEffectProps>();

const root = useTemplateRef<HTMLElement>("root");
const words = computed(() =>
  text
    .trim()
    .split(/\s+/)
    .map((w) => (JOINED.test(w) ? [w] : [...w])),
);
const before = computed(() => words.value.map((_, n) => words.value.slice(0, n).reduce((sum, w) => sum + w.length, 0)));

/* out of sight: hold it at the start until it scrolls into view */
useEffect(() => {
  const el = root.value;
  if (!el) return;
  let held: Animation[] = [];
  const view = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      held.forEach((a) => a.play());
      view.disconnect();
    } else if (!held.length) {
      held = el.getAnimations({ subtree: true });
      held.forEach((a) => {
        a.pause();
        a.currentTime = 0;
      });
    }
  });
  view.observe(el);
  return () => {
    view.disconnect();
    held.forEach((a) => a.play());
  };
}, [() => text, () => effect]);
</script>

<template>
  <component :is="Tag" ref="root" class="uv-tfx" v-bind="$attrs"
    ><span class="uv-tfx-sr">{{ text }}</span
    ><span :key="effect + text" :class="`uv-tfx-${effect}`" :data-text="text" :dir="RTL.test(text) ? 'rtl' : 'ltr'" aria-hidden="true"
      ><template v-if="effect === 'wash'">{{ text }}</template
      ><template v-else
        ><span v-for="(w, n) in words" :key="n"
          ><template v-if="n > 0">{{ " " }}</template
          ><span class="uv-tfx-w" :dir="w.length > 1 ? 'ltr' : undefined" :style="{ '--_n': n }"
            ><span v-for="(c, i) in w" :key="i" class="uv-tfx-c" :style="{ '--_i': before[n] + i }">{{ c }}</span></span
          ></span
        ></template
      ></span
    ></component
  >
</template>
